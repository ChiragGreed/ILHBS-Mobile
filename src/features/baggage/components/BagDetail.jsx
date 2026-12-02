import React from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { styles, COLORS, ShieldCheckIcon, CheckCircleIcon, BriefcaseIcon, ArrowRightIcon, ArrowLeftIcon, WarningIcon, LogoutIcon } from '../screens/BaggageScan/styles/style';

const STEPS = [
    { number: 1, label: 'Bag tag' },
    { number: 2, label: 'Bag details' },
    { number: 3, label: 'VR call' },
];

const Bagdetail = ({ bagDetails, onContinue, onBack, handleSignOut, isSubmitting = false, apiError = '' }) => {
    const router = useRouter();
    const activeStep = 2;

    const displayValue = (value) => value == null || value === '' ? '—' : String(value);
    const details = {
        passengerName: displayValue(bagDetails?.passengerName),
        bagTag: displayValue(bagDetails?.tagNumber),
        departureTime: displayValue(bagDetails?.departure),
        flightInfo: displayValue(bagDetails?.flightInfo),
        destination: displayValue(bagDetails?.destination),
        sequenceNo: displayValue(bagDetails?.sequenceNo),
        flightType: displayValue(bagDetails?.flightType),
        terminal: displayValue(bagDetails?.terminal),
        statusLabel: displayValue(bagDetails?.status),
    };

    const detailRows = [
        [
            { label: 'Passenger Name', value: details.passengerName },
            { label: 'Bag Tag', value: details.bagTag, mono: true },
        ],
        [
            { label: 'Time / Departure', value: details.departureTime },
            { label: 'Flight Info', value: details.flightInfo },
        ],
        [
            { label: 'Destination', value: details.destination },
            { label: 'Sequence No.', value: details.sequenceNo },
        ],
        [
            { label: 'Flight Type', value: details.flightType },
            { label: 'Terminal', value: details.terminal },
        ],
    ];

    const onSignOutPress = () => {
        if (typeof handleSignOut === 'function') {
            handleSignOut();
            return;
        }
        router.replace('/airline-login');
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
                    <Text style={styles.pageTitle}>Bag details</Text>
                    <Text style={styles.pageSubtitle}>
                        Check the baggage record before starting a video call.
                    </Text>
                </View>

                {/* ── 3-Step Stepper (Step 2 Active) ── */}
                <View style={styles.card}>
                    <View style={styles.stepperRow}>
                        {STEPS.map((step, index) => {
                            const isCompleted = step.number < activeStep;
                            const isCurrent = step.number === activeStep;
                            const isFilled = isCompleted || isCurrent;

                            return (
                                <React.Fragment key={step.number}>
                                    <View style={styles.stepItem}>
                                        <View
                                            style={[
                                                styles.stepCircle,
                                                isFilled ? styles.stepCircleActive : styles.stepCircleInactive,
                                                isCurrent ? styles.stepCircleCurrent : null,
                                            ]}
                                        >
                                            <Text
                                                style={
                                                    isFilled ? styles.stepNumberActive : styles.stepNumberInactive
                                                }
                                            >
                                                {step.number}
                                            </Text>
                                        </View>
                                        <Text
                                            style={
                                                isCurrent
                                                    ? styles.stepLabelActive
                                                    : isCompleted
                                                        ? styles.stepLabelCompleted
                                                        : styles.stepLabelInactive
                                            }
                                            numberOfLines={1}
                                        >
                                            {step.label}
                                        </Text>
                                    </View>
                                    {index < STEPS.length - 1 ? (
                                        <View
                                            style={[
                                                styles.stepConnector,
                                                step.number < activeStep ? styles.stepConnectorActive : null,
                                            ]}
                                        />
                                    ) : null}
                                </React.Fragment>
                            );
                        })}
                    </View>
                </View>

                {/* ── Bag Scan Details Card ── */}
                <View style={styles.detailsCard}>
                    <View style={styles.detailsCardHeader}>
                        <View style={styles.detailsCardHeaderLeft}>
                            <BriefcaseIcon color={COLORS.brandPrimary} size={18} />
                            <Text style={styles.detailsCardTitle}>Bag scan details</Text>
                        </View>
                        <View style={styles.statusTagBadge}>
                            <Text style={styles.statusTagText}>{details.statusLabel}</Text>
                        </View>
                    </View>

                    <View>
                        {detailRows.map((row, rowIndex) => {
                            const isLastRow = rowIndex === detailRows.length - 1;
                            return (
                                <View
                                    key={rowIndex}
                                    style={[
                                        styles.detailsGridRow,
                                        isLastRow ? styles.detailsGridRowLast : null,
                                    ]}
                                >
                                    {row.map((cell, cellIndex) => (
                                        <View
                                            key={cell.label}
                                            style={[
                                                styles.detailsGridCell,
                                                cellIndex === 0 ? styles.detailsGridCellDivider : null,
                                            ]}
                                        >
                                            <Text style={styles.detailsFieldLabel}>{cell.label}</Text>
                                            <Text
                                                style={[
                                                    styles.detailsFieldValue,
                                                    cell.mono ? styles.detailsFieldValueMono : null,
                                                ]}
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {String(cell.value)}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            );
                        })}
                    </View>

                    <View style={styles.detailsCardFooter}>
                        {apiError ? (
                            <View style={styles.warningBanner} accessibilityRole="alert">
                                <View style={styles.warningBannerIcon}>
                                    <WarningIcon color={COLORS.errorText} size={18} />
                                </View>
                                <Text style={styles.warningBannerText}>{apiError}</Text>
                            </View>
                        ) : null}

                        <TouchableOpacity
                            style={[
                                styles.primaryActionButton,
                                isSubmitting && styles.searchButtonDisabled,
                            ]}
                            onPress={onContinue}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                            accessibilityLabel="Continue to VR call initiation"
                            disabled={isSubmitting}
                        >
                            <Text style={styles.primaryActionButtonText}>
                                {isSubmitting ? 'Starting...' : 'Continue to VR call initiation'}
                            </Text>
                            <ArrowRightIcon color={COLORS.white} size={17} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryActionButton}
                            onPress={onBack}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel="Back to bag tag"
                            disabled={isSubmitting}
                        >
                            <ArrowLeftIcon color={COLORS.textLabel} size={15} />
                            <Text style={styles.secondaryActionButtonText}>Back to bag tag</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ── Sign Out Action ── */}
                <TouchableOpacity
                    style={styles.standaloneSignOutButton}
                    onPress={onSignOutPress}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Sign out"
                >
                    <LogoutIcon color={COLORS.errorText} size={18} />
                    <Text style={styles.signOutText}>Sign out</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default Bagdetail;
