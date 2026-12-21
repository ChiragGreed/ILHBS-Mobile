import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, StatusBar, KeyboardAvoidingView, Platform, ScrollView, Image, ImageBackground } from 'react-native';
import { styles } from './style/style';
import { useRouter } from 'expo-router';
import { EyeIcon, EyeOffIcon } from './style/style';
import useAuth from '../../hooks/useAuth';

const ReceiverLoginScreen = () => {
    const router = useRouter();
    const { getReceiverAuthStatusHandler, getCurrentIdentityHandler, receiverLoginHandler } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [receiverAuthEnabled, setReceiverAuthEnabled] = useState(false);

    const [loginError, setLoginError] = useState('');

    // Check authentication and backend availability on mount.
    useEffect(() => {
        let isMounted = true;

        const initialize = async () => {
            try {
                const [status, identity] = await Promise.all([
                    getReceiverAuthStatusHandler(),
                    getCurrentIdentityHandler(),
                ]);

                if (!isMounted) return;

                // An existing receiver session.
                if (identity?.role === 'RECEIVER') {
                    router.replace('/Receiver_App');
                    return;
                }

                // An existing caller session.
                if (identity?.role === 'CALLER') {
                    router.replace('/baggage-scan');
                    return;
                }

                const enabled = Boolean(status?.enabled && status?.staffEnabled);

                setReceiverAuthEnabled(enabled);

                if (!status?.enabled) {
                    setLoginError('Authentication service is unavailable.');
                } else if (!status?.staffEnabled) {
                    setLoginError('Inline receiver authentication is not configured.');
                }

            } catch (error) {
                if (isMounted) {
                    setLoginError(
                        error?.response?.data?.error?.message ||
                        error?.response?.data?.message ||
                        error?.message ||
                        'Unable to check receiver authentication.'
                    );
                }
            } finally {
                if (isMounted) {
                    setIsCheckingSession(false);
                }
            }
        };

        initialize();

        return () => {
            isMounted = false;
        };

    }, [getCurrentIdentityHandler, getReceiverAuthStatusHandler, router]);

    // Receiver login.
    const handleLogin = async () => {
        if (isLoggingIn || isCheckingSession || !receiverAuthEnabled) {
            return;
        }

        if (!username.trim() || !password) {
            setLoginError('Enter your username and password.');
            return;
        }

        setIsLoggingIn(true);
        setLoginError('');

        try {
            const identity = await receiverLoginHandler(username, password);

            console.log('Receiver authenticated:', {
                role: identity.role,
                userId: identity.userId,
                assignedReceiverId: identity.assignedReceiverId,
            });

            // Clear password from component state.
            setPassword('');
            setIsPasswordVisible(false);

            // Open receiver workspace.
            router.replace('/Receiver_App');

        } catch (error) {
            setLoginError(
                error?.response?.data?.error?.message ||
                error?.response?.data?.message ||
                error?.message ||
                'Unable to sign in. Please try again.'
            );
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleSwitchToAirlinePanel = () => {
        router.push('/airline-login');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ImageBackground
                source={require('@/assets/images/login-background.png')}
                style={styles.backgroundImage}
                resizeMode="cover"
                imageStyle={styles.backgroundPhoto}
            >
                <View
                    pointerEvents="none"
                    style={styles.backgroundOverlay}
                />

                <StatusBar
                    barStyle="light-content"
                    backgroundColor="transparent"
                    translucent
                />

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

                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardTitle}>
                                    Receiver Sign In
                                </Text>

                                <Text style={styles.cardSubtitle}>
                                    Sign in using your assigned Inline workstation credentials.
                                </Text>
                            </View>

                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>Username</Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your username"
                                    placeholderTextColor="#94A3B8"
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    returnKeyType="next"
                                    textContentType="username"
                                    editable={!isLoggingIn}
                                />
                            </View>

                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>Password</Text>

                                <View style={styles.passwordWrapper}>
                                    <TextInput
                                        style={styles.inputPassword}
                                        placeholder="Enter your password"
                                        placeholderTextColor="#94A3B8"
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry={!isPasswordVisible}
                                        returnKeyType="done"
                                        onSubmitEditing={handleLogin}
                                        textContentType="password"
                                        editable={!isLoggingIn}
                                    />

                                    <TouchableOpacity
                                        style={styles.eyeButton}
                                        onPress={() =>
                                            setIsPasswordVisible(prev => !prev)
                                        }
                                        activeOpacity={0.7}
                                        accessibilityLabel={
                                            isPasswordVisible
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                    >
                                        {isPasswordVisible
                                            ? <EyeIcon color="#64748B" size={20} />
                                            : <EyeOffIcon color="#64748B" size={20} />
                                        }
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {loginError ? (
                                <Text
                                    style={styles.errorMessage}
                                    accessibilityRole="alert"
                                >
                                    {loginError}
                                </Text>
                            ) : null}

                            <TouchableOpacity
                                style={[
                                    styles.primaryButton,
                                    (isCheckingSession ||
                                        isLoggingIn ||
                                        !receiverAuthEnabled) &&
                                    styles.disabledButton,
                                ]}
                                onPress={handleLogin}
                                disabled={
                                    isCheckingSession ||
                                    isLoggingIn ||
                                    !receiverAuthEnabled
                                }
                                activeOpacity={0.85}
                            >
                                <Text style={styles.primaryButtonText}>
                                    {isCheckingSession
                                        ? 'Checking session...'
                                        : isLoggingIn
                                            ? 'Signing in...'
                                            : 'Continue →'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.switchContainer}
                                onPress={handleSwitchToAirlinePanel}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.switchText}>
                                    Airline Panel Sign In
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </ImageBackground>
        </SafeAreaView>
    );
};

export default ReceiverLoginScreen;