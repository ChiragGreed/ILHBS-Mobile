import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, CheckCircleIcon, LogoutIcon, PhoneCallIcon, PhoneOffIcon, VideoCameraIcon, styles } from './styles/ReceiverCallScreen';
import useReceiverCall from '../hooks/useReceiverCall';
import useActiveCallAnimation from '../../caller/hooks/useActiveCallAnimation';
import { ReceiverActiveVideoCall, ReceiverFullscreenVideoModal } from '../components/ReceiverVideoStage';
import ReceiverBagDetailsCard from '../components/ReceiverBagDetailsCard';
import ReceiverBoardingPassCard from '../components/ReceiverBoardingPassCard';
import ReceiverConsentsCard from '../components/ReceiverConsentsCard';

const getInitials = (name) => {
    if (typeof name !== 'string' || !name.trim()) return 'RC';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatRoleLabel = (role) => {
    if (role === 'RECEIVER') return 'Receiver';
    return role || 'Receiver';
};

const ACTIVE_CALL_STATES = ['ACCEPTED', 'CONNECTING', 'CONNECTED', 'RECONNECTING'];

const ReceiverCallScreen = () => {
    const {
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
    } = useReceiverCall();

    const isIncomingCall = currentCall?.state === 'RINGING';
    const isCallActive = ACTIVE_CALL_STATES.includes(currentCall?.state);

    const [controlsVisible, setControlsVisible] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [callDurationSeconds, setCallDurationSeconds] = useState(0);
    const [isBoardingPassExpanded, setIsBoardingPassExpanded] = useState(false);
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
        if (!isCallActive) {
            setCallDurationSeconds(0);
            setIsFullscreen(false);
            setControlsVisible(true);
            setIsBoardingPassExpanded(false);
            return undefined;
        }

        setCallDurationSeconds(0);
        const interval = setInterval(() => {
            setCallDurationSeconds((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [isCallActive]);

    useEffect(() => {
        if (!isCallActive) {
            if (hideControlsTimerRef.current) {
                clearTimeout(hideControlsTimerRef.current);
            }
            return undefined;
        }

        if (controlsVisible) {
            scheduleControlsHide();
        }

        return () => {
            if (hideControlsTimerRef.current) {
                clearTimeout(hideControlsTimerRef.current);
            }
        };
    }, [isCallActive, controlsVisible]);

    const handleToggleControls = () => {
        setControlsVisible((prev) => !prev);
    };

    const handleToggleMic = () => {
        toggleMic();
        scheduleControlsHide();
    };

    const handleToggleCamera = () => {
        toggleCamera();
        scheduleControlsHide();
    };

    const handleFlipCamera = () => {
        flipCamera();
        scheduleControlsHide();
    };

    const handleToggleFullscreen = () => {
        setIsFullscreen((prev) => !prev);
        setControlsVisible(true);
        scheduleControlsHide();
    };

    const { dot1Anim, dot2Anim, dot3Anim, pulseScale, pulseOpacity, getDotStyle } = useActiveCallAnimation(isIncomingCall);

    if (loading) {
        return (
            <SafeAreaView style={styles.loadingSafeArea}>
                <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} translucent />
                <ActivityIndicator size="large" color={COLORS.brandPrimary} />
                <Text style={styles.loadingText}>Loading receiver workspace...</Text>
            </SafeAreaView>
        );
    }

    if (!identity) return null;

    const displayName = identity.displayName || 'Inline Receiver';
    const receiverInitials = getInitials(displayName);
    const receiverRoleLabel = formatRoleLabel(identity.role);
    const receiverSubLabel = identity.assignedReceiverId
        ? `${receiverRoleLabel} · ${identity.assignedReceiverId}`
        : receiverRoleLabel;
    const contextReceiverLabel = identity.assignedReceiverId || 'Inline';

    const isOnline = connectionStatus === 'online';

    const connectionLabel = connectionStatus === 'online'
        ? 'Live connection'
        : connectionStatus === 'registering'
            ? 'Registering...'
            : connectionStatus === 'reconnecting'
                ? 'Reconnecting...'
                : connectionStatus === 'error'
                    ? 'Connection issue'
                    : 'Connecting...';

    const callerDisplayName =
        currentCall?.callerDisplayName ||
        currentCall?.callerName ||
        'Airline staff';
    const bagTagLabel = currentCall?.callReference || currentCall?.bagTag || '—';
    const passengerLabel = currentCall?.passengerName || currentCall?.passenger || '';

    const airlineStaffLabel =
        currentCall?.airlineStaffName ||
        currentCall?.staffName ||
        currentCall?.callerDisplayName ||
        currentCall?.callerName ||
        '—';
    const aepNumberLabel =
        currentCall?.aepNumber ||
        currentCall?.callerAepNumber ||
        currentCall?.aep ||
        '—';
    const boardingPassUri =
        currentCall?.boardingPassImage ||
        currentCall?.boardingPassUrl ||
        currentCall?.boardingPassUri ||
        currentCall?.boardingPass ||
        '';

    const countdownLabel = isAcceptingCall
        ? 'Connecting...'
        : isRejectingCall
            ? 'Rejecting...'
            : remainingSeconds > 0
                ? `${remainingSeconds}s remaining`
                : 'Awaiting server update';

    const displayError = mediaError || connectionError;

    const connectionSummaryText = isOnline
        ? `Registered${receiverStatus?.locationName ? ` at ${receiverStatus.locationName}` : ''}. Listening for calls.`
        : connectionError || 'Connecting to the Calling App service...';

    const contextStatusLabel = isIncomingCall
        ? 'Incoming call'
        : isCallActive
            ? currentCall?.state === 'CONNECTED'
                ? 'Audio/video connected.'
                : currentCall?.state === 'RECONNECTING'
                    ? 'Reconnecting...'
                    : 'Connecting audio/video...'
            : isOnline
                ? 'Standby'
                : connectionLabel;

    const footerNotice = isIncomingCall ? isAcceptingCall
        ? 'Call accepted. Starting secure audio/video connection.' : isRejectingCall
            ? 'Rejecting incoming call...' : 'Incoming call'
        : isCallActive ? `VR call active with ${callerDisplayName}.`
            : 'VR App · Secure one-to-one assistance';

    const videoStageProps = {
        remoteStream,
        localStream,
        mediaStatus,
        mediaError,
        callerDisplayName,
        callDurationSeconds,
        isCameraOff,
        isMicMuted,
        isEndingCall,
        controlsVisible,
        onToggleControls: handleToggleControls,
        onToggleFullscreen: handleToggleFullscreen,
        onToggleMic: handleToggleMic,
        onToggleCamera: handleToggleCamera,
        onFlipCamera: handleFlipCamera,
        onEndCallPress: handleEndCall,
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} translucent />

            {/* ── Top Header Bar (matches app theme, keeps Live connection pill) ── */}
            <View style={styles.topBar}>
                <Image
                    source={require('@/assets/images/dial-logo.png')}
                    style={styles.brandLogo}
                    resizeMode="contain"
                    accessibilityLabel="Delhi Indira Gandhi International Airport"
                />

                <View
                    style={[
                        styles.liveConnectionPill,
                        !isOnline && styles.liveConnectionPillPending,
                    ]}
                    accessibilityRole="text"
                    accessibilityLabel={connectionLabel}
                >
                    <View
                        style={[
                            styles.liveConnectionDot,
                            !isOnline && styles.liveConnectionDotPending,
                        ]}
                    />
                    <Text
                        style={[
                            styles.liveConnectionText,
                            !isOnline && styles.liveConnectionTextPending,
                        ]}
                        numberOfLines={1}
                    >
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
                            <Text style={styles.contextReceiverLabel} numberOfLines={1}>
                                Receiver: {contextReceiverLabel}
                            </Text>
                        </View>
                        <Text
                            style={[
                                styles.contextStateLabel,
                                isIncomingCall && styles.contextStateIncoming,
                                isCallActive && currentCall?.state === 'CONNECTED' && styles.contextStateLiveText,
                            ]}
                        >
                            {contextStatusLabel}
                        </Text>
                    </View>

                    {displayError ? (
                        <View style={styles.errorBanner} accessibilityRole="alert">
                            <Text style={styles.errorBannerText}>{displayError}</Text>
                        </View>
                    ) : null}

                    {/* ── Receiver Profile Card ── */}
                    <View style={[styles.card, styles.operatorCard]} accessibilityLabel="Logged-in receiver profile">
                        <View style={styles.operatorLeft}>
                            <View style={styles.operatorAvatar}>
                                <Text style={styles.operatorAvatarText}>{receiverInitials}</Text>
                            </View>
                            <View style={styles.operatorTextGroup}>
                                <Text style={styles.operatorName} numberOfLines={1}>
                                    {displayName}
                                </Text>
                                <Text style={styles.operatorRole} numberOfLines={1}>
                                    {receiverSubLabel}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.verifiedBadge}>
                            <CheckCircleIcon color={COLORS.verifiedText} size={14} />
                            <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                    </View>

                    {/* ── Dark Stage Card (Ready vs Incoming Call vs Active Video Call) ── */}
                    {isCallActive ? (
                        <ReceiverActiveVideoCall {...videoStageProps} />
                    ) : isIncomingCall ? (
                        <View style={styles.stageCard} accessibilityLabel="Incoming call status">
                            <View style={styles.phoneBadgeWrapper}>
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

                                <View style={styles.phoneCircle}>
                                    <PhoneCallIcon color={COLORS.callAmber} size={30} />
                                </View>
                            </View>

                            <View style={styles.stageTextGroup}>
                                <Text style={styles.stageTitle}>
                                    Incoming call from {callerDisplayName}
                                </Text>
                                <Text style={styles.stageSubtitle}>
                                    Accept to start the secure audio/video connection
                                </Text>
                            </View>

                            <View style={styles.countdownSection}>
                                <View style={styles.countdownPill}>
                                    <Text style={styles.countdownText}>{countdownLabel}</Text>
                                </View>

                                <View style={styles.waitingDotsRow} accessibilityElementsHidden>
                                    <Animated.View style={[styles.waitingDot, styles.waitingDotAccent, getDotStyle(dot1Anim)]} />
                                    <Animated.View style={[styles.waitingDot, styles.waitingDotMuted, getDotStyle(dot2Anim)]} />
                                    <Animated.View style={[styles.waitingDot, styles.waitingDotMuted, getDotStyle(dot3Anim)]} />
                                </View>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.stageCard} accessibilityLabel="Receiver ready status">
                            <View style={styles.cameraCircle}>
                                <VideoCameraIcon color={COLORS.white} size={32} />
                            </View>

                            <View style={styles.stageTextGroup}>
                                <Text style={styles.stageTitle}>
                                    {isCallActive
                                        ? 'Call connecting'
                                        : currentCall
                                            ? 'Call detected'
                                            : 'Ready for a call'}
                                </Text>
                                <Text style={styles.stageSubtitle}>
                                    {currentCall
                                        ? `Call from ${callerDisplayName}\nStatus: ${currentCall.state}`
                                        : waitingCalls.length > 0
                                            ? `${waitingCalls.length} caller(s) currently waiting.`
                                            : 'Your camera preview appears when you request or accept a call'}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* ── Bottom Card (Incoming Call Actions vs Active Call vs Standby Connection) ── */}
                    {isIncomingCall ? (
                        <View style={[styles.card, styles.detailsActionCard]} accessibilityLabel="Incoming call actions">
                            <View style={styles.callSummaryRow}>
                                <View style={styles.callSummaryLeft}>
                                    <Text style={styles.callSummaryTitle} numberOfLines={1}>
                                        Incoming call from {callerDisplayName}
                                    </Text>
                                    <Text style={styles.callSummaryMeta} numberOfLines={1}>
                                        Bag tag: {bagTagLabel}
                                    </Text>
                                    {passengerLabel ? (
                                        <Text style={styles.callSummaryMeta} numberOfLines={1}>
                                            Passenger: {passengerLabel}
                                        </Text>
                                    ) : null}
                                </View>

                                <View style={styles.ringingBadge}>
                                    <Text style={styles.ringingBadgeText}>Ringing</Text>
                                </View>
                            </View>

                            <View style={styles.actionButtonsRow}>
                                <TouchableOpacity
                                    style={[
                                        styles.rejectButton,
                                        (isRejectingCall || isAcceptingCall) && styles.actionButtonDisabled,
                                    ]}
                                    onPress={handleRejectCall}
                                    disabled={isRejectingCall || isAcceptingCall}
                                    activeOpacity={0.8}
                                    accessibilityRole="button"
                                    accessibilityLabel="Reject incoming call"
                                >
                                    <PhoneOffIcon color={COLORS.textLabel} size={17} />
                                    <Text style={styles.rejectButtonText}>
                                        {isRejectingCall ? 'Rejecting...' : 'Reject'}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.acceptButton,
                                        (isAcceptingCall || isRejectingCall) && styles.actionButtonDisabled,
                                    ]}
                                    onPress={handleAcceptCall}
                                    disabled={isAcceptingCall || isRejectingCall}
                                    activeOpacity={0.85}
                                    accessibilityRole="button"
                                    accessibilityLabel="Accept incoming call"
                                >
                                    <PhoneCallIcon color={COLORS.white} size={17} />
                                    <Text style={styles.acceptButtonText}>
                                        {isAcceptingCall ? 'Accepting...' : 'Accept'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : isCallActive ? (
                        <>
                            <ReceiverBagDetailsCard
                                bagTagLabel={bagTagLabel}
                                passengerName={passengerLabel}
                                airlineStaffName={airlineStaffLabel}
                                aepNumber={aepNumberLabel}
                                callState={currentCall?.state}
                            />

                            <ReceiverBoardingPassCard
                                boardingPassUri={boardingPassUri}
                                isExpanded={isBoardingPassExpanded}
                                onToggleExpand={() => setIsBoardingPassExpanded((prev) => !prev)}
                            />

                            <ReceiverConsentsCard
                                isSubmittingConsent={isSubmittingConsent}
                                submittingConsentType={submittingConsentType}
                                submittedConsentTypes={submittedConsentTypes}
                                acceptedConsents={acceptedConsents}
                                consentError={consentError}
                                consentNotice={consentNotice}
                                acceptedConsentError={acceptedConsentError}
                                onSubmitConsent={handleSubmitReceiverConsent}
                                disabled={isEndingCall || !currentCall?.callReference}
                            />
                        </>
                    ) : (
                        <View style={[styles.card, styles.connectionCard]} accessibilityLabel="Receiver connection status">
                            <View style={styles.connectionLeft}>
                                <Text style={styles.connectionTitle}>InLine Security Video Calls</Text>
                                <Text style={styles.connectionSubtitle}>{connectionSummaryText}</Text>
                            </View>

                            <View
                                style={[
                                    styles.activeBadge,
                                    !isOnline && styles.activeBadgePending,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.activeBadgeText,
                                        !isOnline && styles.activeBadgeTextPending,
                                    ]}
                                >
                                    {isOnline ? 'Active' : 'Offline'}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* ── Footer Notice ── */}
                    <Text style={styles.footerNotice}>{footerNotice}</Text>

                    {/* ── Sign Out Button ── */}
                    <TouchableOpacity
                        style={[
                            styles.logoutButton,
                            (loggingOut || isCallActive) && styles.logoutButtonDisabled,
                        ]}
                        onPress={handleLogout}
                        disabled={loggingOut || isCallActive}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Sign out"
                    >
                        <LogoutIcon color={COLORS.errorText} size={18} />
                        <Text style={styles.logoutButtonText}>
                            {loggingOut ? 'Signing out...' : 'Sign out'}
                        </Text>
                    </TouchableOpacity>

                    <ReceiverFullscreenVideoModal
                        visible={isCallActive && isFullscreen}
                        onRequestClose={handleToggleFullscreen}
                        {...videoStageProps}
                    />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default ReceiverCallScreen;
