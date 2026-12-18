import { Animated, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, PhoneCallIcon, PhoneOffIcon, styles } from '../screens/styles/ActiveCallScreen';

export const CallStatusAction = ({
    isCallStarted,
    isEndedCall,
    isCancelling,
    canCancel,
    handleCancelPress,
    handleEndCallPress,
    onReturnToBagScan,
}) => (
    isEndedCall ? (
        <TouchableOpacity
            style={styles.returnToBagScanButton}
            onPress={onReturnToBagScan}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Return to Bag Scan"
        >
            <Text style={styles.returnToBagScanButtonText}>Return to Bag Scan</Text>
        </TouchableOpacity>
    ) : isCallStarted ? (
        <TouchableOpacity
            style={styles.endCallButton}
            onPress={handleEndCallPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="End call"
        >
            <PhoneOffIcon color={COLORS.errorText} size={17} />
            <Text style={styles.endCallButtonText}>End call</Text>
        </TouchableOpacity>
    ) : (
        <TouchableOpacity
            style={[
                styles.cancelButton,
                (!canCancel || isCancelling) && styles.cancelButtonDisabled,
            ]}
            onPress={handleCancelPress}
            disabled={!canCancel || isCancelling}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Cancel call"
        >
            <PhoneOffIcon color={COLORS.errorText} size={17} />
            <Text style={styles.cancelButtonText}>
                {isCancelling ? 'Cancelling...' : 'Cancel call'}
            </Text>
        </TouchableOpacity>
    )
);

const WaitingCallStage = ({
    isRinging,
    isQueued,
    queuePosition,
    pulseOpacity,
    pulseScale,
    stageTitle,
    stageSubtitle,
    countdownLabel,
    getDotStyle,
    dot1Anim,
    dot2Anim,
    dot3Anim,
}) => (
    <View style={styles.stageCard} accessibilityLabel="Call waiting status">
        <View style={styles.phoneBadgeWrapper}>
            {isRinging ? (
                <Animated.View
                    pointerEvents="none"
                    style={[
                        styles.pulseRing,
                        {
                            opacity: pulseOpacity,
                            transform: [{ scale: pulseScale }],
                        },
                    ]}
                />
            ) : null}

            <View style={styles.phoneCircle}>
                <PhoneCallIcon
                    color={isRinging ? COLORS.callAmber : COLORS.textPlaceholder}
                    size={30}
                />
            </View>
        </View>

        <View style={styles.stageTextGroup}>
            <Text style={styles.stageTitle}>{stageTitle}</Text>
            <Text style={styles.stageSubtitle}>{stageSubtitle}</Text>
        </View>

        <View style={styles.countdownSection}>
            {isQueued ? (
                <View style={styles.countdownPill}>
                    <Text style={styles.countdownText}>
                        {Number.isInteger(queuePosition) && queuePosition > 0
                            ? `Queue position: ${queuePosition}`
                            : 'Finding your queue position...'}
                    </Text>
                </View>
            ) : (
                <View style={styles.countdownPill}>
                    <Text style={styles.countdownText}>
                        {countdownLabel}
                    </Text>
                </View>
            )}

            {isRinging ? (
                <View style={styles.waitingDotsRow} accessibilityElementsHidden>
                    <Animated.View style={[styles.waitingDot, styles.waitingDotAccent, getDotStyle(dot1Anim)]} />
                    <Animated.View style={[styles.waitingDot, styles.waitingDotMuted, getDotStyle(dot2Anim)]} />
                    <Animated.View style={[styles.waitingDot, styles.waitingDotMuted, getDotStyle(dot3Anim)]} />
                </View>
            ) : null}
        </View>
    </View>
);

export default WaitingCallStage;
