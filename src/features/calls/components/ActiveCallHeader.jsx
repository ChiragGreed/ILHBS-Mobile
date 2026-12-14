import { Image, Text, View } from 'react-native';
import { styles } from '../screens/styles/ActiveCallScreen';

const ActiveCallHeader = ({ connectionLabel }) => (
    <View style={styles.topBar}>
        <Image
            source={require('@/assets/images/dial-logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
            accessibilityLabel="Delhi Indira Gandhi International Airport"
        />

        <View
            style={styles.liveConnectionPill}
            accessibilityRole="text"
            accessibilityLabel={connectionLabel}
        >
            <View style={styles.liveConnectionDot} />
            <Text style={styles.liveConnectionText} numberOfLines={1}>
                {connectionLabel}
            </Text>
        </View>
    </View>
);

export default ActiveCallHeader;
