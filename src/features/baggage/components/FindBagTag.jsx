import React, { useRef, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { styles, COLORS, ShieldCheckIcon, CheckCircleIcon, BarcodeScannerIcon, WarningIcon, LogoutIcon, BaggageScreeningIllustration } from '../screens/BaggageScan/styles/style';
import useBaggage from '../hooks/useBaggage';


const FindBagTag = ({ handleSignOut, onBagFound }) => {

    const [isSearching, setIsSearching] = useState(false);
    const [inputError, setInputError] = useState('');

    const [bagTag, setBagTag] = useState('');
    const [apiError, setApiError] = useState('');
    const inputRef = useRef(null);

    const { scanBagTagHandler } = useBaggage();


    const STEPS = [
        { number: 1, label: 'Bag tag' },
        { number: 2, label: 'Bag details' },
        { number: 3, label: 'VR call' },
    ];

    const activeStep = 1;

    const handleBagTagChange = (value) => {
        const cleaned = value.replace(/\D/g, '').slice(0, 10);
        setBagTag(cleaned);
        if (inputError) setInputError('');
        if (apiError) setApiError('');
    };

    const handleSearch = async () => {
        if (isSearching) return;

        const trimmed = bagTag.trim();
        if (!trimmed) {
            setInputError('Please scan or enter a 10-digit bag tag.');
            inputRef.current?.focus();
            return;
        }

        if (trimmed.length < 10) {
            setInputError('Bag tag must be 10 digits.');
            inputRef.current?.focus();
            return;
        }

        if (!/^\d{10}$/.test(trimmed)) {
            setInputError('Bag tag must contain exactly 10 digits.');
            return;
        }

        setInputError('');
        setApiError('');
        setIsSearching(true);

        try {
            const bagDetails = await scanBagTagHandler(trimmed);

            onBagFound?.({
                ...bagDetails,
                scannedBagTag: trimmed,
            });
        } catch (error) {
            setApiError(
                error?.response?.data?.message ||
                error?.message ||
                'Unable to complete baggage lookup. Please try again.'
            );
        } finally {
            setIsSearching(false);
        }
    };

    return (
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
                {/* ── Top Status Line ── */}
                <View style={styles.statusRow}>
                    <View style={styles.statusPill}>
                        <ShieldCheckIcon color={COLORS.brandPrimary} size={15} />
                        <Text style={styles.statusPillText}>Signed in securely</Text>
                    </View>
                </View>

                {/* ── Operator Account Card ── */}
                <View style={[styles.card, styles.operatorCard]}>
                    <View style={styles.operatorLeft}>
                        <View style={styles.operatorAvatar}>
                            <Text style={styles.operatorAvatarText}>AC</Text>
                        </View>
                        <View>
                            <Text style={styles.operatorName}>AC</Text>
                            <Text style={styles.operatorRole}>Caller account</Text>
                        </View>
                    </View>

                    <View style={styles.verifiedBadge}>
                        <CheckCircleIcon color={COLORS.verifiedText} size={14} />
                        <Text style={styles.verifiedText}>Verified</Text>
                    </View>
                </View>

                {/* ── Section Header ── */}
                <View style={[styles.card, styles.sectionHeaderCard]}>
                    <Text style={styles.eyebrowText}>IN-LINE BAGGAGE SCREENING PORTAL</Text>
                    <Text style={styles.pageTitle}>Find a bag</Text>
                    <Text style={styles.pageSubtitle}>
                        Scan the baggage label or enter the 10-digit bag tag to begin.
                    </Text>
                </View>

                {/* ── 3-Step Stepper ── */}
                <View style={styles.card}>
                    <View style={styles.stepperRow}>
                        {STEPS.map((step, index) => {
                            const isActive = step.number === activeStep;
                            return (
                                <React.Fragment key={step.number}>
                                    <View style={styles.stepItem}>
                                        <View
                                            style={[
                                                styles.stepCircle,
                                                isActive ? styles.stepCircleActive : styles.stepCircleInactive,
                                            ]}
                                        >
                                            <Text
                                                style={
                                                    isActive ? styles.stepNumberActive : styles.stepNumberInactive
                                                }
                                            >
                                                {step.number}
                                            </Text>
                                        </View>
                                        <Text
                                            style={isActive ? styles.stepLabelActive : styles.stepLabelInactive}
                                            numberOfLines={1}
                                        >
                                            {step.label}
                                        </Text>
                                    </View>
                                    {index < STEPS.length - 1 ? (
                                        <View style={styles.stepConnector} />
                                    ) : null}
                                </React.Fragment>
                            );
                        })}
                    </View>
                </View>

                {/* ── Hero Illustration: Airport Security Screening Area ── */}
                <View style={[styles.card, styles.illustrationCard]}>
                    <View style={styles.illustrationFrame}>
                        <BaggageScreeningIllustration />
                    </View>
                    <View style={styles.liveFeedRow}>
                        <View style={styles.liveFeedDot} />
                        <Text style={styles.liveFeedText}>
                            Real-time In-Line Conveyor Feeds Connected
                        </Text>
                    </View>
                </View>

                {/* ── Search & Sign Out Section ── */}
                <View style={[styles.card, styles.searchCard]}>
                    <Text style={styles.searchTitle}>
                        Scan The Bag Tag / Enter 10 Digits Bagtag
                    </Text>

                    <View style={styles.searchInputRow}>
                        <View
                            style={[
                                styles.inputWrapper,
                                inputError ? styles.inputWrapperError : null,
                            ]}
                        >
                            <BarcodeScannerIcon color={COLORS.textPlaceholder} size={20} />
                            <TextInput
                                ref={inputRef}
                                style={styles.bagTagInput}
                                placeholder="Scan / enter bag tag"
                                placeholderTextColor={COLORS.textPlaceholder}
                                value={bagTag}
                                onChangeText={handleBagTagChange}
                                maxLength={10}
                                keyboardType="number-pad"
                                returnKeyType="search"
                                onSubmitEditing={handleSearch}
                                accessibilityLabel="10-digit bag tag input"
                            />
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.searchButton,
                                isSearching && styles.searchButtonDisabled,
                            ]}
                            onPress={handleSearch}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                            accessibilityLabel="Search bag tag"
                            disabled={isSearching}
                        >
                            <Text style={styles.searchButtonText}>
                                {isSearching ? 'Searching...' : 'Search'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {inputError ? (
                        <Text style={styles.validationErrorText} accessibilityRole="alert">
                            {inputError}
                        </Text>
                    ) : null}

                    {apiError ? (
                        <View style={styles.warningBanner} accessibilityRole="alert">
                            <View style={styles.warningBannerIcon}>
                                <WarningIcon color={COLORS.errorText} size={18} />
                            </View>
                            <Text style={styles.warningBannerText}>{apiError}</Text>
                        </View>
                    ) : null}

                    <TouchableOpacity
                        style={styles.signOutButton}
                        onPress={handleSignOut}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Sign out"
                    >
                        <LogoutIcon color={COLORS.errorText} size={18} />
                        <Text style={styles.signOutText}>Sign out</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default FindBagTag
