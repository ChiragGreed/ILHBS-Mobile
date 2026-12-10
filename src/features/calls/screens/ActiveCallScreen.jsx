import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, styles } from './styles/ActiveCallScreen';
import { PhoneCallIcon, PhoneOffIcon } from './styles/ActiveCallScreen';

const ActiveCallScreen = ({ bagTag: bagTagProp, bagDetails, callerName: callerNameProp, initialSeconds = 51, connectionLabel = 'Live connection', onCancelCall }) => {
    const router = useRouter();
    const params = useLocalSearchParams();

    const resolvedBagTag =
        bagTagProp ||
        bagDetails?.scannedBagTag ||
        bagDetails?.tagNumber ||
        (typeof params?.bagTag === 'string' && params.bagTag.trim() ? params.bagTag.trim() : '') ||
        '—';

    const resolvedCaller = callerNameProp || (typeof params?.callerName === 'string' && params.callerName.trim() ? params.callerName.trim() : '') || 'AC';

    const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
    const [callState, setCallState] = useState('ringing'); // 'ringing' | 'cancelled' | 'timeout'

    // Animations for pulsing ring & sequential waiting dots
    const ringPulse = useRef(new Animated.Value(0)).current;
    const dot1Anim = useRef(new Animated.Value(0)).current;
    const dot2Anim = useRef(new Animated.Value(0)).current;
    const dot3Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        setRemainingSeconds(initialSeconds);
        setCallState('ringing');
    }, [initialSeconds]);

    // Countdown timer while ringing
    useEffect(() => {
        if (callState !== 'ringing') return undefined;

        const timer = setInterval(() => {
            setRemainingSeconds((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setCallState('timeout');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [callState]);

    // Pulsing ring & waiting dots loop while ringing
    useEffect(() => {
        if (callState !== 'ringing') {
            ringPulse.setValue(0);
            dot1Anim.setValue(0);
            dot2Anim.setValue(0);
            dot3Anim.setValue(0);
            return undefined;
        }

        const pulseLoop = Animated.loop(
            Animated.timing(ringPulse, {
                toValue: 1,
                duration: 2200,
                easing: Easing.bezier(0.24, 0, 0.38, 1),
                useNativeDriver: true,
            })
        );

        const makeDotLoop = (animValue, delay) =>
            Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(animValue, {
                        toValue: 1,
                        duration: 550,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(animValue, {
                        toValue: 0,
                        duration: 550,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.delay(300),
                ])
            );

        const d1 = makeDotLoop(dot1Anim, 0);
        const d2 = makeDotLoop(dot2Anim, 200);
        const d3 = makeDotLoop(dot3Anim, 400);

        pulseLoop.start();
        d1.start();
        d2.start();
        d3.start();

        return () => {
            pulseLoop.stop();
            d1.stop();
            d2.stop();
            d3.stop();
        };
    }, [callState, ringPulse, dot1Anim, dot2Anim, dot3Anim]);

    const handleCancelPress = () => {
        if (callState !== 'ringing') return;

        setCallState('cancelled');

        if (typeof onCancelCall === 'function') {
            onCancelCall();
            return;
        }

        if (router.canGoBack()) {
            router.back();
        }
    };

    const isRinging = callState === 'ringing';
    const isCancelled = callState === 'cancelled';

    const pulseScale = ringPulse.interpolate({
        inputRange: [0, 0.7, 1],
        outputRange: [0.95, 1.32, 1.32],
    });
    const pulseOpacity = ringPulse.interpolate({
        inputRange: [0, 0.7, 1],
        outputRange: [0.5, 0, 0],
    });

    const getDotStyle = (animValue) => ({
        opacity: animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.35, 1],
        }),
        transform: [
            {
                scale: animValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1.15],
                }),
            },
        ],
    });

    const stageTitle = isRinging ? 'Calling receiver' : isCancelled ? 'Call cancelled' : 'No answer';

    const stageSubtitle = isRinging ? 'Waiting for the receiver to answer' : isCancelled ? 'You cancelled this VR call request' : 'The receiver did not answer in time';

    const countdownLabel = isRinging ? `${remainingSeconds}s remaining` : isCancelled ? 'Call cancelled' : '0s remaining';

    const statusBadgeText = isRinging ? 'Ringing' : isCancelled ? 'Cancelled' : 'Timed out';

    const footerNotice = isRinging ? 'Request saved. Calling the Inline receiver.' : isCancelled ? 'VR call request cancelled by caller.' : 'VR call request timed out without an answer.';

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
                            {isRinging ? 'Outcall active' : isCancelled ? 'Outcall ended' : 'Outcall expired'}
                        </Text>
                    </View>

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
                                    !isRinging && styles.statusBadgeEnded,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.statusBadgeText,
                                        !isRinging && styles.statusBadgeTextEnded,
                                    ]}
                                >
                                    {statusBadgeText}
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.cancelButton,
                                !isRinging && styles.cancelButtonDisabled,
                            ]}
                            onPress={handleCancelPress}
                            disabled={!isRinging}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel="Cancel call"
                        >
                            <PhoneOffIcon color={COLORS.errorText} size={17} />
                            <Text style={styles.cancelButtonText}>Cancel call</Text>
                        </TouchableOpacity>
                    </View>

                    {/* ── Bottom Request Saved Notice ── */}
                    <Text style={styles.footerNotice}>{footerNotice}</Text>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default ActiveCallScreen;
