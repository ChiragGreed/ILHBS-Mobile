import { ActivityIndicator, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, CheckCircleIcon, LogoutIcon, VideoCameraIcon, styles } from './styles/ReceiverCallScreen';
import useReceiverCall from '../hooks/useReceiverCall';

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

const ReceiverCallScreen = () => {
    const { identity, loading, loggingOut, connectionStatus, connectionError, receiverStatus, waitingCalls, currentCall, handleLogout } = useReceiverCall();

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
    const receiverSubLabel = identity.assignedReceiverId ? `${receiverRoleLabel} · ${identity.assignedReceiverId}` : receiverRoleLabel;
    const contextReceiverLabel = identity.assignedReceiverId || 'Inline';

    const [isAcceptingCall, setIsAcceptingCall] = useState(false);
    const [isRejectingCall, setIsRejectingCall] = useState(false);
    const [isEndingCall, setIsEndingCall] = useState(false);

    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);

    const [mediaStatus, setMediaStatus] = useState('idle');
    const [mediaError, setMediaError] = useState('');

    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    const webRTCSessionRef = useRef(null);
    const localStreamRef = useRef(null);

    const mediaStartedCallIdRef = useRef(null);
    const acceptInProgressRef = useRef(false);


    const cleanupReceiverMedia = useCallback(() => {
        console.log('[Receiver] Cleaning up media session');

        webRTCSessionRef.current?.close();
        webRTCSessionRef.current = null;

        stopMediaStream(localStreamRef.current);
        localStreamRef.current = null;

        mediaStartedCallIdRef.current = null;

        setLocalStream(null);
        setRemoteStream(null);

        setMediaStatus('idle');
        setMediaError('');

        setIsMicMuted(false);
        setIsCameraOff(false);
    }, []);

    const isOnline = connectionStatus === 'online';

    const connectionLabel = connectionStatus === 'online' ? 'Receiver online'
        : connectionStatus === 'registering' ? 'Registering...'
            : connectionStatus === 'reconnecting'
                ? 'Reconnecting...' : connectionStatus === 'error'
                    ? 'Connection issue' : 'Connecting...';

    const isIncomingCall = currentCall?.state === 'RINGING';

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} translucent />

            {/* ── Top Header Bar ── */}
            <View
                style={[
                    styles.liveConnectionPill,
                    !isOnline && {
                        backgroundColor: '#FFF7ED',
                        borderColor: '#FED7AA',
                    },
                ]}
            >
                <View
                    style={[
                        styles.liveConnectionDot,
                        !isOnline && { backgroundColor: '#D97706' },
                    ]}
                />

                <Text
                    style={[
                        styles.liveConnectionText,
                        !isOnline && { color: '#9A3412' },
                    ]}
                    numberOfLines={1}
                >
                    {connectionLabel}
                </Text>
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
                        <Text style={styles.contextStateLabel}>
                            {isIncomingCall ? 'Incoming call' : isOnline ? 'Online' : connectionLabel}
                        </Text>
                    </View>

                    {connectionError ? (
                        <Text
                            style={{
                                color: COLORS.errorText,
                                fontSize: 13,
                                lineHeight: 19,
                                paddingHorizontal: 4,
                            }}
                        >
                            {connectionError}
                        </Text>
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

                    {/* ── Dark Ready Stage Card ── */}
                    <View style={styles.stageCard} accessibilityLabel="Receiver ready status">
                        <View style={styles.cameraCircle}>
                            <VideoCameraIcon color={COLORS.white} size={32} />
                        </View>

                        <View style={styles.stageTextGroup}>
                            <Text style={styles.stageTitle}>
                                {isIncomingCall ? 'Incoming call' : currentCall ? 'Call detected' : 'Ready for a call'}
                            </Text>

                            <Text style={styles.stageSubtitle}>
                                {isIncomingCall
                                    ? `Call from ${currentCall.callerDisplayName || 'Airline staff'}\nBag tag: ${currentCall.callReference || '—'}`
                                    : currentCall ? `Call status: ${currentCall.state}`
                                        : waitingCalls.length > 0
                                            ? `${waitingCalls.length} caller(s) currently waiting.` : 'Your receiver is online and listening for incoming calls.'}
                            </Text>
                        </View>
                    </View>

                    {/* ── Bottom Receiver Connection Card ── */}
                    <View style={[styles.card, styles.connectionCard]} accessibilityLabel="Receiver connection status">
                        <View style={styles.connectionLeft}>
                            <Text style={styles.connectionTitle}>InLine Security Video Calls</Text>
                            <Text style={styles.connectionSubtitle}>
                                Receiver has an active connection.
                            </Text>
                        </View>

                        <View style={styles.activeBadge}>
                            <Text style={styles.connectionSubtitle}>
                                {isOnline ? `Registered${receiverStatus?.locationName
                                    ? ` at ${receiverStatus.locationName}` : ''}. Listening for calls.`
                                    : connectionError || 'Connecting to the Calling App service...'}
                            </Text>
                        </View>
                    </View>

                    {/* ── Footer Notice ── */}
                    <Text style={styles.footerNotice}>VR App · Secure one-to-one assistance</Text>

                    {/* ── Sign Out Button ── */}
                    <TouchableOpacity
                        style={[styles.logoutButton, loggingOut && styles.logoutButtonDisabled]}
                        onPress={handleLogout}
                        disabled={loggingOut}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Sign out"
                    >
                        <LogoutIcon color={COLORS.errorText} size={18} />
                        <Text style={styles.logoutButtonText}>
                            {loggingOut ? 'Signing out...' : 'Sign out'}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default ReceiverCallScreen;
