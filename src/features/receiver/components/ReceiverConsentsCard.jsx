import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from '../screens/styles/ReceiverCallScreen';

const CONSENT_OPTIONS = [
    {
        id: 'Dispose',
        label: 'Dispose',
        buttonStyle: styles.consentButtonDispose,
        textStyle: styles.consentButtonDisposeText,
    },
    {
        id: 'Handover',
        label: 'Handover',
        buttonStyle: styles.consentButtonHandover,
        textStyle: styles.consentButtonHandoverText,
    },
    {
        id: 'Clear',
        label: 'Clear',
        buttonStyle: styles.consentButtonClear,
        textStyle: styles.consentButtonClearText,
    },
];

const ReceiverConsentsCard = ({ selectedConsent, onSelectConsent, disabled = false }) => (
    <View
        style={[styles.card, styles.detailsActionCard]}
        accessibilityLabel="Passenger consents"
    >
        <Text style={styles.sectionCardTitle}>Passenger consents</Text>

        <View style={styles.consentsList}>
            {CONSENT_OPTIONS.map((option) => {
                const isSelected = selectedConsent === option.id;

                return (
                    <TouchableOpacity
                        key={option.id}
                        style={[
                            styles.consentButton,
                            option.buttonStyle,
                            isSelected && styles.consentButtonSelected,
                            disabled && styles.actionButtonDisabled,
                        ]}
                        onPress={() => onSelectConsent?.(option.id)}
                        disabled={disabled}
                        activeOpacity={0.82}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected, disabled }}
                        accessibilityLabel={`Select ${option.label} passenger consent`}
                    >
                        <Text style={[styles.consentButtonText, option.textStyle]}>
                            {option.label}
                        </Text>

                        {isSelected ? (
                            <View style={styles.consentSelectedBadge}>
                                <Text style={styles.consentSelectedBadgeText}>
                                    Selected
                                </Text>
                            </View>
                        ) : null}
                    </TouchableOpacity>
                );
            })}
        </View>
    </View>
);

export default ReceiverConsentsCard;
