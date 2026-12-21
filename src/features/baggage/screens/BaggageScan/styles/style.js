import { StyleSheet, Platform, StatusBar } from 'react-native';
import Svg, { Path, Circle, Line, Rect, Polyline } from 'react-native-svg';

// ─── Design tokens (aligned with AirlineLoginScreen & ReceiverLoginScreen) ───
export const COLORS = {
  sky: '#6689A4',

  brandPrimary: '#3B66A3',
  brandPrimaryDark: '#2B4C7E',
  brandPrimarySoft: '#EFF6FF',
  brandPrimaryTint: '#DBEAFE',
  brandPrimaryGlow: 'rgba(59, 102, 163, 0.45)',

  skyAccent: '#38BDF8',
  verifiedBg: '#E0F2FE',
  verifiedText: '#0369A1',

  textDark: '#0F172A',
  textLabel: '#334155',
  textMuted: '#64748B',
  textPlaceholder: '#94A3B8',
  textLink: '#1D4ED8',

  inputBg: '#F8FAFC',
  inputBorder: '#E2E8F0',
  pageBg: '#F1F5F9',
  surfaceSoft: '#F1F5F9',

  cardBg: '#FFFFFF',
  headerBg: '#FFFFFF',
  cardBorder: '#E2E8F0',
  cardShadow: 'rgba(15, 30, 54, 0.08)',

  errorText: '#B91C1C',
  errorBg: 'rgba(254, 226, 226, 0.90)',
  errorBorder: '#FECACA',

  white: '#FFFFFF',
};

// ─── Inline SVG Icons & Illustration ──────────────────────────────────────────

export const ShieldCheckIcon = ({ color = COLORS.brandPrimary, size = 16 }) => (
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
    <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <Path d="M9 12l2 2 4-4" />
  </Svg>
);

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

