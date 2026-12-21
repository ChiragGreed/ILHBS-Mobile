import React from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../screens/styles/ActiveCallScreen';

const getConsentLabel = (type) => {
    switch (type) {
        case 'disposeConsent':
            return 'Disposal consent';

        case 'handoverConsent':
            return 'Handover consent';

        case 'clearConsent':
            return 'Baggage clear confirmation';

        default:
            return 'Passenger consent';
    }
};

const CallerConsentModal = ({ visible, consent, isAccepting, error, onAccept }) => {
    if (!consent) return null;

    const label = getConsentLabel(consent.type);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={() => { }}
        >
            <View style={modalStyles.overlay}>
                <View style={modalStyles.card}>

                    <Text style={modalStyles.eyebrow}>
                        PASSENGER CONSENT RECEIVED
                    </Text>

                    <Text style={modalStyles.title}>
                        {label}
                    </Text>

                    <Text style={modalStyles.message}>
                        {consent.text}
                    </Text>

                    <View style={modalStyles.metadata}>
                        <Text style={modalStyles.metadataLabel}>
                            Bag tag
                        </Text>

                        <Text style={modalStyles.metadataValue}>
                            {consent.bagTag}
                        </Text>
                    </View>

                    {error ? (
                        <Text style={modalStyles.error}>
                            {error}
                        </Text>
                    ) : null}

                    <TouchableOpacity
                        style={[
                            modalStyles.acceptButton,
                            isAccepting && modalStyles.disabledButton,
                        ]}
                        onPress={onAccept}
                        disabled={isAccepting}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                        accessibilityLabel={`Accept ${label}`}
                    >
                        {isAccepting ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={modalStyles.acceptButtonText}>
                                {`Accept ${label}`}
                            </Text>
                        )}
                    </TouchableOpacity>

                </View>
            </View>
        </Modal>
    );
};

const modalStyles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.68)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 22,
    },

    card: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: COLORS.cardBg,
        borderRadius: 20,
        padding: 22,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        elevation: 12,
        gap: 14,
    },

    eyebrow: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
        color: COLORS.brandPrimary,
    },

    title: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.textDark,
    },

    message: {
        fontSize: 15,
        lineHeight: 23,
        color: COLORS.textLabel,
    },

    metadata: {
        padding: 12,
        backgroundColor: COLORS.pageBg,
        borderRadius: 12,
        gap: 4,
    },

    metadataLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontWeight: '600',
    },

    metadataValue: {
        fontSize: 15,
        color: COLORS.textDark,
        fontWeight: '700',
    },

    error: {
        fontSize: 13,
        lineHeight: 19,
        color: COLORS.errorText,
    },

    acceptButton: {
        minHeight: 50,
        backgroundColor: COLORS.brandPrimary,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
    },

    acceptButtonText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'center',
    },

    disabledButton: {
        opacity: 0.65,
    },
});

export default CallerConsentModal;