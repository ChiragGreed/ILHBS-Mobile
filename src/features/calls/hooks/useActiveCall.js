import { v4 as uuidv4 } from 'uuid';
import { getSignalingSocket } from '../services/signalingService';
import { signalingRequest } from '../utils/signalingRequest';
import { useEffect, useRef, useState } from 'react';
import { captureCallMedia, stopMediaStream } from '../services/mediaCaptureService';
import { WebRTCSession } from '../services/webrtcSessionService';

const ACTIVE_RING_STATUSES = new Set(['CREATED', 'QUEUED', 'RINGING']);
const ACTIVE_CALL_STATUSES = new Set(['CREATED', 'QUEUED', 'RINGING', 'ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING']);
const ENDED_CALL_STATUSES = new Set(['REJECTED', 'CANCELLED', 'TIMED_OUT', 'FAILED', 'ENDED']);

export const getCallObject = (payload) =>
    payload?.data?.call ||
    payload?.call ||
    payload?.data ||
    payload ||
    null;

const getCallId = (payload) => {
    const call = getCallObject(payload);
    return call?.callId || call?.id || payload?.callId || payload?.id || null;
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

const useActiveCall = ({ callData, rawCallData, onCancelCall, router }) => {
    const [callDataState, setCallDataState] = useState(getCallObject(callData));
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancellationError, setCancellationError] = useState('');
    const [isEnding, setIsEnding] = useState(false);

    const webRTCSessionRef = useRef(null);
    const localStreamRef = useRef(null);
    const mediaStartStarted = useRef(false);

    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState('idle');
    const [webRTCError, setWebRTCError] = useState('');

    useEffect(() => {
        setCallDataState(getCallObject(callData));
    }, [rawCallData]);

    const callId = callDataState?.callId || callDataState?.id;
    const ringDeadline = parseRingDeadline(callDataState?.ringDeadline);
    const rawServerCallState = callDataState?.state || callDataState?.status;
    const serverCallState = typeof rawServerCallState === 'string' && rawServerCallState.trim()
        ? rawServerCallState.trim().toUpperCase()
        : 'UNKNOWN';
    const isRinging = ACTIVE_RING_STATUSES.has(serverCallState);
    const isActiveCall = ACTIVE_CALL_STATUSES.has(serverCallState);
    const isEndedCall = ENDED_CALL_STATUSES.has(serverCallState);
    const canCancel = ['CREATED', 'QUEUED', 'RINGING'].includes(serverCallState);

    const [remainingSeconds, setRemainingSeconds] = useState(() =>
        ringDeadline !== null
            ? Math.max(0, Math.ceil((ringDeadline - Date.now()) / 1000))
            : 0
    );

    useEffect(() => {
        const socket = getSignalingSocket();

        if (!socket || callId == null) return undefined;

        let effectActive = true;

        const handleCallAccepted = async (data) => {
            const acceptedCall = getCallObject(data);

            if (String(getCallId(data)) !== String(callId)) return;
            if (!acceptedCall) return;

            setCallDataState((previous) => ({
                ...(previous || {}),
                ...acceptedCall,
                state: acceptedCall.state || 'ACCEPTED',
            }));

            if (mediaStartStarted.current) return;
            mediaStartStarted.current = true;

            try {
                const stream = await captureCallMedia();

                if (!effectActive) {
                    stopMediaStream(stream);
                    return;
                }

                if (!effectActive) {
                    stopMediaStream(stream);
                    return;
                }

                localStreamRef.current = stream;
                setLocalStream(stream);

                const session = new WebRTCSession({
                    socket,
                    call: acceptedCall,
                    polite: data.polite,
                    onRemoteStream: setRemoteStream,
                    onStatus: setConnectionStatus,
                    onError: setWebRTCError,
                });

                webRTCSessionRef.current = session;

                await session.start(stream);

            } catch (error) {
                if (!effectActive) return;

                console.error('Unable to start caller media:', error);
                setWebRTCError(
                    error?.message || 'Unable to start the audio/video call.'
                );
                setConnectionStatus('failed');
            }
        };

        const handleCallUpdated = (data) => {
            const updatedCall = getCallObject(data);
            if (String(getCallId(data)) !== String(callId)) return;
            if (!updatedCall) return;

            console.log('Call updated:', data);
            setCallDataState((previous) =>
                previous ? { ...previous, ...updatedCall } : updatedCall
            );
        };

        const handleCallEnded = (data) => {
            const endedCall = getCallObject(data);
            if (String(getCallId(data)) !== String(callId)) return;
            if (!endedCall) return;

            console.log('Call ended:', data);
            setCallDataState((previous) =>
                previous
                    ? { ...previous, ...endedCall, state: endedCall?.state || 'ENDED' }
                    : { ...endedCall, state: endedCall?.state || 'ENDED' }
            );
            cleanupMediaSession();
        };

        const handleCallError = (data) => {
            const errorCall = getCallObject(data);
            const errorCallId =
                getCallId(data) ??
                data?.error?.callId ??
                data?.error?.data?.callId ??
                null;

            if (errorCallId == null) return;
            if (String(errorCallId) !== String(callId)) return;

            console.log('Call error:', data);

            if (
                errorCall &&
                typeof errorCall === 'object' &&
                (errorCall.callId || errorCall.id || errorCall.state)
            ) {
                setCallDataState((previous) =>
                    previous ? { ...previous, ...errorCall } : errorCall
                );
            }
        };

        socket.on('call:accepted', handleCallAccepted);
        socket.on('call:updated', handleCallUpdated);
        socket.on('call:ended', handleCallEnded);
        socket.on('call:error', handleCallError);

        return () => {
            effectActive = false;

            socket.off('call:accepted', handleCallAccepted);
            socket.off('call:updated', handleCallUpdated);
            socket.off('call:ended', handleCallEnded);
            socket.off('call:error', handleCallError);

            cleanupMediaSession();
        };
    }, [callId]);

    useEffect(() => {
        if (ringDeadline === null) {
            setRemainingSeconds(0);
            return undefined;
        }

        const updateCountdown = () => {
            setRemainingSeconds(
                Math.max(0, Math.ceil((ringDeadline - Date.now()) / 1000))
            );
        };

        updateCountdown();
        const timer = setInterval(updateCountdown, 1000);

        return () => clearInterval(timer);
    }, [ringDeadline]);

    const handleCancelPress = async () => {
        if (!canCancel || isCancelling || callId == null) return;

        const socket = getSignalingSocket();
        if (!socket) {
            setCancellationError('Signaling server is not connected.');
            return;
        }

        setCancellationError('');
        setIsCancelling(true);

        try {
            const result = await signalingRequest(
                socket,
                'call:cancel',
                {
                    requestId: uuidv4(),
                    callId,
                }
            );

            const cancelledCall = getCallObject(result);
            const returnedCallId = getCallId(result);

            setCallDataState((previous) => {
                if (cancelledCall && (
                    returnedCallId == null ||
                    String(returnedCallId) === String(callId)
                )) {
                    const returnedState =
                        cancelledCall?.state ||
                        cancelledCall?.status ||
                        'CANCELLED';

                    return {
                        ...(previous || {}),
                        ...cancelledCall,
                        state: String(returnedState).toUpperCase(),
                    };
                }

                return {
                    ...(previous || {}),
                    state: 'CANCELLED',
                };
            });

            if (typeof onCancelCall === 'function') {
                onCancelCall();
            } else if (router.canGoBack()) {
                router.back();
            }
        } catch (error) {
            setCancellationError(
                error?.response?.data?.message ||
                error?.message ||
                'Unable to cancel the call. Please try again.'
            );
        } finally {
            setIsCancelling(false);
        }
    };

    const getPermissionError = (result) => {
        if (!result) {
            return 'Unable to request camera and microphone permissions. Please check your device settings and try again.';
        }

        const missingPermissions = [];

        if (!result.cameraGranted) {
            missingPermissions.push('camera');
        }

        if (!result.microphoneGranted) {
            missingPermissions.push('microphone');
        }

        if (missingPermissions.length === 2) {
            return 'Camera and microphone access are required to start this video call. Please enable both permissions in your device settings and try again.';
        }

        return `${missingPermissions[0]} access is required to start this video call. Please enable ${missingPermissions[0]} permission in your device settings and try again.`;
    };

    const cleanupMediaSession = () => {
        webRTCSessionRef.current?.close();
        webRTCSessionRef.current = null;

        stopMediaStream(localStreamRef.current);
        localStreamRef.current = null;

        setLocalStream(null);
        setRemoteStream(null);
        setConnectionStatus('idle');
    };

    const handleEndCallRequest = async () => {
        const acceptedStates = [
            'ACCEPTED',
            'CONNECTING',
            'CONNECTED',
            'RECONNECTING',
        ];

        if (
            !acceptedStates.includes(serverCallState) ||
            isEnding ||
            callId == null
        ) {
            return false;
        }

        const socket = getSignalingSocket();

        if (!socket?.connected) {
            setCancellationError('Signaling server is disconnected.');
            return false;
        }

        setCancellationError('');
        setIsEnding(true);

        try {
            await signalingRequest(socket, 'call:end', {
                requestId: uuidv4(),
                callId,
            });

            setCallDataState((previous) => ({
                ...(previous || {}),
                callId,
                state: 'ENDED',
            }));

            cleanupMediaSession();

            return true;
        } catch (error) {
            setCancellationError(
                error?.message || 'Unable to end the call. Please try again.'
            );

            return false;
        } finally {
            setIsEnding(false);
        }
    };

    return { callDataState, isCancelling, cancellationError, remainingSeconds, serverCallState, isRinging, isActiveCall, isEndedCall, canCancel, localStream, remoteStream, connectionStatus, webRTCError, handleCancelPress, getPermissionError, handleEndCallRequest };
};

export default useActiveCall;