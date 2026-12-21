import React, { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import useAuth from '../../auth/hooks/useAuth';

const ReceiverHomeScreen = () => {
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
            <SafeAreaView
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <ActivityIndicator size="large" />
                <Text>Loading receiver workspace...</Text>
            </SafeAreaView>
        );
    }

    if (!identity) return null;

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: '#F5F7FA',
                padding: 24,
            }}
        >
            <StatusBar barStyle="dark-content" />

            <Text style={{ fontSize: 24, fontWeight: '700' }}>
                Inline Receiver
            </Text>

            <View
                style={{
                    backgroundColor: '#FFFFFF',
                    padding: 20,
                    borderRadius: 16,
                    marginTop: 24,
                }}
            >
                <Text style={{ fontSize: 18, fontWeight: '600' }}>
                    Welcome, {identity.displayName}
                </Text>

                <Text style={{ marginTop: 12 }}>
                    Role: {identity.role}
                </Text>

                <Text style={{ marginTop: 8 }}>
                    Receiver ID: {identity.assignedReceiverId}
                </Text>

                <Text style={{ marginTop: 8 }}>
                    Authentication successful.
                </Text>
            </View>

            <TouchableOpacity
                onPress={handleLogout}
                disabled={loggingOut}
                style={{
                    backgroundColor: '#244F78',
                    padding: 16,
                    borderRadius: 12,
                    marginTop: 24,
                    alignItems: 'center',
                }}
            >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>
                    {loggingOut ? 'Signing out...' : 'Sign Out'}
                </Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

export default ReceiverHomeScreen;