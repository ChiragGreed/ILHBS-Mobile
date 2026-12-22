import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import 'react-native-get-random-values';

import useAuth from '../../auth/hooks/useAuth';
import 'react-native-get-random-values';

import { v4 as uuidv4 } from 'uuid';
import { RTCView } from 'react-native-webrtc';
import { captureCallMedia, stopMediaStream } from '../../caller/services/mediaCaptureService';
import { WebRTCSession } from '../../caller/services/webrtcSessionService';

import { connectSignaling, disconnectSignaling, getSignalingSocket } from '../../caller/services/signalingService';
import { signalingRequest } from '../../caller/utils/signalingRequest';

const useReceiverCall = () => {
    const router = useRouter();
    const { getCurrentIdentityHandler, logoutHandler } = useAuth();

    const [identity, setIdentity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    const [connectionStatus, setConnectionStatus] = useState('connecting');
    const [connectionError, setConnectionError] = useState('');
    const [receiverStatus, setReceiverStatus] = useState(null);

    const [waitingCalls, setWaitingCalls] = useState([]);
    const [currentCall, setCurrentCall] = useState(null);

    const currentCallRef = useRef(null);
    currentCallRef.current = currentCall;

    const sessionExpiryAlertShown = useRef(false);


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

                const restoredCall = Array.isArray(synchronized) ? synchronized.find((call) =>
                    call.receiverId === identity.userId &&
                    (!identity.assignedReceiverId || call.receiverEndpointId === identity.assignedReceiverId)
                )
                    : synchronized;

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
        const handleIncomingCall = (incomingCall) => {
            if (
                incomingCall?.receiverEndpointId &&
                incomingCall.receiverEndpointId !== identity.assignedReceiverId
            ) {
                return;
            }

            console.log('[Receiver] Incoming call:', incomingCall);

            cleanupReceiverMedia();

            currentCallRef.current = incomingCall;
            setCurrentCall(incomingCall);
            setMediaError('');
        };

        // Queue changes pushed by the backend.
        const handleQueueUpdate = (queue) => {
            if (queue?.receiverEndpointId !== identity.assignedReceiverId) { return; }

            setWaitingCalls(Array.isArray(queue.calls) ? queue.calls : []);
        };

        // Call state updates.
        const handleCallUpdated = (updatedCall) => {
            if (currentCallRef.current?.callId !== updatedCall?.callId) { return; }

            currentCallRef.current = updatedCall;
            setCurrentCall(updatedCall);
        };

        // An accepted call can be restored through call:sync.
        const handleCallAccepted = async (accepted) => {
            const acceptedCall = accepted?.call;

            if (!acceptedCall?.callId) return;

            // Only handle calls assigned to this receiver.
            if (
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

            currentCallRef.current = acceptedCall;
            setCurrentCall(acceptedCall);

            if (mediaStartedCallIdRef.current === acceptedCall.callId) {
                return;
            }

            // Prevent duplicate WebRTC sessions if the event arrives more than once.
            mediaStartedCallIdRef.current = acceptedCall.callId;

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
                        currentCallRef.current?.callId !== acceptedCall.callId
                    ) {
                        stopMediaStream(stream);
                        mediaStartedCallIdRef.current = null;
                        return;
                    }

                    localStreamRef.current = stream;
                    setLocalStream(stream);
                }

                console.log('[Receiver] Starting WebRTC session');

                const session = new WebRTCSession({
                    socket,
                    call: acceptedCall,

                    // The backend identifies the receiver as the polite peer.
                    polite: accepted.polite,

                    onRemoteStream: (stream) => {
                        if (currentCallRef.current?.callId !== acceptedCall.callId) {
                            return;
                        }

                        console.log('[Receiver] Remote stream received');
                        setRemoteStream(stream);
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

                await session.start(stream);

            } catch (error) {
                console.error(
                    '[Receiver] Failed to start WebRTC:',
                    error
                );

                mediaStartedCallIdRef.current = null;

                setMediaStatus('failed');
                setMediaError(
                    error?.message || 'Unable to start the video call.'
                );
            }
        };

        const handleCallEnded = (endedCall) => {
            if (
                currentCallRef.current?.callId !== endedCall?.callId
            ) {
                return;
            }

            console.log('[Receiver] Call ended:', endedCall);

            currentCallRef.current = null;
            setCurrentCall(null);

            cleanupReceiverMedia();

            console.log('[Receiver] End reason:', endedCall.reason);
        };

        useEffect(() => {
            localStream?.getAudioTracks?.().forEach((track) => {
                track.enabled = !isMicMuted;
            });

            localStream?.getVideoTracks?.().forEach((track) => {
                track.enabled = !isCameraOff;
            });
        }, [localStream, isMicMuted, isCameraOff]);

        // Register listeners before starting registration.
        socket.on('connect', handleConnect);
        socket.on('disconnect', handleDisconnect);
        socket.on('connect_error', handleConnectError);

        socket.on('call:incoming', handleIncomingCall);
        socket.on('call:queue', handleQueueUpdate);
        socket.on('call:updated', handleCallUpdated);
        socket.on('call:accepted', handleCallAccepted);
        socket.on('call:ended', handleCallEnded);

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
        };

    }, [
        identity?.userId,
        identity?.role,
        identity?.assignedReceiverId,
        router,
    ]);

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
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
        handleLogout,
    };
};

export default useReceiverCall;
