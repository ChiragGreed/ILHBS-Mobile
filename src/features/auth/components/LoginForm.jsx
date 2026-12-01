import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { styles, EyeIcon, EyeOffIcon } from '../screens/AirlineLoginScreen/style/style';
import { useState } from 'react';
import useAuth from '../hooks/useAuth';

const LoginForm = ({ setChallengeId }) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);


    const { airlineLoginHandler } = useAuth();

    const router = useRouter();

    const handleLogin = async () => {
        if (isLoggingIn) return;

        setIsLoggingIn(true);
        setLoginError('');
        try {
            const response = await airlineLoginHandler(username, password);
            if (response) setChallengeId(response);
        } catch (error) {
            setLoginError(error?.response?.data?.message || error?.message || 'Unable to sign in. Please try again.');
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleForgotPassword = () => {
        // TODO: navigate to forgot-password flow
    };

    const handleSwitchToReceiver = () => {
        router.push('/receiver-login');
    };

    return (
        <>
            {/* Card header text */}
            < View style={styles.cardHeader} >
                <Text style={styles.cardTitle}>ILHBS Portal</Text>
                <Text style={styles.cardSubtitle}>
                    Airline Panel Login
                </Text>
            </View >

            {/* Username */}
            < View style={styles.fieldGroup} >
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
                />
            </View >

            {/* Password */}
            < View style={styles.fieldGroup} >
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
                    />
                    <TouchableOpacity
                        style={styles.eyeButton}
                        onPress={() => setIsPasswordVisible(prev => !prev)}
                        activeOpacity={0.7}
                        accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
                    >
                        {isPasswordVisible
                            ? <EyeIcon color="#64748B" size={20} />
                            : <EyeOffIcon color="#64748B" size={20} />
                        }
                    </TouchableOpacity>
                </View>
            </View >

            {/* Forgot password */}
            < TouchableOpacity
                style={styles.forgotPasswordContainer}
                onPress={handleForgotPassword}
                activeOpacity={0.7}
            >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity >

            {/* Sign In button */}
            < TouchableOpacity
                style={[styles.primaryButton, isLoggingIn && styles.disabledButton]}
                onPress={handleLogin}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Sign In"
                disabled={isLoggingIn}
            >
                <Text style={styles.primaryButtonText}>
                    {isLoggingIn ? 'Signing in...' : 'Sign In'}
                </Text>
            </TouchableOpacity >

            {
                loginError ? (
                    <Text style={styles.errorMessage} accessibilityRole="alert" >
                        {loginError}
                    </Text>
                ) : null
            }

            {/* Switch portal */}
            <TouchableOpacity
                style={styles.switchContainer}
                onPress={handleSwitchToReceiver}
                activeOpacity={0.7}
            >
                <Text style={styles.switchText}>Switch to Receiver Sign In</Text>
            </TouchableOpacity>
        </>
    )

}


export default LoginForm;