import 'react-native-get-random-values';
import { useEffect, useRef, useState } from 'react';
import { SafeAreaView, ScrollView, StatusBar, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, styles } from './styles/ActiveCallScreen';
import useActiveCall, { getCallObject } from '../hooks/useActiveCall';
import useActiveCallAnimation from '../hooks/useActiveCallAnimation';
import ActiveCallHeader from '../components/ActiveCallHeader';
import CallContextBar from '../components/CallContextBar';
import WaitingCallStage from '../components/WaitingCallStage';
import CallSummaryCard from '../components/CallSummaryCard';
import { ActiveVideoCall, FullscreenVideoModal } from '../components/VideoCallStage';
import useCallerConsents from '../hooks/useCallerConsents';
import CallerConsentModal from '../components/CallerConsentModal';
import { playCallerLoop, playCallerAnnouncement, stopCallerAudio, disposeCallerAudio } from '../utils/callAudioService';


const CALL_STARTED_STATUSES = ['ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING'];

const ActiveCallScreen = ({ bagTag: bagTagProp, bagDetails, callerName: callerNameProp, callData: callDataProp, connectionLabel = 'Live connection', onCancelCall }) => {
    const router = useRouter();
    const params = useLocalSearchParams();

    const rawCallData = callDataProp || (
        Array.isArray(params.callData)
            ? params.callData[0]
            : params.callData
    );

    let callData = null;

    if (typeof rawCallData === 'object') {
        callData = rawCallData;
    } else if (typeof rawCallData === 'string' && rawCallData) {
        try {
            callData = JSON.parse(rawCallData);
        } catch (error) {
            console.log('Unable to parse call data:', error);
        }
    }

    callData = getCallObject(callData);

    const resolvedBagTag =
        bagTagProp ||
        bagDetails?.scannedBagTag ||
        bagDetails?.tagNumber ||
        params.bagTag ||
        callData?.callReference ||
        '—';

    const resolvedCaller =
        callerNameProp ||
        params.callerName ||
        'AC';

    const { callDataState, isCancelling, cancellationError, remainingSeconds, serverCallState, isRinging, isEndedCall, canCancel, handleCancelPress, localStream, remoteStream, connectionStatus, webRTCError, handleEndCallRequest } = useActiveCall({ callData, rawCallData, onCancelCall, router });
    const activeCallId = callDataState?.callId || callDataState?.id || callData?.callId || callData?.id;

    const lastAnnouncementRef = useRef(null);

    useEffect(() => {
        const syncCallerAudio = async () => {
            if (!activeCallId) {
                stopCallerAudio();
                return;
            }

            // Caller is waiting in the queue.
            if (serverCallState === 'QUEUED') {
                await playCallerLoop('waiting');
                return;
            }

            // Check the actual reason returned by the backend.
            const endReason = callDataState?.reason;

            let announcement = null;

            if (endReason === 'Receiver rejected the call') {
                announcement = 'declined';
            } else if (endReason === 'No answer') {
                announcement = 'unavailable';
            }

            if (announcement) {
                const announcementKey =
                    `${activeCallId}:${announcement}`;

                // Prevent duplicate announcements for the same call.
                if (lastAnnouncementRef.current !== announcementKey) {
                    lastAnnouncementRef.current = announcementKey;

                    await playCallerAnnouncement(announcement);
                }

                return;
            }

            // Stop waiting sound when leaving these states.
            stopCallerAudio();
        };

        void syncCallerAudio();

    }, [
        activeCallId,
        serverCallState,
        callDataState?.reason
    ]);

    // Release audio resources when ActiveCallScreen is unmounted.
    useEffect(() => {
        return () => {
            disposeCallerAudio();
        };
    }, []);

    const { pendingConsent, isAccepting, consentError, consentNotice, handleAcceptConsent } = useCallerConsents({
        callId: activeCallId,
        bagTag: resolvedBagTag,
        callState: serverCallState,
    });

    const { dot1Anim, dot2Anim, dot3Anim, pulseScale, pulseOpacity, getDotStyle } = useActiveCallAnimation(isRinging);

    const isCallStarted = CALL_STARTED_STATUSES.includes(serverCallState);
    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [callDurationSeconds, setCallDurationSeconds] = useState(0);
    const hideControlsTimerRef = useRef(null);

    const scheduleControlsHide = () => {
        if (hideControlsTimerRef.current) {
            clearTimeout(hideControlsTimerRef.current);
        }
        hideControlsTimerRef.current = setTimeout(() => {
            setControlsVisible(false);
        }, 4000);
    };

    useEffect(() => {
        if (!isCallStarted) {
            setCallDurationSeconds(0);
            setIsFullscreen(false);
            setControlsVisible(true);
            return;
        }

        setCallDurationSeconds(0);
        const interval = setInterval(() => {
            setCallDurationSeconds((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [isCallStarted]);

    useEffect(() => {
        if (!isCallStarted) {
            if (hideControlsTimerRef.current) {
                clearTimeout(hideControlsTimerRef.current);
            }
            return;
        }

        if (controlsVisible) {
            scheduleControlsHide();
        }

        return () => {
            if (hideControlsTimerRef.current) {
                clearTimeout(hideControlsTimerRef.current);
            }
        };
    }, [isCallStarted, controlsVisible]);

    useEffect(() => {
        if (!localStream) return;

        localStream.getAudioTracks?.().forEach((track) => {
            track.enabled = !isMicMuted;
        });
        localStream.getVideoTracks?.().forEach((track) => {
            track.enabled = !isCameraOff;
        });
    }, [localStream, isMicMuted, isCameraOff]);

    const handleToggleControls = () => {
        setControlsVisible((prev) => !prev);
    };

    const handleToggleMic = () => {
        setIsMicMuted((prev) => !prev);
        scheduleControlsHide();
    };

    const handleToggleCamera = () => {
        setIsCameraOff((prev) => !prev);
        scheduleControlsHide();
    };

    const handleFlipCamera = () => {
        localStream?.getVideoTracks?.().forEach((track) => {
            track._switchCamera?.();
        });
        scheduleControlsHide();
    };

    const handleToggleFullscreen = () => {
        setIsFullscreen((prev) => !prev);
        setControlsVisible(true);
        scheduleControlsHide();
    };

    const handleEndCallPress = async () => {
        // Before receiver acceptance, use the existing cancellation flow.
        if (canCancel) {
            await handleCancelPress();
            return;
        }

        // After acceptance, send call:end to the backend.
        await handleEndCallRequest();
    };

    const handleReturnToBagScan = () => {
        router.replace('/baggage-scan');
    };

    const stageTitleByState = {
        CREATED: 'Creating call',
        QUEUED: 'Call queued',
        RINGING: 'Calling receiver',
        REJECTED: 'Call rejected',
        CANCELLED: 'Call cancelled',
        TIMED_OUT: 'Call timed out',
        ACCEPTED: 'Call accepted',
        CONNECTING: 'Connecting call',
        CONNECTED: 'Call connected',
        RECONNECTING: 'Reconnecting call',
        FAILED: 'Call failed',
        ENDED: 'Call ended',
    };

    const stageSubtitleByState = {
        CREATED: 'The call is being created',
        QUEUED: 'Waiting for the receiver queue',
        RINGING: 'Waiting for the receiver to answer',
        REJECTED: 'The receiver rejected the call',
        CANCELLED: 'The call was cancelled',
        TIMED_OUT: 'The call reached the server timeout',
        ACCEPTED: 'The receiver accepted the call',
        CONNECTING: 'Establishing the call connection',
        CONNECTED: 'The call is connected',
        RECONNECTING: 'Restoring the call connection',
        FAILED: 'The call could not continue',
        ENDED: 'The call has ended',
    };

    const stageTitle = stageTitleByState[serverCallState] || 'Call status unavailable';
    const stageSubtitle = stageSubtitleByState[serverCallState] || 'Waiting for call status';
    const countdownLabel = isRinging
        ? remainingSeconds > 0
            ? `${remainingSeconds}s remaining`
            : 'Awaiting server update'
        : isCallStarted
            ? serverCallState
            : '0s remaining';
    const statusBadgeText = serverCallState;
    const summaryTitle = isCallStarted
        ? serverCallState === 'CONNECTED'
            ? 'Connected to receiver'
            : serverCallState === 'RECONNECTING'
                ? 'Reconnecting to receiver'
                : 'Connecting to receiver'
        : stageTitle;
    const activeStatusLabel = serverCallState === 'CONNECTED'
        ? 'Connected'
        : serverCallState === 'RECONNECTING'
            ? 'Reconnecting'
            : 'Connecting';
    const footerNotice = cancellationError ||
        (isCallStarted
            ? 'VR call active with the Inline receiver.'
            : isEndedCall
                ? `VR call status: ${serverCallState}`
                : 'Request saved. Calling the Inline receiver.');

    const videoStageProps = {
        remoteStream,
        localStream,
        connectionStatus,
        webRTCError,
        isCameraOff,
        isMicMuted,
        controlsVisible,
        onToggleControls: handleToggleControls,
        onToggleFullscreen: handleToggleFullscreen,
        onToggleMic: handleToggleMic,
        onToggleCamera: handleToggleCamera,
        onFlipCamera: handleFlipCamera,
        onEndCallPress: handleEndCallPress,
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} translucent />
            <ActiveCallHeader connectionLabel={connectionLabel} />

            <View style={styles.contentLayer}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <CallContextBar
                        resolvedCaller={resolvedCaller}
                        isCallStarted={isCallStarted}
                        callDurationSeconds={callDurationSeconds}
                        isEndedCall={isEndedCall}
                    />

                    {isCallStarted ? (
                        <ActiveVideoCall {...videoStageProps} />
                    ) : (
                        <WaitingCallStage
                            isRinging={isRinging}
                            isQueued={serverCallState === 'QUEUED'}
                            queuePosition={callDataState?.queuePosition}
                            pulseOpacity={pulseOpacity}
                            pulseScale={pulseScale}
                            stageTitle={stageTitle}
                            stageSubtitle={stageSubtitle}
                            countdownLabel={countdownLabel}
                            getDotStyle={getDotStyle}
                            dot1Anim={dot1Anim}
                            dot2Anim={dot2Anim}
                            dot3Anim={dot3Anim}
                        />
                    )}

                    <CallSummaryCard
                        isCallStarted={isCallStarted}
                        isEndedCall={isEndedCall}
                        summaryTitle={summaryTitle}
                        resolvedBagTag={resolvedBagTag}
                        activeStatusLabel={activeStatusLabel}
                        statusBadgeText={statusBadgeText}
                        isCancelling={isCancelling}
                        canCancel={canCancel}
                        handleCancelPress={handleCancelPress}
                        handleEndCallPress={handleEndCallPress}
                        onReturnToBagScan={handleReturnToBagScan}
                    />

                    <Text style={styles.footerNotice}>{footerNotice}</Text>

                    {consentNotice ? (
                        <Text
                            style={[
                                styles.footerNotice,
                                { color: COLORS.liveText },
                            ]}
                        >
                            {consentNotice}
                        </Text>
                    ) : null}

                    {consentError && !pendingConsent && serverCallState === 'CONNECTED' ? (
                        <Text
                            style={[
                                styles.footerNotice,
                                { color: COLORS.errorText },
                            ]}
                        >
                            {consentError}
                        </Text>
                    ) : null}

                    <FullscreenVideoModal
                        visible={isCallStarted && isFullscreen}
                        onRequestClose={handleToggleFullscreen}
                        {...videoStageProps}
                    />

                    <CallerConsentModal
                        visible={
                            serverCallState === 'CONNECTED' &&
                            Boolean(pendingConsent)
                        }
                        consent={pendingConsent}
                        isAccepting={isAccepting}
                        error={consentError}
                        onAccept={handleAcceptConsent}
                    />

                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default ActiveCallScreen;
