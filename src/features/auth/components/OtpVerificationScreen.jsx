import { useState } from "react";
import { useRouter } from 'expo-router';
import { styles } from '../screens/AirlineLoginScreen/style/style';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import useAuth from "../hooks/useAuth";

const OtpVerificationScreen = ({ challengeId, onBack }) => {
    const [code, setCode] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const { airlineVerifyHandler } = useAuth();
    const router = useRouter();

    const handleVerify = async () => {
        if (code.length !== 4 || isSubmitting) return;

        setIsSubmitting(true);
        setErrorMessage('');
        try {
            const result = await airlineVerifyHandler(challengeId, code);
            if (result === true) {
                router.replace('/baggage-scan');
            }
        } catch (error) {
            setErrorMessage(error?.response?.data?.message || error?.message || 'Unable to verify the code. Please try again.');
        } finally {
            console.log("OtpVerification ChallengeId:", challengeId);
            setIsSubmitting(false);
        }
    };


    return (
        <>
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Verify your email</Text>
                <Text style={styles.cardSubtitle}>
                    Enter the 4-digit code sent to your email address.
                </Text>
            </View>

            <View style={styles.fieldGroup}>
                <Text style={styles.label}>Verification code</Text>
                <TextInput
                    style={styles.otpInput}
                    placeholder="----"
                    placeholderTextColor="#94A3B8"
                    value={code}
                    onChangeText={(value) => {
                        setCode(value.replace(/\D/g, '').slice(0, 4));
                        setErrorMessage('');
                    }}
                    keyboardType="number-pad"
                    maxLength={4}
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    returnKeyType="done"
                    onSubmitEditing={handleVerify}
                    accessibilityLabel="Four-digit verification code"
                />
            </View>

            {errorMessage ? (
                <Text style={styles.errorMessage} accessibilityRole="alert">
                    {errorMessage}
                </Text>
            ) : null}

            <TouchableOpacity
                style={[styles.primaryButton, (code.length !== 4 || isSubmitting) && styles.disabledButton]}
                onPress={handleVerify}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Verify code"
                disabled={code.length !== 4 || isSubmitting}
            >
                <Text style={styles.primaryButtonText}>
                    {isSubmitting ? 'Verifying...' : 'Verify code'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.switchContainer}
                onPress={onBack}
                activeOpacity={0.7}
                disabled={isSubmitting}
            >
                <Text style={styles.switchText}>Back to Sign In</Text>
            </TouchableOpacity>
        </>
    );
};


export default OtpVerificationScreen;