export const BarcodeScannerIcon = ({ color = COLORS.textPlaceholder, size = 20 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <Path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <Path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <Path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <Line x1="7" y1="7" x2="7" y2="17" />
    <Line x1="11" y1="7" x2="11" y2="17" />
    <Line x1="14" y1="7" x2="14" y2="17" />
    <Line x1="17" y1="7" x2="17" y2="17" />
  </Svg>
);

export const WarningIcon = ({ color = COLORS.errorText, size = 18 }) => (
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
    <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <Line x1="12" y1="9" x2="12" y2="13" />
    <Line x1="12" y1="17" x2="12.01" y2="17" />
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

export const BriefcaseIcon = ({ color = COLORS.brandPrimary, size = 18 }) => (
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
    <Path d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M7 7h10" />
  </Svg>
);

export const ArrowRightIcon = ({ color = COLORS.white, size = 18 }) => (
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
    <Line x1="5" y1="12" x2="19" y2="12" />
    <Polyline points="13 6 19 12 13 18" />
  </Svg>
);

export const ArrowLeftIcon = ({ color = COLORS.textLabel, size = 16 }) => (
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
    <Line x1="19" y1="12" x2="5" y2="12" />
    <Polyline points="11 6 5 12 11 18" />
  </Svg>
);

export const PhoneCallIcon = ({ color = COLORS.white, size = 17 }) => (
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
    <Path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </Svg>
);

export const UploadIcon = ({ color = COLORS.textLabel, size = 15 }) => (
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
    <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <Polyline points="17 8 12 3 7 8" />
    <Line x1="12" y1="3" x2="12" y2="15" />
  </Svg>
);

export const CheckIcon = ({ color = COLORS.white, size = 13 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Polyline points="20 6 9 17 4 12" />
  </Svg>
);

export const CloseIcon = ({ color = COLORS.textMuted, size = 14 }) => (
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
    <Line x1="18" y1="6" x2="6" y2="18" />
    <Line x1="6" y1="6" x2="18" y2="18" />
  </Svg>
);

export const BaggageScreeningIllustration = () => (
  <Svg width="100%" height={166} viewBox="0 0 360 170" fill="none">
    <Rect x={0} y={0} width={360} height={170} rx={12} fill="#F1F5F9" />

    {/* Floor guide lines */}
    <Path d="M0 148H360" stroke="#CBD5E1" strokeWidth={2} />
    <Path d="M20 162H340" stroke="#E2E8F0" strokeDasharray="6 6" strokeWidth={1.5} />

    {/* Security Arch Gate */}
    <Rect x={36} y={32} width={10} height={116} rx={2} fill="#6689A4" />
    <Rect x={76} y={32} width={10} height={116} rx={2} fill="#6689A4" />
    <Rect x={36} y={24} width={50} height={12} rx={3} fill="#334155" />
    <Rect x={52} y={28} width={18} height={4} rx={2} fill="#38BDF8" />
    <Circle cx={43} cy={42} r={2.5} fill="#38BDF8" />
    <Circle cx={79} cy={42} r={2.5} fill="#3B66A3" />

    {/* Security Officer Beside Arch */}
    <Circle cx={104} cy={62} r={7} fill="#3B66A3" />
    <Path
      d="M96 74C96 70.6863 98.6863 68 102 68H106C109.314 68 112 70.6863 112 74V116H96V74Z"
      fill="#2B4C7E"
    />
    <Rect x={99} y={116} width={4} height={32} rx={1.5} fill="#0F172A" />
    <Rect x={105} y={116} width={4} height={32} rx={1.5} fill="#0F172A" />
    <Rect x={94} y={80} width={4} height={22} rx={2} fill="#1E3A8A" />
    <Rect x={110} y={80} width={5} height={16} rx={2} fill="#93C5FD" />

    {/* Baggage Scanner Machine */}
    <Rect x={144} y={60} width={108} height={66} rx={8} fill="#3B66A3" />
    <Rect x={150} y={66} width={96} height={54} rx={4} fill="#2B4C7E" />

    {/* Scanner Tunnel Opening */}
    <Rect x={160} y={74} width={76} height={46} rx={3} fill="#0F172A" />

    {/* Scanner Viewfinder Screen */}
    <Rect x={178} y={44} width={40} height={16} rx={3} fill="#1E293B" />
    <Rect x={182} y={47} width={32} height={10} rx={1.5} opacity={0.9} fill="#38BDF8" />
    <Line x1={184} y1={52} x2={212} y2={52} stroke="#FFFFFF" strokeWidth={1} />

    {/* Conveyor Belt and Rollers */}
    <Rect x={122} y={122} width={154} height={8} rx={2} fill="#334155" />
    <Rect x={126} y={130} width={6} height={18} fill="#6689A4" />
    <Rect x={164} y={130} width={6} height={18} fill="#6689A4" />
    <Rect x={234} y={130} width={6} height={18} fill="#6689A4" />
    <Rect x={268} y={130} width={6} height={18} fill="#6689A4" />

    {/* Roller Dots */}
    <Circle cx={132} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={150} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={170} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={190} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={210} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={230} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={250} cy={126} r={2} fill="#E2E8F0" />
    <Circle cx={268} cy={126} r={2} fill="#E2E8F0" />

    {/* Bag 1: Entering */}
    <Rect x={128} y={106} width={22} height={16} rx={3} fill="#38BDF8" />
    <Path d="M135 106V103H143V106" stroke="#0369A1" strokeLinecap="round" strokeWidth={1.5} />

    {/* Bag 2: Inside X-Ray */}
    <Rect x={186} y={96} width={24} height={22} rx={3} opacity={0.65} fill="#38BDF8" />
    <Rect x={190} y={102} width={16} height={10} rx={1.5} opacity={0.85} fill="#DBEAFE" />

    {/* Bag 3: Exiting */}
    <Rect x={246} y={104} width={26} height={18} rx={3} fill="#64748B" />
    <Rect x={250} y={110} width={8} height={4} rx={1} fill="#FFFFFF" />
    <Path d="M254 104V101H264V104" stroke="#0F172A" strokeLinecap="round" strokeWidth={1.5} />

    {/* Passenger with Trolley Luggage */}
    <Circle cx={308} cy={58} r={6.5} fill="#334155" />
    <Path d="M301 70C301 67 303 65 306 65H310C313 65 315 67 315 70V108H301V70Z" fill="#6689A4" />
    <Rect x={303} y={108} width={4} height={40} rx={1.5} fill="#0F172A" />
    <Rect x={309} y={108} width={4} height={40} rx={1.5} fill="#0F172A" />

    {/* Passenger's Rolling Suitcase */}
    <Line x1={300} y1={84} x2={288} y2={108} stroke="#0F172A" strokeWidth={1.5} />
    <Rect x={278} y={108} width={16} height={34} rx={3} fill="#3B66A3" />
    <Line x1={281} y1={116} x2={291} y2={116} stroke="#DBEAFE" strokeWidth={1.5} />
    <Line x1={281} y1={124} x2={291} y2={124} stroke="#DBEAFE" strokeWidth={1.5} />
    <Circle cx={281} cy={144} r={2} fill="#0F172A" />
    <Circle cx={291} cy={144} r={2} fill="#0F172A" />

    {/* Digital Scan Overlay Sparkles */}
    <Circle cx={172} cy={80} r={1.5} fill="#38BDF8" />
    <Circle cx={226} cy={84} r={2} fill="#38BDF8" />
  </Svg>
);

// ─── Styles ───────────────────────────────────────────────────────────────────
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
  flex: {
    flex: 1,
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
  topBarPortalLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.brandPrimary,
    textAlign: 'right',
    maxWidth: 135,
    lineHeight: 15,
  },

  /* Status Badge Row */
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLabel,
  },

  /* Frosted Cards */
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    ...cardShadow,
  },

  /* Operator Account Card */
  operatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  operatorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  operatorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.brandPrimaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  operatorAvatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.brandPrimaryDark,
  },
  operatorName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    lineHeight: 21,
  },
  operatorRole: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.verifiedBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.verifiedText,
  },

  /* Section Header Card */
  sectionHeaderCard: {
    gap: 4,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.brandPrimary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textDark,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  pageSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: COLORS.textMuted,
    lineHeight: 20,
    marginTop: 2,
  },

  /* 3-Step Stepper */
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: COLORS.brandPrimary,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.brandPrimaryGlow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.7,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  stepCircleInactive: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
  },
  stepNumberActive: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
  stepNumberInactive: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  stepLabelActive: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.brandPrimary,
    marginTop: 6,
    textAlign: 'center',
  },
  stepLabelInactive: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
  stepConnector: {
    flex: 0.7,
    height: 2,
    backgroundColor: COLORS.inputBorder,
    marginTop: 15,
    marginHorizontal: 4,
  },
  stepConnectorActive: {
    backgroundColor: COLORS.brandPrimary,
  },
  stepCircleCurrent: {
    borderWidth: 3,
    borderColor: COLORS.brandPrimaryTint,
  },
  stepLabelCompleted: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textLabel,
    marginTop: 6,
    textAlign: 'center',
  },

  /* Hero Illustration Card */
  illustrationCard: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationFrame: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  liveFeedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  liveFeedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.brandPrimary,
  },
  liveFeedText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
    letterSpacing: 0.2,
  },

  /* Bag Tag Search Card */
  searchCard: {
    gap: 14,
  },
  searchTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    lineHeight: 22,
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  inputWrapperError: {
    borderColor: COLORS.errorText,
  },
  bagTagInput: {
    flex: 1,
    height: 48,
    fontSize: 14,
    color: COLORS.textDark,
  },
  searchButton: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: COLORS.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.brandPrimaryGlow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  searchButtonDisabled: {
    opacity: 0.65,
  },
  searchButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  validationErrorText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.errorText,
    marginTop: -4,
  },

  /* Status Warning Banner */
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.errorBg,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: 10,
    padding: 12,
  },
  warningBannerIcon: {
    marginTop: 1,
  },
  warningBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.errorText,
    lineHeight: 18,
  },

  /* Sign Out Button */
  signOutButton: {
    height: 46,
    borderRadius: 10,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.errorText,
  },
  standaloneSignOutButton: {
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...cardShadow,
  },

  /* Bag Details Card */
  workflowCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
    ...cardShadow,
  },
  workflowIntro: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    gap: 4,
  },
  detailsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    overflow: 'hidden',
  },
  detailsCardHeader: {
    paddingHorizontal: 16,
    paddingVertical: 15,
    backgroundColor: COLORS.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailsCardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailsCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  statusTagBadge: {
    backgroundColor: COLORS.brandPrimarySoft,
    borderWidth: 1,
    borderColor: COLORS.brandPrimaryTint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.brandPrimary,
  },
  detailsGridRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  detailsGridRowLast: {
    borderBottomWidth: 0,
  },
  detailsGridCell: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  detailsGridCellDivider: {
    borderRightWidth: 1,
    borderRightColor: COLORS.cardBorder,
  },
  detailsFieldLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  detailsFieldValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 4,
  },
  detailsFieldValueMono: {
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
    letterSpacing: 0.4,
  },
  detailsCardFooter: {
    padding: 16,
    backgroundColor: COLORS.inputBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBorder,
    gap: 10,
  },
  primaryActionButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.brandPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.brandPrimaryGlow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  primaryActionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  secondaryActionButton: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryActionButtonText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textLabel,
  },

  /* VR Call Initiation Card */
  vrFormCard: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceSoft,
  },
  vrCardHeader: {
    gap: 4,
  },
  vrCardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textDark,
    lineHeight: 22,
  },
  vrCardSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  vrFieldGroup: {
    gap: 6,
  },
  vrFieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textLabel,
    letterSpacing: 0.1,
  },
  vrTextInput: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    fontSize: 14,
    color: COLORS.textDark,
  },
  vrFileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 10,
    padding: 8,
    gap: 10,
  },
  vrFilePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  vrFilePickerText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textLabel,
  },
  vrFileNameText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  vrFileNameSelected: {
    color: COLORS.textDark,
  },
  vrFileClearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSoft,
  },
  vrConsentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 2,
  },
  vrCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.textPlaceholder,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  vrCheckboxChecked: {
    backgroundColor: COLORS.brandPrimary,
    borderColor: COLORS.brandPrimary,
  },
  vrConsentText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.textLabel,
    lineHeight: 19,
  },
  vrNoteBox: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    padding: 12,
  },
  vrNoteText: {
    fontSize: 12.5,
    fontWeight: '400',
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  vrNoteHighlight: {
    fontWeight: '700',
    color: COLORS.textDark,
  },
  vrActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 4,
  },
  vrBackButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vrBackButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLabel,
  },
  vrInitiateButton: {
    flex: 1,
  },
});
