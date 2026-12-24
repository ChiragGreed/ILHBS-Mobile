import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from '../screens/styles/ReceiverCallScreen';
import { CONSENT_TYPES } from '../services/receiverConsentApi';

const CONSENT_OPTIONS = [
    {
        type: CONSENT_TYPES.DISPOSE,
        label: 'Dispose',
        buttonStyle: styles.consentButtonDispose,
        textStyle: styles.consentButtonDisposeText,
    },
    {
        type: CONSENT_TYPES.HANDOVER,
        label: 'Handover',
        buttonStyle: styles.consentButtonHandover,
        textStyle: styles.consentButtonHandoverText,
    },
    {
        type: CONSENT_TYPES.CLEAR,
        label: 'Clear',
        buttonStyle: styles.consentButtonClear,
        textStyle: styles.consentButtonClearText,
    },
];

const CONSENT_LABELS = { [CONSENT_TYPES.DISPOSE]: 'Disposal', [CONSENT_TYPES.HANDOVER]: 'Handover', [CONSENT_TYPES.CLEAR]: 'Clear' };

const ReceiverConsentsCard = ({ isSubmittingConsent, submittingConsentType, submittedConsentTypes = [], acceptedConsents = [], consentError, consentNotice, acceptedConsentError, onSubmitConsent, disabled = false }) => {
    return (
        <View
            style={[styles.card, styles.detailsActionCard]}
            accessibilityLabel="Passenger consents"
        >
            <Text style={styles.sectionCardTitle}>
                Passenger consents
            </Text>

            <View style={styles.consentsList}>
                {CONSENT_OPTIONS.map((option) => {
                    const isSubmitting =
                        isSubmittingConsent &&
                        submittingConsentType === option.type;

                    const alreadySubmitted =
                        submittedConsentTypes.includes(option.type);

                    return (
                        <TouchableOpacity
                            key={option.type}
                            style={[
                                styles.consentButton,
                                option.buttonStyle,
                                disabled && styles.actionButtonDisabled,
                            ]}
                            onPress={() => onSubmitConsent(option.type)}
                            disabled={disabled || isSubmittingConsent}
                            activeOpacity={0.82}
                            accessibilityRole="button"
                            accessibilityLabel={`Submit ${option.label} consent`}
                        >
                            <Text
                                style={[
                                    styles.consentButtonText,
                                    option.textStyle,
                                ]}
                            >
                                {isSubmitting
                                    ? 'Sending...'
                                    : alreadySubmitted
                                        ? `Resend ${option.label}`
                                        : option.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {consentNotice ? (
                <Text style={styles.connectionSubtitle}>
                    {consentNotice}
                </Text>
            ) : null}

            {consentError ? (
                <Text style={styles.errorBannerText}>
                    {consentError}
                </Text>
            ) : null}

            {acceptedConsentError ? (
                <Text style={styles.errorBannerText}>
                    {acceptedConsentError}
                </Text>
            ) : null}

            {acceptedConsents.length > 0 ? (
                <View style={styles.consentsList}>
                    <Text style={styles.sectionCardTitle}>
                        Accepted by Airline
                    </Text>

                    {acceptedConsents.map((item) => (
                        <View key={item.consentId}>
                            <Text style={styles.connectionSubtitle}>
                                {CONSENT_LABELS[item.type] || 'Passenger'} consent accepted.
                            </Text>

                            {item.acceptedAt ? (
                                <Text style={styles.callSummaryMeta}>
                                    {new Date(item.acceptedAt).toLocaleString()}
                                </Text>
                            ) : null}
                        </View>
                    ))}
                </View>
            ) : null}
        </View>
    );
};

export default ReceiverConsentsCard;