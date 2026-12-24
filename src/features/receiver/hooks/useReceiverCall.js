import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

import useAuth from '../../auth/hooks/useAuth';
import { captureCallMedia, stopMediaStream } from '../../caller/services/mediaCaptureService';
import { checkMediaPermissions, requestMediaPermissions } from '../../caller/services/mediaPermissionService';
import { WebRTCSession } from '../../caller/services/webrtcSessionService';
import { connectSignaling, disconnectSignaling, getSignalingSocket } from '../../caller/services/signalingService';
import { signalingRequest } from '../../caller/utils/signalingRequest';
import { refreshCallSessionApi } from '../../auth/services/authApi';
import { CONSENT_TYPES, submitReceiverConsents, getAcceptedReceiverConsents } from '../services/receiverConsentApi';

const extractCallObject = (payload) => {
    const rawCall = payload?.data?.call || payload?.call || payload?.data || payload || null;

    if (!rawCall || typeof rawCall !== 'object') return null;

    const rawState = rawCall.state || rawCall.status;
    if (typeof rawState === 'string' && rawState.trim()) {
        return {
            ...rawCall,
            state: rawState.trim().toUpperCase(),
        };
    }

    return rawCall;
};

const parseRingDeadline = (value) => {
    if (typeof value === 'number') {
        return value < 1000000000000 ? value * 1000 : value;
    }

    if (typeof value === 'string' && value.trim()) {
        const numericValue = Number(value);
        if (Number.isFinite(numericValue)) {
            return numericValue < 1000000000000 ? numericValue * 1000 : numericValue;
        }

        const timestamp = Date.parse(value);
        return Number.isNaN(timestamp) ? null : timestamp;
    }

    return null;
};

