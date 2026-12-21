import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import useAuth from '../../auth/hooks/useAuth';
import { COLORS, CheckCircleIcon, LogoutIcon, VideoCameraIcon, styles } from './styles/ReceiverCallScreen';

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

const ReceiverCallScreen = ({ connectionLabel = 'Live connection' }) => {
    const router = useRouter();
    const { getCurrentIdentityHandler, logoutHandler } = useAuth();

    const [identity, setIdentity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        let mounted = true;

        const loadReceiver = async () => {
            try {
                const user = await getCurrentIdentityHandler();

                if (!mounted) return;

                if (user?.role !== 'RECEIVER') {
                    router.replace(user?.role === 'CALLER' ? '/baggage-scan' : '/receiver-login');
                    return;
                }

                setIdentity(user);
            } catch (error) {
                if (mounted) {
                    Alert.alert('Session error', error?.message || 'Unable to verify receiver session.');
                    router.replace('/receiver-login');
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };

        loadReceiver();

        return () => {
            mounted = false;
        };
    }, [getCurrentIdentityHandler, router]);

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
            await logoutHandler();
            router.replace('/receiver-login');
        } catch (error) {
            Alert.alert('Logout failed', error?.message || 'Unable to sign out.');
        } finally {
            setLoggingOut(false);
        }
    };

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
                            <Text style={styles.contextReceiverLabel} numberOfLines={1}>
                                Receiver: {contextReceiverLabel}
                            </Text>
                        </View>
                        <Text style={styles.contextStateLabel}>Standby</Text>
                    </View>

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
                            <Text style={styles.stageTitle}>Ready for a call</Text>
                            <Text style={styles.stageSubtitle}>
                                Your camera preview appears when you request or accept a call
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
                            <Text style={styles.activeBadgeText}>Active</Text>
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
