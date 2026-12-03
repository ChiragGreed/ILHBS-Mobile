import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const IMAGE_PICKER_OPTIONS = {
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
};

// Ask the user where they want to select the image from.
const chooseImageSource = () => {
    return new Promise((resolve) => {
        Alert.alert(
            'Attach document',
            'Choose how you want to add the image.',
            [
                {
                    text: 'Take Photo',
                    onPress: () => resolve('camera'),
                },
                {
                    text: 'Choose from Gallery',
                    onPress: () => resolve('gallery'),
                },
                {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => resolve(null),
                },
            ],
            {
                cancelable: true,
                onDismiss: () => resolve(null),
            }
        );
    });
};

// Request permission and open the selected image source.
const openImagePicker = async (source) => {
    const permission = source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
        const permissionName = source === 'camera' ? 'Camera' : 'Gallery';
        Alert.alert('Permission required', `${permissionName} access is required to attach the document. Please enable it in your device settings if permission was previously denied.`);
        return null;
    }

    const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync(IMAGE_PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(IMAGE_PICKER_OPTIONS);

    if (result.canceled || !result.assets?.length) { return null; }

    return result.assets[0];
};

// Convert the Expo asset into a React Native upload-friendly object.
const normalizeImage = (asset) => {
    if (!asset?.uri) {
        throw new Error('Selected image does not have a valid URI.');
    }

    const uriFileName = asset.uri.split('/').pop()?.split('?')[0];

    const name = asset.fileName || uriFileName || `document-${Date.now()}.jpg`;

    const extension = name.split('.').pop()?.toLowerCase();

    const type = asset.mimeType || (extension === 'png' ? 'image/png' : 'image/jpeg');

    return { uri: asset.uri, name, type, };
};

// Main function used by the screens.
export const pickDocumentImage = async () => {
    const source = await chooseImageSource();

    if (!source) { return null; }

    const asset = await openImagePicker(source);

    if (!asset) { return null; }

    return normalizeImage(asset);
};