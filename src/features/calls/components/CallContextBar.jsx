import { Text, View } from 'react-native';
import { styles } from '../screens/styles/ActiveCallScreen';

const formatCallDuration = (totalSeconds) => {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
};

const CallContextBar = ({ resolvedCaller, isCallStarted, callDurationSeconds, isEndedCall }) => (
    <View style={styles.contextBar}>
        <View style={styles.contextLeft}>
            <Text style={styles.contextAppLabel}>VR APP</Text>
            <Text style={styles.contextSeparator} accessible={false}>•</Text>
            <Text style={styles.contextCallerLabel}>Caller: {resolvedCaller}</Text>
        </View>
        {isCallStarted ? (
            <Text style={styles.callDurationText}>
                {formatCallDuration(callDurationSeconds)}
            </Text>
        ) : (
            <Text style={styles.contextStateLabel}>
                {isEndedCall ? 'Outcall ended' : 'Outcall status'}
            </Text>
        )}
    </View>
);

export default CallContextBar;
