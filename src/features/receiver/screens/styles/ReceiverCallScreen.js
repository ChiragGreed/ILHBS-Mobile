import { Platform, StatusBar, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

// ─── Design Tokens (aligned with BaggageScan & ActiveCallScreen) ─────────────
export const COLORS = {
    brandPrimary: '#3B66A3',
    brandPrimaryDark: '#2B4C7E',
    brandPrimarySoft: '#EFF6FF',
    brandPrimaryTint: '#DBEAFE',
    brandPrimaryGlow: 'rgba(59, 102, 163, 0.45)',

    skyAccent: '#38BDF8',
    callAmber: '#FBBF24',
    verifiedBg: '#E0F2FE',
    verifiedText: '#0369A1',

    liveBg: '#ECFDF5',
    liveBorder: '#A7F3D0',
    liveText: '#047857',
    liveDot: '#10B981',

    warningBg: '#FFF7ED',
    warningBorder: '#FED7AA',
    warningText: '#B45309',
    warningPillText: '#9A3412',
    warningDot: '#D97706',

    acceptEmerald: '#047857',

    textDark: '#0F172A',
    textLabel: '#334155',
    textMuted: '#64748B',
    textPlaceholder: '#94A3B8',

    inputBg: '#F8FAFC',
    inputBorder: '#E2E8F0',
    pageBg: '#F1F5F9',
    surfaceSoft: '#F1F5F9',

    cardBg: '#FFFFFF',
    headerBg: '#FFFFFF',
    cardBorder: '#E2E8F0',
    cardShadow: 'rgba(15, 30, 54, 0.08)',

    stageDeep: '#08121F',
    stageMid: '#0D1C30',
    stageBorder: '#1E293B',

    errorText: '#B91C1C',
    errorBg: 'rgba(254, 226, 226, 0.90)',
    errorBorder: '#FECACA',

    white: '#FFFFFF',
};

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────
export const CheckCircleIcon = ({ color = COLORS.verifiedText, size = 14 }) => (
    <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <Circle cx="12" cy="12" r="10" />
        <Path d="M9 12l2 2 4-4" />
    </Svg>
);

export const VideoCameraIcon = ({ color = COLORS.white, size = 32 }) => (
    <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <Path d="M23 7l-7 5 7 5V7z" />
        <Rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </Svg>
);

export const LogoutIcon = ({ color = COLORS.errorText, size = 18 }) => (
    <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <Polyline points="16 17 21 12 16 7" />
        <Line x1="21" y1="12" x2="9" y2="12" />
    </Svg>
);

export const PhoneCallIcon = ({ color = COLORS.callAmber, size = 30 }) => (
    <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <Path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </Svg>
);

export const PhoneOffIcon = ({ color = COLORS.textLabel, size = 17 }) => (
    <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <Path d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
    </Svg>
);

// ─── Shared Shadows ───────────────────────────────────────────────────────────
const cardShadow = Platform.select({
    ios: {
        shadowColor: COLORS.cardShadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 16,
    },
    android: {
        elevation: 3,
    },
});

// ─── Styles ───────────────────────────────────────────────────────────────────
export const styles = StyleSheet.create({
    /* Loading State */
    loadingSafeArea: {
        flex: 1,
        backgroundColor: COLORS.pageBg,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingHorizontal: 24,
    },
    loadingText: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.textMuted,
    },

    /* Main Layout */
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.headerBg,
    },
    contentLayer: {
        flex: 1,
        backgroundColor: COLORS.pageBg,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 32 : 36,
        gap: 16,
    },

    /* Sticky Top Header Bar */
    topBar: {
        backgroundColor: COLORS.headerBg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.inputBorder,
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 12,
        paddingBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        ...Platform.select({
            ios: {
                shadowColor: COLORS.cardShadow,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.6,
                shadowRadius: 6,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    brandLogo: {
        width: 148,
        height: 40,
    },
    liveConnectionPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.liveBg,
        borderWidth: 1,
        borderColor: COLORS.liveBorder,
        borderRadius: 999,
        paddingHorizontal: 11,
        paddingVertical: 6,
    },
    liveConnectionDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.liveDot,
    },
    liveConnectionText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.liveText,
    },
    liveConnectionPillPending: {
        backgroundColor: COLORS.warningBg,
        borderColor: COLORS.warningBorder,
    },
    liveConnectionDotPending: {
        backgroundColor: COLORS.warningDot,
    },
    liveConnectionTextPending: {
        color: COLORS.warningPillText,
    },

    /* Context Bar */
    contextBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
        gap: 8,
    },
    contextLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        flexShrink: 1,
    },
    contextAppLabel: {
        fontSize: 11.5,
        fontWeight: '700',
        color: COLORS.brandPrimary,
        letterSpacing: 0.7,
        textTransform: 'uppercase',
    },
    contextSeparator: {
        fontSize: 12,
        color: COLORS.textPlaceholder,
    },
    contextReceiverLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
        flexShrink: 1,
    },
    contextStateLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
    },
    contextStateIncoming: {
        color: COLORS.warningText,
        fontWeight: '600',
    },
    errorBanner: {
        backgroundColor: COLORS.errorBg,
        borderWidth: 1,
        borderColor: COLORS.errorBorder,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    errorBannerText: {
        color: COLORS.errorText,
        fontSize: 13,
        fontWeight: '500',
        lineHeight: 18,
    },

    /* Base Card */
    card: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        ...cardShadow,
    },

    /* Receiver Profile Card */
    operatorCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    operatorLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    operatorAvatar: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: COLORS.brandPrimaryTint,
        alignItems: 'center',
        justifyContent: 'center',
    },
    operatorAvatarText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.brandPrimaryDark,
    },
    operatorTextGroup: {
        flex: 1,
        gap: 2,
    },
    operatorName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.textDark,
        lineHeight: 21,
    },
    operatorRole: {
        fontSize: 12.5,
        fontWeight: '500',
        color: COLORS.textMuted,
        lineHeight: 17,
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: COLORS.verifiedBg,
        borderWidth: 1,
        borderColor: COLORS.brandPrimaryTint,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    verifiedText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.verifiedText,
    },

    /* Dark Ready & Incoming Call Stage Card */
    stageCard: {
        flexGrow: 1,
        minHeight: 360,
        backgroundColor: COLORS.stageDeep,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.stageBorder,
        paddingHorizontal: 24,
        paddingVertical: 36,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        ...cardShadow,
    },
    cameraCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.stageMid,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.24)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    phoneBadgeWrapper: {
        width: 88,
        height: 88,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pulseRing: {
        position: 'absolute',
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 1.5,
        borderColor: 'rgba(251, 191, 36, 0.45)',
    },
    phoneCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.10)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.16)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stageTextGroup: {
        alignItems: 'center',
        gap: 8,
        maxWidth: 270,
    },
    stageTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: COLORS.white,
        textAlign: 'center',
        letterSpacing: -0.2,
    },
    stageSubtitle: {
        fontSize: 14,
        fontWeight: '400',
        color: '#CBD5E1',
        textAlign: 'center',
        lineHeight: 20,
    },
    countdownSection: {
        alignItems: 'center',
        gap: 14,
        paddingTop: 2,
    },
    countdownPill: {
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: 'rgba(148, 163, 184, 0.35)',
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
    },
    countdownText: {
        fontSize: 13.5,
        fontWeight: '500',
        color: COLORS.pageBg,
        fontVariant: ['tabular-nums'],
    },
    waitingDotsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    waitingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    waitingDotAccent: {
        backgroundColor: COLORS.callAmber,
    },
    waitingDotMuted: {
        backgroundColor: COLORS.textPlaceholder,
    },

    /* Incoming Call Actions Card */
    detailsActionCard: {
        gap: 14,
    },
    callSummaryRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
    },
    callSummaryLeft: {
        flex: 1,
        gap: 3,
    },
    callSummaryTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.textDark,
        lineHeight: 22,
    },
    callSummaryMeta: {
        fontSize: 13.5,
        fontWeight: '400',
        color: COLORS.textMuted,
        fontVariant: ['tabular-nums'],
        lineHeight: 19,
    },
    ringingBadge: {
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: COLORS.warningBg,
        borderWidth: 1,
        borderColor: COLORS.warningBorder,
    },
    ringingBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.warningText,
    },
    actionButtonsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    rejectButton: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        backgroundColor: COLORS.cardBg,
        borderWidth: 1,
        borderColor: COLORS.inputBorder,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    rejectButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textLabel,
    },
    acceptButton: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        backgroundColor: COLORS.acceptEmerald,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        ...cardShadow,
    },
    acceptButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.white,
    },
    endCallButton: {
        height: 46,
        borderRadius: 12,
        backgroundColor: COLORS.errorBg,
        borderWidth: 1,
        borderColor: COLORS.errorBorder,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    endCallButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.errorText,
    },
    actionButtonDisabled: {
        opacity: 0.6,
    },

    /* Bottom Receiver Connection Card */
    connectionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    connectionLeft: {
        flex: 1,
        gap: 3,
    },
    connectionTitle: {
        fontSize: 15.5,
        fontWeight: '600',
        color: COLORS.textDark,
        lineHeight: 21,
    },
    connectionSubtitle: {
        fontSize: 13.5,
        fontWeight: '400',
        color: COLORS.textMuted,
        lineHeight: 19,
    },
    activeBadge: {
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: COLORS.liveBg,
        borderWidth: 1,
        borderColor: COLORS.liveBorder,
    },
    activeBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.liveText,
    },
    activeBadgePending: {
        backgroundColor: COLORS.warningBg,
        borderColor: COLORS.warningBorder,
    },
    activeBadgeTextPending: {
        color: COLORS.warningPillText,
    },

    /* Footer Note & Sign Out */
    footerNotice: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
    },
    logoutButton: {
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.cardBg,
        borderWidth: 1,
        borderColor: COLORS.inputBorder,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        ...cardShadow,
    },
    logoutButtonDisabled: {
        opacity: 0.6,
    },
    logoutButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.errorText,
    },
});
