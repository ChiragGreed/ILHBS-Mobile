import 'react-native-get-random-values';
import { useEffect, useRef, useState } from 'react';
import { RTCView } from 'react-native-webrtc';
import { Animated, Image, Modal, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    COLORS,
    CameraIcon,
    CameraOffIcon,
    FlipCameraIcon,
    MaximizeIcon,
    MicIcon,
    MicOffIcon,
    MinimizeIcon,
    PhoneCallIcon,
    PhoneOffIcon,
    styles,
} from './styles/ActiveCallScreen';
import useActiveCall, { getCallObject } from '../hooks/useActiveCall';
import useActiveCallAnimation from '../hooks/useActiveCallAnimation';

const CALL_STARTED_STATUSES = ['ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING'];

const formatCallDuration = (totalSeconds) => {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
};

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

    const { isCancelling, cancellationError, remainingSeconds, serverCallState, isRinging, isEndedCall, canCancel, handleCancelPress, localStream, remoteStream, connectionStatus, webRTCError } = useActiveCall({ callData, rawCallData, onCancelCall, router });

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

    const handleEndCallPress = () => {
        if (canCancel) {
            handleCancelPress();
            return;
        }

        localStream?.getTracks?.().forEach((track) => {
            track.stop?.();
        });
        setIsFullscreen(false);

        if (typeof onCancelCall === 'function') {
            onCancelCall();
        } else {
            router?.back?.();
        }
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

    const renderVideoStageContent = (fullscreen = false) => (
        <TouchableOpacity
            activeOpacity={1}
            onPress={handleToggleControls}
            style={fullscreen ? styles.videoStagePressableFullscreen : styles.videoStagePressable}
            accessibilityLabel="Active video call stage, tap to toggle controls"
        >
            {remoteStream ? (
                <RTCView
                    streamURL={remoteStream.toURL()}
                    style={styles.remoteVideoView}
                    objectFit="cover"
                    zOrder={0}
                />
            ) : (
                <View style={styles.videoPlaceholder}>
                    <View style={styles.videoPlaceholderDot} />
                    <Text style={styles.videoPlaceholderTitle}>
                        {connectionStatus === 'failed'
                            ? 'Receiver video unavailable'
                            : 'Connecting receiver stream...'}
                    </Text>
                    <Text style={styles.videoPlaceholderSub}>
                        Waiting for media from Inline receiver
                    </Text>
                </View>
            )}

            <View pointerEvents="none" style={styles.videoTopScrim} />
            <View pointerEvents="none" style={styles.videoBottomScrim} />

            {/* Top Overlay: Receiver Label + Maximize/Minimize Toggle */}
            <View style={styles.stageTopOverlay}>
                <View style={styles.receiverBadge}>
                    <View style={styles.receiverDot} />
                    <Text style={styles.receiverBadgeText}>Inline receiver</Text>
                </View>

                <TouchableOpacity
                    style={styles.maximizeButton}
                    onPress={handleToggleFullscreen}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={fullscreen ? 'Exit fullscreen video' : 'Expand video fullscreen'}
                >
                    {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
                </TouchableOpacity>
            </View>

            {webRTCError ? (
                <View pointerEvents="none" style={styles.webRTCErrorBanner}>
                    <Text style={styles.webRTCErrorText} numberOfLines={2}>
                        {webRTCError}
                    </Text>
                </View>
            ) : null}

            {/* Bottom-Right Caller PiP */}
            <View
                pointerEvents="none"
                style={[styles.callerPip, !controlsVisible && styles.callerPipControlsHidden]}
            >
                {localStream && !isCameraOff ? (
                    <RTCView
                        streamURL={localStream.toURL()}
                        style={styles.callerPipVideo}
                        objectFit="cover"
                        mirror
                        zOrder={fullscreen ? 2 : 1}
                    />
                ) : (
                    <View style={styles.callerPipPlaceholder}>
                        <CameraOffIcon color={COLORS.textPlaceholder} size={16} />
                        <Text style={styles.callerPipPlaceholderText}>
                            {isCameraOff ? 'Camera off' : 'No video'}
                        </Text>
                    </View>
                )}

                <View style={styles.callerPipLabelBar}>
                    <Text style={styles.callerPipLabelText}>You</Text>
                    {isMicMuted ? <MicOffIcon color={COLORS.dockMutedIcon} size={11} /> : null}
                </View>
            </View>

            {/* Floating Call Controls Dock */}
            {controlsVisible ? (
                <View style={styles.controlsDockWrapper}>
                    <View style={styles.controlsDock}>
                        <TouchableOpacity
                            style={[styles.dockButton, isMicMuted && styles.dockButtonMuted]}
                            onPress={handleToggleMic}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
                        >
                            {isMicMuted ? <MicOffIcon /> : <MicIcon />}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.dockButton, isCameraOff && styles.dockButtonMuted]}
                            onPress={handleToggleCamera}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
                        >
                            {isCameraOff ? <CameraOffIcon /> : <CameraIcon />}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.dockButton}
                            onPress={handleFlipCamera}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel="Switch camera"
                        >
                            <FlipCameraIcon />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.dockEndCallButton}
                            onPress={handleEndCallPress}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                            accessibilityLabel="End call"
                        >
                            <PhoneOffIcon color={COLORS.white} size={18} />
                        </TouchableOpacity>
                    </View>
                </View>
            ) : null}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} translucent />

            {/* ── Top Header Bar (matches other screens, keeps Live connection pill) ── */}
            <View style={styles.topBar}>
                <Image
                    source={require('@/assets/images/dial-logo.png')}
                    style={styles.brandLogo}
                    resizeMode="contain"
                    accessibilityLabel="Delhi Indira Gandhi International Airport"
                />

                <View
                    style={styles.liveConnectionPill}
                    accessibilityRole="text"
                    accessibilityLabel={connectionLabel}
                >
                    <View style={styles.liveConnectionDot} />
                    <Text style={styles.liveConnectionText} numberOfLines={1}>
                        {connectionLabel}
                    </Text>
                </View>
            </View>

            {/* ── Main Content ── */}
            <View style={styles.contentLayer}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* ── Context Bar ── */}
                    <View style={styles.contextBar}>
                        <View style={styles.contextLeft}>
                            <Text style={styles.contextAppLabel}>VR APP</Text>
                            <Text style={styles.contextSeparator} accessible={false}>
                                •
                            </Text>
                            <Text style={styles.contextCallerLabel}>Caller: {resolvedCaller}</Text>
                        </View>
                        {isCallStarted ? (
                            <Text style={styles.callDurationText}>
                                {formatCallDuration(callDurationSeconds)}
                            </Text>
                        ) : (
                            <Text style={styles.contextStateLabel}>
                                {isEndedCall ? 'Outcall ended' : 'Outcall status'}
                            </Text>
                        )}
                    </View>

                    {/* ── Stage Card (Waiting before accept → Streaming video after accept) ── */}
                    {isCallStarted ? (
                        <View
                            style={styles.videoStageCard}
                            accessibilityLabel="Active video call stream"
                        >
                            {renderVideoStageContent(false)}
                        </View>
                    ) : (
                        <View
                            style={styles.stageCard}
                            accessibilityLabel="Call waiting status"
                        >
                        {/* Animated Phone Badge */}
                        <View style={styles.phoneBadgeWrapper}>
                            {isRinging ? (
                                <Animated.View
                                    pointerEvents="none"
                                    style={[
                                        styles.pulseRing,
                                        {
                                            opacity: pulseOpacity,
                                            transform: [{ scale: pulseScale }],
                                        },
                                    ]}
                                />
                            ) : null}

                            <View style={styles.phoneCircle}>
                                <PhoneCallIcon
                                    color={isRinging ? COLORS.callAmber : COLORS.textPlaceholder}
                                    size={30}
                                />
                            </View>
                        </View>

                        {/* Status Copy */}
                        <View style={styles.stageTextGroup}>
                            <Text style={styles.stageTitle}>{stageTitle}</Text>
                            <Text style={styles.stageSubtitle}>{stageSubtitle}</Text>
                        </View>

                        {/* Countdown Pill & Waiting Dots */}
                        <View style={styles.countdownSection}>
                            <View style={styles.countdownPill}>
                                <Text style={styles.countdownText}>{countdownLabel}</Text>
                            </View>

                            {isRinging ? (
                                <View style={styles.waitingDotsRow} accessibilityElementsHidden>
                                    <Animated.View style={[styles.waitingDot, styles.waitingDotAccent, getDotStyle(dot1Anim)]} />
                                    <Animated.View style={[styles.waitingDot, styles.waitingDotMuted, getDotStyle(dot2Anim)]} />
                                    <Animated.View style={[styles.waitingDot, styles.waitingDotMuted, getDotStyle(dot3Anim)]} />
                                </View>
                            ) : null}
                        </View>
                        </View>
                    )}

                    {/* ── Bottom Caller Status & Cancel / End Call Action Card ── */}
                    <View style={[styles.card, styles.detailsActionCard]}>
                        <View style={styles.callSummaryRow}>
                            <View style={styles.callSummaryLeft}>
                                <Text style={styles.callSummaryTitle}>{summaryTitle}</Text>
                                <Text style={styles.callSummaryBagTag} numberOfLines={1}>
                                    Bag tag: {resolvedBagTag}
                                </Text>
                            </View>

                            <View
                                style={[
                                    styles.statusBadge,
                                    isCallStarted && styles.statusBadgeConnected,
                                    !isCallStarted && isEndedCall && styles.statusBadgeEnded,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.statusBadgeText,
                                        isCallStarted && styles.statusBadgeTextConnected,
                                        !isCallStarted && isEndedCall && styles.statusBadgeTextEnded,
                                    ]}
                                >
                                    {isCallStarted ? activeStatusLabel : statusBadgeText}
                                </Text>
                            </View>
                        </View>

                        {isCallStarted ? (
                            <TouchableOpacity
                                style={styles.endCallButton}
                                onPress={handleEndCallPress}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="End call"
                            >
                                <PhoneOffIcon color={COLORS.errorText} size={17} />
                                <Text style={styles.endCallButtonText}>End call</Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={[
                                    styles.cancelButton,
                                    (!canCancel || isCancelling) && styles.cancelButtonDisabled,
                                ]}
                                onPress={handleCancelPress}
                                disabled={!canCancel || isCancelling}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="Cancel call"
                            >
                                <PhoneOffIcon color={COLORS.errorText} size={17} />
                                <Text style={styles.cancelButtonText}>
                                    {isCancelling ? 'Cancelling...' : 'Cancel call'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* ── Bottom Request Saved / Active Notice ── */}
                    <Text style={styles.footerNotice}>{footerNotice}</Text>

                    <Modal
                        visible={isCallStarted && isFullscreen}
                        animationType="fade"
                        onRequestClose={handleToggleFullscreen}
                    >
                        <SafeAreaView style={styles.fullscreenModalSafe}>
                            <View style={styles.videoStageFullscreen}>
                                {renderVideoStageContent(true)}
                            </View>
                        </SafeAreaView>
                    </Modal>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default ActiveCallScreen;
