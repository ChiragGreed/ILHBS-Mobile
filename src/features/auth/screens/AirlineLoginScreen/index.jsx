import React, { useEffect, useState } from 'react';
import { View, SafeAreaView, StatusBar, KeyboardAvoidingView, Platform, ScrollView, Image, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { styles } from './style/style';
import OtpVerificationScreen from '../../components/OtpVerificationScreen';
import LoginForm from '../../components/LoginForm';
import useAuth from '../../hooks/useAuth';

const AirlinePanelLoginScreen = () => {
    const [challengeId, setChallengeId] = useState(null);
    const router = useRouter();
    const { getCurrentIdentityHandler } = useAuth();

    useEffect(() => {
        let isMounted = true;

        const redirectAuthenticatedUser = async () => {
            try {
                const identity = await getCurrentIdentityHandler();

                if (!isMounted || !identity) return;

                if (identity.role === 'CALLER') {
                    router.replace('/baggage-scan');
                } else if (identity.role === 'RECEIVER') {
                    router.replace('/Receiver_App');
                }

            } catch (error) { console.error('Unable to verify authentication:', error); }
        };

        redirectAuthenticatedUser();

        return () => { isMounted = false; };
    }, [router]);

    return (
        <SafeAreaView style={styles.safeArea}>
            <ImageBackground
                source={require('@/assets/images/login-background.png')}
                style={styles.backgroundImage}
                resizeMode="cover"
                imageStyle={styles.backgroundPhoto}
            >
                <View pointerEvents="none" style={styles.backgroundOverlay} />
                <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

                <KeyboardAvoidingView
                    style={[styles.flex, styles.contentLayer]}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* ── Header / Branding ── */}
                        <View style={styles.header}>
                            <View style={styles.logoFrame}>
                                <Image
                                    source={require('@/assets/images/dial-logo.png')}
                                    style={styles.brandLogo}
                                    resizeMode="contain"
                                    accessibilityLabel="Delhi Indira Gandhi International Airport"
                                />
                            </View>
                        </View>

                        <View style={styles.headerSpacer} />

                        {/* ── Login Card ── */}
                        <View style={styles.card}>
                            {challengeId ? (
                                <OtpVerificationScreen
                                    challengeId={challengeId}
                                    onBack={() => setChallengeId(null)}
                                />
                            ) : (
                                <LoginForm setChallengeId={setChallengeId} />
                            )}
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </ImageBackground>
        </SafeAreaView>
    );
};

export default AirlinePanelLoginScreen;
