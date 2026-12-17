import { Text, View } from 'react-native';
import { styles } from '../screens/styles/ActiveCallScreen';
import { CallStatusAction } from './WaitingCallStage';

const CallSummaryCard = ({
    isCallStarted,
    isEndedCall,
    summaryTitle,
    resolvedBagTag,
    activeStatusLabel,
    statusBadgeText,
    isCancelling,
    canCancel,
    handleCancelPress,
    handleEndCallPress,
    onReturnToBagScan,
}) => (
    <View style={[styles.card, styles.detailsActionCard]}>
        <View style={styles.callSummaryRow}>
            <View style={styles.callSummaryLeft}>
                <Text style={styles.callSummaryTitle}>{summaryTitle}</Text>
                <Text style={styles.callSummaryBagTag} numberOfLines={1}>
                    Bag tag: {resolvedBagTag}
                </Text>
            </View>

            <View
                style={[
                    styles.statusBadge,
                    isCallStarted && styles.statusBadgeConnected,
                    !isCallStarted && isEndedCall && styles.statusBadgeEnded,
                ]}
            >
                <Text
                    style={[
                        styles.statusBadgeText,
                        isCallStarted && styles.statusBadgeTextConnected,
                        !isCallStarted && isEndedCall && styles.statusBadgeTextEnded,
                    ]}
                >
                    {isCallStarted ? activeStatusLabel : statusBadgeText}
                </Text>
            </View>
        </View>

        <CallStatusAction
            isCallStarted={isCallStarted}
            isEndedCall={isEndedCall}
            isCancelling={isCancelling}
            canCancel={canCancel}
            handleCancelPress={handleCancelPress}
            handleEndCallPress={handleEndCallPress}
            onReturnToBagScan={onReturnToBagScan}
        />
    </View>
);

export default CallSummaryCard;
