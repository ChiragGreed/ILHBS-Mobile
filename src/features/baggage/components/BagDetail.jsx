import { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { styles, COLORS, BriefcaseIcon, UploadIcon, ArrowLeftIcon, WarningIcon, LogoutIcon, CheckIcon, CloseIcon, PhoneCallIcon } from '../screens/BaggageScan/styles/style';
import useBaggage from '../hooks/useBaggage';
import { initiateCall } from '../../caller/services/initiateCall';
import { useMediaPermissions } from '../../caller/hooks/useMediaPermissions';

const Bagdetail = ({ bagDetails, onBack, handleSignOut, onPickBoardingPassFile }) => {
    const router = useRouter();

    const [staffName, setStaffName] = useState('');
    const [aepNumber, setAepNumber] = useState('');
    const [boardingPassFile, setBoardingPassFile] = useState(null);
    const [isConsented, setIsConsented] = useState(false);
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formSaved, setFormSaved] = useState(false);
    const [isInitiatingCall, setIsInitiatingCall] = useState(false);
    const [callInitiated, setCallInitiated] = useState(false);
    const [callError, setCallError] = useState('');

    const { submitAirlineFormHandler } = useBaggage();
    const { requestPermissions } = useMediaPermissions();
    const physicalCheckLocation = bagDetails?.physicalCheckLocationId ?? '';
    const locationId = bagDetails?.physicalCheckLocationId ?? bagDetails?.vrLocationId;
    const displayError = formError || callError;

    const clearErrors = () => {
        if (formError) setFormError('');
        if (callError) setCallError('');
    };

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

    const handlePickBoardingPass = async () => {
        clearErrors();
        const picker = onPickBoardingPassFile;
        if (typeof picker !== 'function') {
            setFormError('Image picker is not connected yet.');
            return;
        }

        try {
            const file = await picker();
            if (!file) return;
            setBoardingPassFile(file);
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

            if (!permissionResult?.allGranted) {
                if (!permissionResult) {
                    setCallError(
                        'Unable to request camera and microphone permissions. Please check your device settings.'
                    );
                } else {
                    const missingPermissions = [];
                    if (!permissionResult.cameraGranted) missingPermissions.push('camera');
                    if (!permissionResult.microphoneGranted) missingPermissions.push('microphone');

                    setCallError(
                        `${missingPermissions.join(' and ')} permission is required. Please enable it in your device settings and try again.`
                    );
                }
                return;
            }

            const result = await initiateCall(bagDetails);
            setCallInitiated(true);

            router.replace({
                pathname: '/Caller_App',
                params: {
                    callData: JSON.stringify(result),
                    bagTag: String(bagDetails?.scannedBagTag ?? ''),
                    callerName: 'AC',
                },
            });
        } catch (error) {
            setCallError(error?.message || 'Unable to initiate the VR call. Please retry.');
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
        if (!boardingPassFile) {
            setFormError('Please attach the boarding pass image.');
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
            formData.append('pubbordng', boardingPassFile);
            formData.append('consent', '1');

            await submitAirlineFormHandler(formData);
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

                <View style={styles.workflowCard}>
                    <View style={styles.workflowIntro}>
                        <Text style={styles.eyebrowText}>IN-LINE BAGGAGE SCREENING PORTAL</Text>
                        <Text style={styles.pageTitle}>Review and start VR call</Text>
                        <Text style={styles.pageSubtitle}>
                            Verify the baggage details, then complete the caller information below.
                        </Text>
                    </View>
                </View>

                {/* ── Bag Scan Details ── */}
                <View style={styles.workflowCard}>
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
                    </View>
                </View>

                {/* ── VR Call Initiation ── */}
                <View style={styles.workflowCard}>
                    <View style={styles.vrFormCard}>
                        <View style={styles.vrCardHeader}>
                            <Text style={styles.vrCardTitle}>Start your VR call</Text>
                            <Text style={styles.vrCardSubtitle}>
                                Complete the required details and attach the boarding pass to continue.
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

                        {/* File Upload: Boarding pass */}
                        <View style={styles.vrFieldGroup}>
                            <Text style={styles.vrFieldLabel}>Boarding pass</Text>
                            <View style={styles.vrFileBox}>
                                <TouchableOpacity
                                    style={styles.vrFilePickerButton}
                                    onPress={handlePickBoardingPass}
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
        </KeyboardAvoidingView >
    );
};

export default Bagdetail;
