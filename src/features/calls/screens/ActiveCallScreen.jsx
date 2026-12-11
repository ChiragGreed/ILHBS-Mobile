import 'react-native-get-random-values';
import { RTCView } from 'react-native-webrtc';
import { Animated, Image, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, styles } from './styles/ActiveCallScreen';
import { PhoneCallIcon, PhoneOffIcon } from './styles/ActiveCallScreen';
import useActiveCall, { getCallObject } from '../hooks/useActiveCall';
import useActiveCallAnimation from '../hooks/useActiveCallAnimation';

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

    const { isCancelling, cancellationError, remainingSeconds, mediaPermissionError, serverCallState, isRinging, isActiveCall, isEndedCall, canCancel, handleCancelPress, localStream, remoteStream, connectionStatus, webRTCError } = useActiveCall({ callData, rawCallData, onCancelCall, router });

    const { dot1Anim, dot2Anim, dot3Anim, pulseScale, pulseOpacity, getDotStyle } = useActiveCallAnimation(isRinging);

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
        : isActiveCall
            ? serverCallState
            : '0s remaining';
    const statusBadgeText = serverCallState;
    const footerNotice = cancellationError ||
        (isEndedCall
            ? `VR call status: ${serverCallState}`
            : 'Request saved. Calling the Inline receiver.');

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
                        <Text style={styles.contextStateLabel}>
                            {isEndedCall ? 'Outcall ended' : isActiveCall ? 'Outcall active' : 'Outcall status'}
                        </Text>
                    </View>

                    {/* ── Active call stream card ── */}

                    {isActiveCall && (
                        <View style={{ width: '100%', gap: 12, marginBottom: 20 }}>
                            {remoteStream ? (
                                <RTCView
                                    streamURL={remoteStream.toURL()}
                                    style={{
                                        width: '100%',
                                        height: 260,
                                        backgroundColor: '#111',
                                        borderRadius: 16,
                                    }}
                                    objectFit="cover"
                                />
                            ) : (
                                <View
                                    style={{
                                        height: 260,
                                        backgroundColor: '#111',
                                        borderRadius: 16,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Text style={{ color: '#fff' }}>
                                        {connectionStatus === 'failed'
                                            ? 'Connection failed'
                                            : 'Connecting to receiver...'}
                                    </Text>
                                </View>
                            )}

                            {localStream && (
                                <RTCView
                                    streamURL={localStream.toURL()}
                                    style={{
                                        width: 110,
                                        height: 145,
                                        backgroundColor: '#333',
                                        borderRadius: 12,
                                        alignSelf: 'flex-end',
                                    }}
                                    objectFit="cover"
                                    mirror
                                />
                            )}

                            {webRTCError ? (
                                <Text style={{ color: 'red' }}>{webRTCError}</Text>
                            ) : null}
                        </View>
                    )}

                    {/* ── Call Waiting Stage Card ── */}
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

                    {/* ── Bottom Caller Status & Cancel Action Card ── */}
                    <View style={[styles.card, styles.detailsActionCard]}>
                        <View style={styles.callSummaryRow}>
                            <View style={styles.callSummaryLeft}>
                                <Text style={styles.callSummaryTitle}>{stageTitle}</Text>
                                <Text style={styles.callSummaryBagTag} numberOfLines={1}>
                                    Bag tag: {resolvedBagTag}
                                </Text>
                            </View>

                            <View
                                style={[
                                    styles.statusBadge,
                                    isEndedCall && styles.statusBadgeEnded,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.statusBadgeText,
                                        isEndedCall && styles.statusBadgeTextEnded,
                                    ]}
                                >
                                    {statusBadgeText}
                                </Text>
                            </View>
                        </View>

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
                    </View>

                    {/* ── Bottom Request Saved Notice ── */}
                    {mediaPermissionError ? (
                        <View style={styles.permissionErrorContainer}>
                            <Text style={styles.permissionErrorTitle}>
                                Media permissions required
                            </Text>

                            <Text style={styles.permissionErrorText}>
                                {mediaPermissionError}
                            </Text>
                        </View>
                    ) : null}

                    {/* ── Bottom Request Saved Notice ── */}
                    <Text style={styles.footerNotice}>{footerNotice}</Text>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default ActiveCallScreen;