const useReceiverCall = () => {
    const router = useRouter();
    const { getCurrentIdentityHandler, logoutHandler } = useAuth();

    const [identity, setIdentity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    const [connectionStatus, setConnectionStatus] = useState('connecting');
    const [connectionError, setConnectionError] = useState('');
    const [receiverStatus, setReceiverStatus] = useState(null);

    const [isSubmittingConsent, setIsSubmittingConsent] = useState(false);
    const [submittingConsentType, setSubmittingConsentType] = useState(null);

    const [submittedConsentTypes, setSubmittedConsentTypes] = useState([]);
    const [acceptedConsents, setAcceptedConsents] = useState([]);

    const [consentError, setConsentError] = useState('');
    const [consentNotice, setConsentNotice] = useState('');
    const [acceptedConsentError, setAcceptedConsentError] = useState('');

    const consentSubmitInProgressRef = useRef(false);

    const [waitingCalls, setWaitingCalls] = useState([]);
    const [currentCall, setCurrentCall] = useState(null);
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    const [isAcceptingCall, setIsAcceptingCall] = useState(false);
    const [isRejectingCall, setIsRejectingCall] = useState(false);
    const [isEndingCall, setIsEndingCall] = useState(false);

    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);

    const [mediaStatus, setMediaStatus] = useState('idle');
    const [mediaError, setMediaError] = useState('');

    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    const currentCallRef = useRef(null);
    currentCallRef.current = currentCall;

    const webRTCSessionRef = useRef(null);
    const localStreamRef = useRef(null);
    const mediaSessionRef = useRef(null);
    const acceptInProgressRef = useRef(false);
    const rejectInProgressRef = useRef(false);
    const endInProgressRef = useRef(false);
    const refreshInProgressRef = useRef(false);

    const sessionExpiryAlertShown = useRef(false);

    const cleanupReceiverMedia = useCallback(() => {
        console.log('[Receiver] Cleaning up media session');

        webRTCSessionRef.current?.close();
        webRTCSessionRef.current = null;

        stopMediaStream(localStreamRef.current);
        localStreamRef.current = null;

        mediaSessionRef.current = null;

        setLocalStream(null);
        setRemoteStream(null);

        setMediaStatus('idle');
        setMediaError('');

        setIsMicMuted(false);
        setIsCameraOff(false);
    }, []);


    useEffect(() => {
        let mounted = true;

        const loadReceiver = async () => {
            try {
                const user = await getCurrentIdentityHandler();

                if (!mounted) return;

                if (user?.role !== 'RECEIVER') {
                    router.replace(user?.role === 'CALLER' ? '/baggage-scan' : '/receiver-login');
                    return;
                }

                setIdentity(user);
            } catch (error) {
                if (mounted) {
                    Alert.alert('Session error', error?.message || 'Unable to verify receiver session.');
                    router.replace('/receiver-login');
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };

        loadReceiver();

        return () => {
            mounted = false;
        };
    }, [getCurrentIdentityHandler, router]);

    useEffect(() => {
        const callId = currentCall?.callId;
        const state = currentCall?.state;

        if (
            !callId ||
            !['ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING'].includes(state)
        ) {
            return undefined;
        }

        let disposed = false;

        const refresh = async () => {
            if (disposed || refreshInProgressRef.current) return;

            refreshInProgressRef.current = true;
            try {
                const refreshedIdentity = await refreshCallSessionApi(callId);
                if (!disposed) {
                    setIdentity((previous) => previous
                        ? { ...previous, ...refreshedIdentity }
                        : refreshedIdentity
                    );
                }
            } catch (error) {
                if (!disposed) {
                    const status = error?.response?.status;
                    if (status === 401) {
                        setMediaError('Your active-call session expired. Please sign in again.');
                    } else {
                        console.warn('[Receiver] Active-call session refresh failed:', error?.message);
                    }
                }
            } finally {
                refreshInProgressRef.current = false;
            }
        };

        void refresh();
        const timer = setInterval(refresh, 60000);

        return () => {
            disposed = true;
            clearInterval(timer);
            refreshInProgressRef.current = false;
        };
    }, [currentCall?.callId, currentCall?.state]);

    useEffect(() => {
        if (!identity || identity.role !== 'RECEIVER') {
            return undefined;
        }

        // Same Socket.IO service used by the caller.
        const socket = connectSignaling();

        let disposed = false;
        let receiverRegistered = false;
        let registrationInProgress = false;
        let freshPeer = true;

        let serverDisconnectRetries = 0;
        let serverDisconnectTimer = null;

        const RECEIVER_WORKSTATION_ADDRESS = (process.env.EXPO_PUBLIC_RECEIVER_WORKSTATION_ADDRESS || '').trim();

        const isValidIPv4 = (value) => {
            const parts = value.split('.');

            return (
                parts.length === 4 &&
                parts.every((part) =>
                    /^\d{1,3}$/.test(part) &&
                    Number(part) >= 0 &&
                    Number(part) <= 255
                )
            );
        };

        const handleAuthenticationError = (error) => {
            const authenticationErrors = ['UNAUTHENTICATED', 'STAFF_SESSION_EXPIRED', 'STAFF_ACCOUNT_DISABLED',];

            if (!authenticationErrors.includes(error?.code) || sessionExpiryAlertShown.current) { return; }
            sessionExpiryAlertShown.current = true;

            Alert.alert('Receiver session expired', error.message || 'Please sign in again.',
                [{ text: 'Sign in', onPress: () => router.replace('/receiver-login') },]
            );
        };

        // Register receiver and restore its queue/call state.
        const registerReceiver = async () => {
            if (disposed || !socket.connected || registrationInProgress) { return; }

            registrationInProgress = true;
            setConnectionStatus('registering');
            setConnectionError('');

            try {
                // 1. Register this receiver with the backend.
                const registrationPayload = { requestId: uuidv4() };

                if (isValidIPv4(RECEIVER_WORKSTATION_ADDRESS)) {
                    registrationPayload.clientAddress = RECEIVER_WORKSTATION_ADDRESS;
                }

                console.log('[Receiver] Workstation address hint:', registrationPayload.clientAddress ? 'Configured' : 'Not configured');

                const registration = await signalingRequest(socket, 'receiver:register', registrationPayload);

                if (disposed) return;

                receiverRegistered = true;

                setReceiverStatus(registration);
                setConnectionStatus('online');

                console.log('[Receiver] Registered:', registration);

                // 2. Retrieve the current waiting queue.
                const queue = await signalingRequest(socket, 'call:queue', { requestId: uuidv4(), });

                if (disposed) return;

                setWaitingCalls(Array.isArray(queue) ? queue : []);

                console.log('[Receiver] Queue loaded:', queue);

                // 3. Restore an existing call after connecting/reconnecting.
                const synchronized = await signalingRequest(socket, 'call:sync', { requestId: uuidv4(), freshPeer });

                freshPeer = false;

                if (disposed) return;

                const rawRestoredCall = Array.isArray(synchronized) ? synchronized.find((call) =>
                    call.receiverId === identity.userId &&
                    (!identity.assignedReceiverId || call.receiverEndpointId === identity.assignedReceiverId)
                )
                    : synchronized;
                const restoredCall = extractCallObject(rawRestoredCall);

                if (restoredCall?.callId) {
                    currentCallRef.current = restoredCall;
                    setCurrentCall(restoredCall);

                    console.log('[Receiver] Restored call:', restoredCall);
                }

            } catch (error) {
                if (disposed) return;

                console.error('[Receiver] Registration failed:', error);

                setConnectionStatus('error');
                setConnectionError(
                    error?.message || 'Unable to register receiver.'
                );

                handleAuthenticationError(error);

            } finally {
                registrationInProgress = false;
            }
        };

        // Socket connected: register again, including after reconnection.
        const handleConnect = () => {
            console.log('[Receiver] Socket connected:', socket.id);

            serverDisconnectRetries = 0;

            if (serverDisconnectTimer) {
                clearTimeout(serverDisconnectTimer);
                serverDisconnectTimer = null;
            }

            setConnectionStatus('registering');

            void registerReceiver();
        };

        const handleDisconnect = (reason) => {
            console.log('[Receiver] Socket disconnected:', reason);

            receiverRegistered = false;

            setConnectionStatus('reconnecting');

            // Socket.IO does not automatically reconnect after a server-initiated namespace disconnect.
            if (reason === 'io server disconnect' && serverDisconnectTimer === null) {
                const delay = Math.min(1000 * (2 ** serverDisconnectRetries), 15000);

                serverDisconnectRetries = Math.min(serverDisconnectRetries + 1, 4);

                serverDisconnectTimer = setTimeout(() => {
                    serverDisconnectTimer = null;

                    if (!disposed && !socket.connected) { socket.connect(); }
                }, delay);
            }
        };

        const handleConnectError = (error) => {
            if (disposed) return;

            console.error(
                '[Receiver] Socket connection error:',
                error.message
            );

            setConnectionStatus('reconnecting');
            setConnectionError('Connecting to the receiver service...');
        };

        // Incoming call notification.
        const handleIncomingCall = (data) => {
            const incomingCall = extractCallObject(data);
            if (!incomingCall?.callId) return;

            if (
                identity.assignedReceiverId &&
                incomingCall.receiverEndpointId &&
                incomingCall.receiverEndpointId !== identity.assignedReceiverId
            ) {
                return;
            }

            console.log('[Receiver] Incoming call:', incomingCall);

            cleanupReceiverMedia();

            acceptInProgressRef.current = false;
            setIsAcceptingCall(false);
            setIsRejectingCall(false);
            setIsEndingCall(false);

            currentCallRef.current = incomingCall;
            setCurrentCall(incomingCall);
            setMediaError('');
        };

        // Queue changes pushed by the backend.
        const handleQueueUpdate = (queue) => {
            if (
                identity.assignedReceiverId &&
                queue?.receiverEndpointId &&
                queue.receiverEndpointId !== identity.assignedReceiverId
            ) {
                return;
            }

            setWaitingCalls(Array.isArray(queue?.calls) ? queue.calls : []);
        };

        // Call state updates.
        const handleCallUpdated = (data) => {
            const updatedCall = extractCallObject(data);
            if (!updatedCall?.callId || currentCallRef.current?.callId !== updatedCall.callId) {
                return;
            }

            const mergedCall = {
                ...currentCallRef.current,
                ...updatedCall,
            };

            currentCallRef.current = mergedCall;
            setCurrentCall(mergedCall);
        };

        // An accepted call can be restored through call:sync.
        const handleCallAccepted = async (accepted) => {
            const acceptedCall = extractCallObject(accepted);

            if (!acceptedCall?.callId) return;

            // Only handle calls assigned to this receiver.
            if (
                identity.assignedReceiverId &&
                acceptedCall.receiverEndpointId &&
                acceptedCall.receiverEndpointId !== identity.assignedReceiverId
            ) {
                return;
            }

            const existingCall = currentCallRef.current;

            // Ignore unrelated calls.
            if (
                existingCall &&
                existingCall.callId !== acceptedCall.callId
            ) {
                return;
            }

            console.log('[Receiver] Server confirmed acceptance:', accepted);

            const mergedAcceptedCall = {
                ...(existingCall || {}),
                ...acceptedCall,
                state: acceptedCall.state || 'ACCEPTED',
            };

            acceptInProgressRef.current = false;
            setIsAcceptingCall(false);

            currentCallRef.current = mergedAcceptedCall;
            setCurrentCall(mergedAcceptedCall);

            const generation = mergedAcceptedCall.generation ?? 0;
            const existingSession = mediaSessionRef.current;

            if (
                existingSession?.callId === mergedAcceptedCall.callId &&
                existingSession.generation === generation &&
                webRTCSessionRef.current
            ) {
                return;
            }

            // Prevent duplicate WebRTC sessions if the event arrives more than once.
            mediaSessionRef.current = {
                callId: mergedAcceptedCall.callId,
                generation,
            };

            try {
                setMediaStatus('starting');
                setMediaError('');

                // Normally already captured before call:accept.
                // This fallback also supports restoring an accepted call
                // after a Socket.IO reconnection.
                let stream = localStreamRef.current;

                if (!stream) {
                    stream = await captureCallMedia();

                    if (
                        disposed ||
                        currentCallRef.current?.callId !== mergedAcceptedCall.callId
                    ) {
                        stopMediaStream(stream);
                        mediaSessionRef.current = null;
                        return;
                    }

                    localStreamRef.current = stream;
                    setLocalStream(stream);
                }

                console.log('[Receiver] Starting WebRTC session');

                const session = new WebRTCSession({
                    socket,
                    call: mergedAcceptedCall,

                    // The backend identifies the receiver as the polite peer.
                    polite: accepted?.polite ?? true,

                    onRemoteStream: (incomingRemoteStream) => {
                        if (currentCallRef.current?.callId !== mergedAcceptedCall.callId) {
                            return;
                        }

                        console.log('[Receiver] Remote stream received');
                        setRemoteStream(incomingRemoteStream);
                    },

                    onStatus: (status) => {
                        console.log('[Receiver] WebRTC status:', status);
                        setMediaStatus(status);
                    },

                    onError: (message) => {
                        console.error('[Receiver] WebRTC error:', message);
                        setMediaError(message);
                    },
                });

                webRTCSessionRef.current = session;

                const started = await session.start(stream);
                if (!started) {
                    mediaSessionRef.current = null;
                    webRTCSessionRef.current = null;
                    stopMediaStream(localStreamRef.current);
                    localStreamRef.current = null;
                    setLocalStream(null);
                    setMediaStatus('failed');
                }

            } catch (error) {
                console.error(
                    '[Receiver] Failed to start WebRTC:',
                    error
                );

                mediaSessionRef.current = null;

                setMediaStatus('failed');
                setMediaError(
                    error?.message || 'Unable to start the video call.'
                );
            }
        };

        const handleCallEnded = (data) => {
            const endedCall = extractCallObject(data);
            const endedCallId = endedCall?.callId || data?.callId;

            if (
                !endedCallId ||
                currentCallRef.current?.callId !== endedCallId
            ) {
                return;
            }

            console.log('[Receiver] Call ended:', endedCall || data);

            acceptInProgressRef.current = false;
            setIsAcceptingCall(false);
            setIsRejectingCall(false);
            setIsEndingCall(false);

            currentCallRef.current = null;
            setCurrentCall(null);

            cleanupReceiverMedia();

            console.log('[Receiver] End reason:', endedCall?.reason || data?.reason);
        };

        const handleCallError = (data) => {
            const errorCall = extractCallObject(data);
            const errorCallId =
                errorCall?.callId ||
                data?.callId ||
                data?.error?.callId ||
                data?.error?.data?.callId;

            if (errorCallId && currentCallRef.current?.callId !== errorCallId) {
                return;
            }

            const errorMessage =
                data?.error?.message ||
                data?.message ||
                'Unable to continue the call.';

            console.warn('[Receiver] Call error:', errorMessage);
            acceptInProgressRef.current = false;
            rejectInProgressRef.current = false;
            endInProgressRef.current = false;
            setIsAcceptingCall(false);
            setIsRejectingCall(false);
            setIsEndingCall(false);
            setMediaError(errorMessage);
        };

        // Register listeners before starting registration.
        socket.on('connect', handleConnect);
        socket.on('disconnect', handleDisconnect);
        socket.on('connect_error', handleConnectError);

        socket.on('call:incoming', handleIncomingCall);
        socket.on('call:queue', handleQueueUpdate);
        socket.on('call:updated', handleCallUpdated);
        socket.on('call:accepted', handleCallAccepted);
        socket.on('call:ended', handleCallEnded);
        socket.on('call:error', handleCallError);

        // connectSignaling() may return an already-connected socket.
        if (socket.connected) {
            void registerReceiver();
        }

        // Keep the receiver presence alive.
        const heartbeatTimer = setInterval(async () => {
            if (disposed || !socket.connected) return;

            // Keep the authenticated session alive during an active call.
            try {
                await signalingRequest(
                    socket,
                    'session:heartbeat',
                    {
                        requestId: uuidv4(),
                    }
                );
            } catch (error) {
                handleAuthenticationError(error);
            }

            if (!receiverRegistered || disposed) return;

            try {
                const status = await signalingRequest(
                    socket,
                    'receiver:heartbeat',
                    {
                        requestId: uuidv4(),
                    }
                );

                if (!disposed) {
                    setReceiverStatus(status);
                }

            } catch (error) {
                if (disposed) return;

                receiverRegistered = false;

                setConnectionStatus('error');
                setConnectionError(
                    error?.message || 'Receiver heartbeat failed.'
                );

                handleAuthenticationError(error);

                // The backend may have expired this receiver's presence.
                if (error?.code === 'RECEIVER_OFFLINE') {
                    void registerReceiver();
                }
            }
        }, 20000);

        return () => {
            disposed = true;

            clearInterval(heartbeatTimer);

            if (serverDisconnectTimer) {
                clearTimeout(serverDisconnectTimer);
            }

            socket.off('connect', handleConnect);
            socket.off('disconnect', handleDisconnect);
            socket.off('connect_error', handleConnectError);

            socket.off('call:incoming', handleIncomingCall);
            socket.off('call:queue', handleQueueUpdate);
            socket.off('call:updated', handleCallUpdated);
            socket.off('call:accepted', handleCallAccepted);
            socket.off('call:ended', handleCallEnded);
            socket.off('call:error', handleCallError);

            cleanupReceiverMedia();
        };

    }, [
        identity?.userId,
        identity?.role,
        identity?.assignedReceiverId,
        cleanupReceiverMedia,
        router,
    ]);

    // Sync microphone & camera enabled flags onto active local stream tracks.
    useEffect(() => {
        localStream?.getAudioTracks?.().forEach((track) => {
            track.enabled = !isMicMuted;
        });

        localStream?.getVideoTracks?.().forEach((track) => {
            track.enabled = !isCameraOff;
        });
    }, [localStream, isMicMuted, isCameraOff]);

    // Keep incoming call ring countdown ticking in sync with server ringDeadline.
    useEffect(() => {
        const deadline = parseRingDeadline(currentCall?.ringDeadline);

        if (currentCall?.state !== 'RINGING' || deadline === null) {
            setRemainingSeconds(0);
            return undefined;
        }

        const updateCountdown = () => {
            setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
        };

        updateCountdown();
        const timer = setInterval(updateCountdown, 1000);

        return () => clearInterval(timer);
    }, [currentCall?.callId, currentCall?.state, currentCall?.ringDeadline]);


    useEffect(() => {
        const callId = currentCall?.callId;
        const callState = currentCall?.state;

        const activeStates = ['ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING'];

        if (!callId || !currentCall?.callReference || !activeStates.includes(callState)) { return undefined; }

        let disposed = false;
        let requesting = false;

        const refreshAcceptedConsents = async () => {
            if (disposed || requesting) return;

            requesting = true;

            try {
                const consents = await getAcceptedReceiverConsents(callId);

                if (
                    !disposed &&
                    currentCallRef.current?.callId === callId
                ) {
                    setAcceptedConsents(consents);
                    setAcceptedConsentError('');
                }
            } catch (error) {
                if (!disposed) {
                    setAcceptedConsentError(
                        error?.response?.data?.error?.message ||
                        error?.response?.data?.message ||
                        error?.message ||
                        'Unable to check consent acceptance.'
                    );
                }
            } finally {
                requesting = false;
            }
        };

        // Fetch immediately when the active call becomes available.
        void refreshAcceptedConsents();

        const timer = setInterval(
            refreshAcceptedConsents,
            10000
        );

        return () => {
            disposed = true;
            clearInterval(timer);
        };

    }, [
        currentCall?.callId,
        currentCall?.state,
        currentCall?.callReference,
    ]);

    useEffect(() => {
        setSubmittedConsentTypes([]);
        setAcceptedConsents([]);

        setConsentError('');
        setConsentNotice('');
        setAcceptedConsentError('');

        setIsSubmittingConsent(false);
        setSubmittingConsentType(null);

        consentSubmitInProgressRef.current = false;
    }, [currentCall?.callId]);

    const handleAcceptCall = async () => {
        const targetCall = currentCallRef.current;

        if (!targetCall?.callId || acceptInProgressRef.current || isAcceptingCall || isRejectingCall) {
            return;
        }

        const socket = getSignalingSocket();

        if (!socket?.connected) {
            setMediaError('Signaling server is disconnected. Please wait for reconnection.');
            return;
        }

        acceptInProgressRef.current = true;
        setIsAcceptingCall(true);
        setMediaError('');

        try {
            await requestMediaPermissions();
            const permissions = await checkMediaPermissions();

            if (!permissions.allGranted) {
                const missing = [];
                if (!permissions.cameraGranted) missing.push('camera');
                if (!permissions.microphoneGranted) missing.push('microphone');

                const permissionMessage = missing.length === 2
                    ? 'Camera and microphone access are required. Enable both permissions in device settings, then retry.'
                    : `${missing[0]} access is required. Enable ${missing[0]} permission in device settings, then retry.`;

                setMediaError(permissionMessage);
                acceptInProgressRef.current = false;
                setIsAcceptingCall(false);
                return;
            }

            if (!localStreamRef.current) {
                const stream = await captureCallMedia();

                if (currentCallRef.current?.callId !== targetCall.callId) {
                    stopMediaStream(stream);
                    acceptInProgressRef.current = false;
                    setIsAcceptingCall(false);
                    return;
                }

                localStreamRef.current = stream;
                setLocalStream(stream);
            }

            const result = await signalingRequest(socket, 'call:accept', {
                requestId: uuidv4(),
                callId: targetCall.callId,
            });

            const acceptedCall = extractCallObject(result);

            if (currentCallRef.current?.callId === targetCall.callId) {
                const updatedCall = {
                    ...currentCallRef.current,
                    ...(acceptedCall || {}),
                    state:
                        acceptedCall?.state ||
                        (currentCallRef.current?.state === 'RINGING'
                            ? 'ACCEPTED'
                            : currentCallRef.current?.state),
                };
                currentCallRef.current = updatedCall;
                setCurrentCall(updatedCall);
            }
        } catch (error) {
            console.error('[Receiver] Unable to accept call:', error);

            if (mediaSessionRef.current?.callId !== targetCall.callId) {
                stopMediaStream(localStreamRef.current);
                localStreamRef.current = null;
                setLocalStream(null);
            }

            setMediaError(error?.message || 'Unable to accept the incoming call.');
        } finally {
            acceptInProgressRef.current = false;
            setIsAcceptingCall(false);
        }
    };

    const handleRejectCall = async () => {
        const targetCall = currentCallRef.current;

        if (!targetCall?.callId || rejectInProgressRef.current || isRejectingCall || isAcceptingCall) {
            return;
        }

        const socket = getSignalingSocket();

        if (!socket?.connected) {
            setMediaError('Signaling server is disconnected. Please wait for reconnection.');
            return;
        }

        rejectInProgressRef.current = true;
        setIsRejectingCall(true);
        setMediaError('');

        try {
            await signalingRequest(socket, 'call:reject', {
                requestId: uuidv4(),
                callId: targetCall.callId,
            });

            currentCallRef.current = null;
            setCurrentCall(null);
            cleanupReceiverMedia();
        } catch (error) {
            console.error('[Receiver] Unable to reject call:', error);
            setMediaError(error?.message || 'Unable to reject the incoming call.');
        } finally {
            rejectInProgressRef.current = false;
            setIsRejectingCall(false);
        }
    };

    const handleEndCall = async () => {
        const targetCall = currentCallRef.current;

        if (!targetCall?.callId || endInProgressRef.current || isEndingCall) {
            return;
        }

        const socket = getSignalingSocket();

        if (!socket?.connected) {
            setMediaError('Signaling server is disconnected.');
            return;
        }

        endInProgressRef.current = true;
        setIsEndingCall(true);
        setMediaError('');

        try {
            await signalingRequest(socket, 'call:end', {
                requestId: uuidv4(),
                callId: targetCall.callId,
            });

            currentCallRef.current = null;
            setCurrentCall(null);
            cleanupReceiverMedia();
        } catch (error) {
            console.error('[Receiver] Unable to end call:', error);
            setMediaError(error?.message || 'Unable to end the call.');
        } finally {
            endInProgressRef.current = false;
            setIsEndingCall(false);
        }
    };

    const handleSubmitReceiverConsent = async (consentType) => {
        const targetCall = currentCallRef.current;
        const activeStates = ['ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING'];

        if (!targetCall?.callId || !targetCall?.callReference || !activeStates.includes(targetCall.state)) {
            setConsentError(
                'Consent submission requires an active baggage call.'
            );
            return;
        }

        if (consentSubmitInProgressRef.current) return;

        const validTypes = Object.values(CONSENT_TYPES);

        if (!validTypes.includes(consentType)) {
            setConsentError('Invalid consent type.');
            return;
        }

        consentSubmitInProgressRef.current = true;

        setIsSubmittingConsent(true);
        setSubmittingConsentType(consentType);
        setConsentError('');
        setConsentNotice('');

        try {
            const result = await submitReceiverConsents(
                targetCall.callId,
                [consentType]
            );

            // Ignore responses belonging to a previous call.
            if (
                currentCallRef.current?.callId !== targetCall.callId
            ) {
                return;
            }

            const submittedTypes = result.map((item) => item.type);

            setSubmittedConsentTypes((previous) => [
                ...new Set([...previous, ...submittedTypes]),
            ]);

            const labels = {
                [CONSENT_TYPES.DISPOSE]: 'Disposal',
                [CONSENT_TYPES.HANDOVER]: 'Handover',
                [CONSENT_TYPES.CLEAR]: 'Clear',
            };

            setConsentNotice(
                `${labels[consentType]} consent sent to Airline. You can resend it if needed.`
            );

        } catch (error) {
            console.error(
                '[Receiver] Consent submission failed:',
                error
            );

            if (
                currentCallRef.current?.callId === targetCall.callId
            ) {
                setConsentError(
                    error?.response?.data?.error?.message ||
                    error?.response?.data?.message ||
                    error?.message ||
                    'Unable to submit passenger consent.'
                );
            }
        } finally {
            consentSubmitInProgressRef.current = false;

            if (
                currentCallRef.current?.callId === targetCall.callId
            ) {
                setIsSubmittingConsent(false);
                setSubmittingConsentType(null);
            }
        }
    };

    const toggleMic = () => {
        setIsMicMuted((prev) => !prev);
    };

    const toggleCamera = () => {
        setIsCameraOff((prev) => !prev);
    };

    const flipCamera = () => {
        localStreamRef.current?.getVideoTracks?.().forEach((track) => {
            track._switchCamera?.();
        });
    };

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
            cleanupReceiverMedia();

            const socket = getSignalingSocket();

            if (socket?.connected) {
                try {
                    await signalingRequest(socket, 'session:logout', { requestId: uuidv4(), });
                } catch (socketError) {
                    console.warn('[Receiver] Socket logout failed:', socketError?.message);
                }
            }

            await logoutHandler();
            disconnectSignaling();

            router.replace('/receiver-login');

        } catch (error) {
            Alert.alert('Logout failed', error?.message || 'Unable to sign out.');
        } finally {
            setLoggingOut(false);
        }
    };

    return {
        identity,
        loading,
        loggingOut,
        connectionStatus,
        connectionError,
        receiverStatus,
        waitingCalls,
        currentCall,
        remainingSeconds,
        isAcceptingCall,
        isRejectingCall,
        isEndingCall,
        localStream,
        remoteStream,
        mediaStatus,
        mediaError,
        isMicMuted,
        isCameraOff,
        isSubmittingConsent,
        submittingConsentType,
        submittedConsentTypes,
        acceptedConsents,
        consentError,
        consentNotice,
        acceptedConsentError,
        handleSubmitReceiverConsent,
        handleAcceptCall,
        handleRejectCall,
        handleEndCall,
        toggleMic,
        toggleCamera,
        flipCamera,
        handleLogout,
    };
};

export default useReceiverCall;
