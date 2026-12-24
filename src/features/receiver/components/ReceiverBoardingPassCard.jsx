import { Image, Text, TouchableOpacity, View } from 'react-native';
import { styles } from '../screens/styles/ReceiverCallScreen';

const ReceiverBoardingPassCard = ({ boardingPassUri, isExpanded, onToggleExpand }) => (
    <View
        style={[styles.card, styles.detailsActionCard]}
        accessibilityLabel="Boarding pass"
    >
        <View style={styles.sectionCardHeader}>
            <Text style={styles.sectionCardTitle}>Boarding pass</Text>

            <TouchableOpacity
                style={styles.boardingPassToggleBtn}
                onPress={onToggleExpand}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={
                    isExpanded
                        ? 'Minimize boarding pass preview'
                        : 'Maximize boarding pass preview'
                }
            >
                <Text style={styles.boardingPassToggleBtnText}>
                    {isExpanded ? 'Minimize' : 'Maximize'}
                </Text>
            </TouchableOpacity>
        </View>

        <View style={styles.boardingPassFrame}>
            {boardingPassUri ? (
                <Image
                    source={{ uri: boardingPassUri }}
                    style={
                        isExpanded
                            ? styles.boardingPassImageExpanded
                            : styles.boardingPassImage
                    }
                    resizeMode="contain"
                    accessibilityLabel="Passenger boarding pass preview"
                />
            ) : (
                <View style={styles.boardingPassEmptyState}>
                    <Text style={styles.boardingPassEmptyText}>
                        Boarding pass preview unavailable
                    </Text>
                </View>
            )}
        </View>
    </View>
);

export default ReceiverBoardingPassCard;
