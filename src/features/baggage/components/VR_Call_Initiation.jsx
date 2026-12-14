import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { styles, COLORS, CheckCircleIcon, PhoneCallIcon, UploadIcon, CheckIcon, CloseIcon, WarningIcon, LogoutIcon } from '../screens/BaggageScan/styles/style';
import useBaggage from '../hooks/useBaggage';
import { initiateCall } from '../../calls/services/initiateCall';
import { useMediaPermissions } from '../../calls/hooks/useMediaPermissions';

const STEPS = [
    { number: 1, label: 'Bag tag' },
    { number: 2, label: 'Bag details' },
    { number: 3, label: 'VR call' },
];

const VR_Call_Initiation = ({ bagDetails, onBack, onPickBagTagFile, onPickBoardingPassFile, handleSignOut }) => {
    const router = useRouter();
    const activeStep = 3;

    const { submitAirlineFormHandler } = useBaggage();
    const [staffName, setStaffName] = useState('');
    const [aepNumber, setAepNumber] = useState('');
    const [bagTagFile, setBagTagFile] = useState(null);
    const [boardingPassFile, setBoardingPassFile] = useState(null);
    const [isConsented, setIsConsented] = useState(false);
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formSaved, setFormSaved] = useState(false);
    const { requestPermissions } = useMediaPermissions();

    const [isInitiatingCall, setIsInitiatingCall] = useState(false);
    const [callInitiated, setCallInitiated] = useState(false);
    const [callError, setCallError] = useState('');

    const physicalCheckLocation = bagDetails?.physicalCheckLocationId ?? '';
    const locationId = bagDetails?.physicalCheckLocationId ?? bagDetails?.vrLocationId;

    const clearErrors = () => {
        if (formError) setFormError('');
    };

    const handlePickDocument = async (type) => {
        clearErrors();
        const picker = type === 'bagTag' ? onPickBagTagFile : onPickBoardingPassFile;
        if (typeof picker !== 'function') {
            setFormError('Image picker is not connected yet.');
            return;
        }

        try {
            const file = await picker();
            if (!file) return;
            if (type === 'bagTag') {
                setBagTagFile(file);
            } else {
                setBoardingPassFile(file);
            }
        } catch (error) {
            setFormError(error?.message || 'Unable to select image. Please try again.');
        }
    };

    const handleInitiateCall = async () => {
        if (isInitiatingCall || callInitiated) return;

        setCallError('');
        setIsInitiatingCall(true);

        try {
            const permissionResult = await requestPermissions();

            if (!permissionResult || !permissionResult.allGranted) {
                if (!permissionResult) {
                    setCallError(
                        'Unable to request camera and microphone permissions. Please check your device settings.'
                    );
                } else {
                    const missingPermissions = [];

                    if (!permissionResult.cameraGranted) {
                        missingPermissions.push('camera');
                    }

                    if (!permissionResult.microphoneGranted) {
                        missingPermissions.push('microphone');
                    }

                    setCallError(
                        `${missingPermissions.join(' and ')} permission is required. Please enable it in your device settings and try again.`
                    );
                }

                return;
            }

            const result = await initiateCall(bagDetails);

            setCallInitiated(true);

            console.log('Call initiated successfully:', result);

            router.replace({
                pathname: '/VR_App',
                params: {
                    callData: JSON.stringify(result),
                    bagTag: String(bagDetails?.scannedBagTag ?? ''),
                    callerName: 'AC',
                },
            });
        } catch (error) {
            console.log('Call initiation failed:', error);

            setCallError(
                error?.message || 'Unable to initiate the VR call. Please retry.'
            );
        } finally {
            setIsInitiatingCall(false);
        }
    };

    const handleSubmit = async () => {
        if (isSubmitting || formSaved) return;

        const trimmedStaff = staffName.trim();
        const trimmedAep = aepNumber.trim();

        if (!trimmedStaff) {
            setFormError('Please enter the airline staff name.');
            return;
        }
        if (!trimmedAep) {
            setFormError('Please enter the AEP number.');
            return;
        }
        if (!bagTagFile || !boardingPassFile) {
            setFormError('Please attach both the bag tag / authorization letter and boarding pass images.');
            return;
        }
        if (!isConsented) {
            setFormError('Please confirm passenger consent before initiating the VR call.');
            return;
        }
        if (locationId == null || String(locationId).trim() === '') {
            setFormError('No VR location is mapped to this baggage record.');
            return;
        }

        setFormError('');
        setIsSubmitting(true);

        let formSubmitted = false;

        try {
            const formData = new FormData();

            formData.append('bagtag', String(bagDetails?.uniqid ?? ''));
            formData.append('pubairstf', trimmedStaff);
            formData.append('pubairaep', trimmedAep);
            formData.append('pubbagtag', bagTagFile);
            formData.append('pubbordng', boardingPassFile);
            formData.append('consent', '1');

            await submitAirlineFormHandler(formData);

            // Prevent another form submission.
            setFormSaved(true);
            formSubmitted = true;

        } catch (error) {
            setFormError(
                error?.response?.data?.message ||
                error?.message ||
                'Unable to submit the airline form. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }

        // Initiate the call only after the form has been saved.
        if (formSubmitted) {
            await handleInitiateCall();
        }
    };

    const onSignOutPress = () => {
        if (typeof handleSignOut === 'function') {
            handleSignOut();
            return;
        }
        router.replace('/airline-login');
    };

    const displayError = formError || callError;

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
                    <Text style={styles.pageTitle}>VR call initiation</Text>
                    <Text style={styles.pageSubtitle}>
                        Confirm your details and consent, then send the VR call request to Inline.
                    </Text>
                </View>

                {/* ── 3-Step Stepper (Step 3 Active) ── */}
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

                {/* ── Main VR Call Initiation Form Card ── */}
                <View style={[styles.card, styles.vrFormCard]}>
                    <View style={styles.vrCardHeader}>
                        <Text style={styles.vrCardTitle}>Start your VR call</Text>
                        <Text style={styles.vrCardSubtitle}>
                            Complete the required details and attach both images to continue.
                        </Text>
                    </View>

                    {/* Airline Staff Name */}
                    <View style={styles.vrFieldGroup}>
                        <Text style={styles.vrFieldLabel}>Airline staff name</Text>
                        <TextInput
                            style={styles.vrTextInput}
                            placeholder="e.g. John Doe / Officer Name"
                            placeholderTextColor={COLORS.textPlaceholder}
                            value={staffName}
                            onChangeText={(value) => {
                                setStaffName(value);
                                clearErrors();
                            }}
                            autoCapitalize="words"
                            returnKeyType="next"
                            accessibilityLabel="Airline staff name"
                        />
                    </View>

                    {/* AEP Number */}
                    <View style={styles.vrFieldGroup}>
                        <Text style={styles.vrFieldLabel}>AEP number</Text>
                        <TextInput
                            style={styles.vrTextInput}
                            placeholder="e.g. DEL-AEP-8921"
                            placeholderTextColor={COLORS.textPlaceholder}
                            value={aepNumber}
                            onChangeText={(value) => {
                                setAepNumber(value);
                                clearErrors();
                            }}
                            autoCapitalize="characters"
                            autoCorrect={false}
                            returnKeyType="done"
                            accessibilityLabel="AEP number"
                        />
                    </View>

                    {/* File Upload: Bag tag / authorization letter */}
                    <View style={styles.vrFieldGroup}>
                        <Text style={styles.vrFieldLabel}>Bag tag / authorization letter</Text>
                        <View style={styles.vrFileBox}>
                            <TouchableOpacity
                                style={styles.vrFilePickerButton}
                                onPress={() => handlePickDocument('bagTag')}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="Choose bag tag or authorization letter image"
                            >
                                <UploadIcon color={COLORS.textLabel} size={15} />
                                <Text style={styles.vrFilePickerText}>Choose file</Text>
                            </TouchableOpacity>
                            <Text
                                style={[
                                    styles.vrFileNameText,
                                    bagTagFile ? styles.vrFileNameSelected : null,
                                ]}
                                numberOfLines={1}
                                ellipsizeMode="middle"
                            >
                                {bagTagFile?.name || bagTagFile?.fileName || 'No file chosen'}
                            </Text>
                            {bagTagFile ? (
                                <TouchableOpacity
                                    style={styles.vrFileClearButton}
                                    onPress={() => setBagTagFile(null)}
                                    activeOpacity={0.7}
                                    accessibilityRole="button"
                                    accessibilityLabel="Remove bag tag image"
                                >
                                    <CloseIcon color={COLORS.textMuted} size={14} />
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    </View>

                    {/* File Upload: Boarding pass */}
                    <View style={styles.vrFieldGroup}>
                        <Text style={styles.vrFieldLabel}>Boarding pass</Text>
                        <View style={styles.vrFileBox}>
                            <TouchableOpacity
                                style={styles.vrFilePickerButton}
                                onPress={() => handlePickDocument('boardingPass')}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="Choose boarding pass image"
                            >
                                <UploadIcon color={COLORS.textLabel} size={15} />
                                <Text style={styles.vrFilePickerText}>Choose file</Text>
                            </TouchableOpacity>
                            <Text
                                style={[
                                    styles.vrFileNameText,
                                    boardingPassFile ? styles.vrFileNameSelected : null,
                                ]}
                                numberOfLines={1}
                                ellipsizeMode="middle"
                            >
                                {boardingPassFile?.name ||
                                    boardingPassFile?.fileName ||
                                    'No file chosen'}
                            </Text>
                            {boardingPassFile ? (
                                <TouchableOpacity
                                    style={styles.vrFileClearButton}
                                    onPress={() => setBoardingPassFile(null)}
                                    activeOpacity={0.7}
                                    accessibilityRole="button"
                                    accessibilityLabel="Remove boarding pass image"
                                >
                                    <CloseIcon color={COLORS.textMuted} size={14} />
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    </View>

                    {/* Consent Checkbox */}
                    <TouchableOpacity
                        style={styles.vrConsentRow}
                        onPress={() => {
                            setIsConsented((prev) => !prev);
                            clearErrors();
                        }}
                        activeOpacity={0.8}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: isConsented }}
                    >
                        <View
                            style={[
                                styles.vrCheckbox,
                                isConsented ? styles.vrCheckboxChecked : null,
                            ]}
                        >
                            {isConsented ? <CheckIcon color={COLORS.white} size={13} /> : null}
                        </View>
                        <Text style={styles.vrConsentText}>
                            I confirm the passenger has consented to proceed with the VR call.
                        </Text>
                    </TouchableOpacity>

                    {/* Operational Note */}
                    <View style={styles.vrNoteBox}>
                        <Text style={styles.vrNoteText}>
                            Physical-check location:{' '}
                            <Text style={styles.vrNoteHighlight}>{String(physicalCheckLocation)}</Text>.
                            Submitting creates the Admin VR record and Inline notification.
                        </Text>
                    </View>

                    {displayError ? (
                        <View style={styles.warningBanner} accessibilityRole="alert">
                            <View style={styles.warningBannerIcon}>
                                <WarningIcon color={COLORS.errorText} size={18} />
                            </View>
                            <Text style={styles.warningBannerText}>{displayError}</Text>
                        </View>
                    ) : null}

                    {/* Action Buttons */}
                    <View style={styles.vrActionsRow}>
                        <TouchableOpacity
                            style={styles.vrBackButton}
                            onPress={onBack}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel="Back"
                            disabled={isSubmitting}
                        >
                            <Text style={styles.vrBackButtonText}>Back</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.primaryActionButton,
                                styles.vrInitiateButton,
                                isSubmitting && styles.searchButtonDisabled,
                                (isSubmitting || isInitiatingCall || callInitiated) && styles.searchButtonDisabled
                            ]}
                            onPress={formSaved ? handleInitiateCall : handleSubmit}
                            disabled={isSubmitting || isInitiatingCall || callInitiated}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                            accessibilityLabel="Initiate VR call"
                        >
                            <PhoneCallIcon color={COLORS.white} size={17} />
                            <Text style={styles.primaryActionButtonText}>
                                {isSubmitting ? 'Submitting form...' : isInitiatingCall ? 'Connecting call...' : callInitiated ? 'Call request sent' : formSaved ? 'Retry call' : 'Initiate VR call'}
                            </Text>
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

export default VR_Call_Initiation;
