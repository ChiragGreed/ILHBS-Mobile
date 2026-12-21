import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { File } from 'expo-file-system';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const TARGET_IMAGE_SIZE = 4.5 * 1024 * 1024; // Leave some margin

const IMAGE_PICKER_OPTIONS = {
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
};

// Compression profiles. Each attempt starts from the original image.
const COMPRESSION_PROFILES = [
    { maxDimension: 2500, quality: 0.82 },
    { maxDimension: 2200, quality: 0.78 },
    { maxDimension: 2000, quality: 0.72 },
    { maxDimension: 1800, quality: 0.66 },
    { maxDimension: 1600, quality: 0.60 },
];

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

// Create an upload-friendly JPEG object after compression.
const normalizeCompressedImage = (asset, compressedUri) => {
    const originalName = asset.fileName ||
        asset.uri.split('/').pop()?.split('?')[0] ||
        `document-${Date.now()}`;

    const baseName = originalName.replace(/\.[^.]+$/, '') || 'document';

    return { uri: compressedUri, name: `${baseName}.jpg`, type: 'image/jpeg' };
};

// Check original size and compress only when it exceeds 5 MB.
const compressImageIfNeeded = async (asset) => {
    const originalSize = asset.fileSize > 0 ? asset.fileSize : new File(asset.uri).size;

    if (!Number.isFinite(originalSize) || originalSize <= 0) {
        throw new Error('Unable to determine the selected image size.');
    }

    // Keep the original image if it is already within the limit.
    if (originalSize <= MAX_IMAGE_SIZE) { return normalizeImage(asset); }

    console.log(`Image is ${(originalSize / (1024 * 1024)).toFixed(2)} MB. Compressing...`);

    let smallestResult = null;
    let smallestSize = Infinity;

    for (const profile of COMPRESSION_PROFILES) {
        const context = ImageManipulator.ImageManipulator.manipulate(
            asset.uri,
            {
                maxWidth: profile.maxDimension,
                maxHeight: profile.maxDimension,
            }
        );

        const renderedImage = await context.renderAsync();

        const result = await renderedImage.saveAsync({
            format: ImageManipulator.SaveFormat.JPEG,
            compress: profile.quality,
        });

        const compressedSize = new File(result.uri).size;

        if (compressedSize > 0 && compressedSize < smallestSize) {
            smallestResult = result;
            smallestSize = compressedSize;
        }

        // Stop once we reach the target size.
        if (compressedSize > 0 && compressedSize <= TARGET_IMAGE_SIZE) {
            console.log(`Image compressed to ${(compressedSize / (1024 * 1024)).toFixed(2)} MB`);
            return normalizeCompressedImage(asset, result.uri);
        }
    }

    // Never silently upload an image exceeding the 5 MB limit.
    if (!smallestResult || smallestSize > MAX_IMAGE_SIZE) {
        throw new Error('Unable to compress this image below 5 MB while preserving sufficient quality. Please choose a smaller image.');
    }

    console.log(`Image compressed to ${(smallestSize / (1024 * 1024)).toFixed(2)} MB`);

    return normalizeCompressedImage(asset, smallestResult.uri);
};

// Main function used by the screens.
export const pickDocumentImage = async () => {
    const source = await chooseImageSource();

    if (!source) { return null; }

    const asset = await openImagePicker(source);

    if (!asset) { return null; }

    return compressImageIfNeeded(asset);
};