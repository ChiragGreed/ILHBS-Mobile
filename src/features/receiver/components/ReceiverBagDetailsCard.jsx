import { Text, View } from 'react-native';
import { styles } from '../screens/styles/ReceiverCallScreen';

const getCallStatusBadgeLabel = (callState) => {
    switch (callState) {
        case 'CONNECTED':
            return 'Connected';
        case 'RECONNECTING':
            return 'Reconnecting';
        case 'CONNECTING':
            return 'Connecting';
        default:
            return 'Accepted';
    }
};

const ReceiverBagDetailsCard = ({ bagTagLabel, passengerName, airlineStaffName, aepNumber, callState }) => {
    const isConnected = callState === 'CONNECTED';
    const badgeLabel = getCallStatusBadgeLabel(callState);

    return (
        <View
            style={[styles.card, styles.detailsActionCard]}
            accessibilityLabel="Bag and staff details"
        >
            <View style={styles.bagDetailsHeaderRow}>
                <View style={styles.bagTagBlock}>
                    <Text style={styles.bagTagLabel}>Bag tag</Text>
                    <Text style={styles.bagTagValue} numberOfLines={1}>
                        {bagTagLabel || '—'}
                    </Text>
                </View>

                <View
                    style={[
                        styles.activeBadge,
                        !isConnected && styles.activeBadgePending,
                    ]}
                >
                    <Text
                        style={[
                            styles.activeBadgeText,
                            !isConnected && styles.activeBadgeTextPending,
                        ]}
                    >
                        {badgeLabel}
                    </Text>
                </View>
            </View>

            <Text style={styles.passengerNameText} numberOfLines={1}>
                Passenger name:{' '}
                <Text style={styles.passengerNameBold}>
                    {passengerName || '—'}
                </Text>
            </Text>

            <View style={styles.detailsDividerGrid}>
                <View style={styles.detailsGridCol}>
                    <Text style={styles.detailsGridLabel}>Airline staff</Text>
                    <Text style={styles.detailsGridValue} numberOfLines={1}>
                        {airlineStaffName || '—'}
                    </Text>
                </View>

                <View style={styles.detailsGridCol}>
                    <Text style={styles.detailsGridLabel}>AEP number</Text>
                    <Text style={styles.detailsGridValue} numberOfLines={1}>
                        {aepNumber || '—'}
                    </Text>
                </View>
            </View>
        </View>
    );
};

export default ReceiverBagDetailsCard;
