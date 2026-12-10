import { Platform, StatusBar, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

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

export const PhoneOffIcon = ({ color = COLORS.errorText, size = 17 }) => (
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
    stageGlow: '#183252',
    stageBorder: '#1E293B',

    errorText: '#B91C1C',
    errorBg: 'rgba(254, 226, 226, 0.90)',
    errorBorder: '#FECACA',

    white: '#FFFFFF',
};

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

export const styles = StyleSheet.create({
    /* Layout */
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
        paddingBottom: Platform.OS === 'ios' ? 40 : 48,
        gap: 16,
    },

    /* Sticky Top Header Bar (aligned with BaggageScan) */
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
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    liveConnectionDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: COLORS.liveDot,
    },
    liveConnectionText: {
        fontSize: 11.5,
        fontWeight: '600',
        color: COLORS.liveText,
    },

    /* Context Bar */
    contextBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
    },
    contextLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    contextAppLabel: {
        fontSize: 11.5,
        fontWeight: '700',
        color: COLORS.brandPrimary,
        letterSpacing: 0.8,
    },
    contextSeparator: {
        fontSize: 12,
        color: COLORS.textPlaceholder,
    },
    contextCallerLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
    },
    contextStateLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
    },

    /* Dark Call Waiting Stage Card */
    stageCard: {
        minHeight: 360,
        backgroundColor: COLORS.stageMid,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.stageBorder,
        paddingHorizontal: 24,
        paddingVertical: 40,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        ...cardShadow,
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
        gap: 6,
    },
    stageTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.white,
        letterSpacing: -0.3,
        textAlign: 'center',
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
        paddingTop: 4,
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

    /* Bottom Caller Status & Cancel Action Card */
    card: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        ...cardShadow,
    },
    detailsActionCard: {
        gap: 14,
    },
    callSummaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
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
    callSummaryBagTag: {
        fontSize: 13.5,
        fontWeight: '500',
        color: COLORS.textMuted,
        fontVariant: ['tabular-nums'],
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: COLORS.verifiedBg,
        borderWidth: 1,
        borderColor: COLORS.brandPrimaryTint,
    },
    statusBadgeEnded: {
        backgroundColor: COLORS.errorBg,
        borderColor: COLORS.errorBorder,
    },
    statusBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.verifiedText,
    },
    statusBadgeTextEnded: {
        color: COLORS.errorText,
    },
    cancelButton: {
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.inputBg,
        borderWidth: 1,
        borderColor: COLORS.errorBorder,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    cancelButtonDisabled: {
        opacity: 0.55,
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.errorText,
    },

    /* Footer Notice */
    footerNotice: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
        paddingBottom: 4,
    },
    permissionErrorContainer: {
        backgroundColor: COLORS.errorBg,
        borderWidth: 1,
        borderColor: COLORS.errorBorder,
        borderRadius: 12,
        padding: 14,
        gap: 6,
    },

    permissionErrorTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.errorText,
    },

    permissionErrorText: {
        fontSize: 13,
        lineHeight: 19,
        color: COLORS.errorText,
    },
});