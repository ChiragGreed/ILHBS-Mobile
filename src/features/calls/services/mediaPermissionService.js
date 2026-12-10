import { Camera } from 'expo-camera';
import { AudioModule } from 'expo-audio';

export const requestMediaPermissions = async () => {
    const cameraPermission = await Camera.requestCameraPermissionsAsync();
    const microphonePermission = await AudioModule.requestRecordingPermissionsAsync();

    return {
        cameraGranted: cameraPermission.granted,
        microphoneGranted: microphonePermission.granted,
        allGranted: cameraPermission.granted && microphonePermission.granted,
    };
};

export const checkMediaPermissions = async () => {
    const cameraPermission = await Camera.getCameraPermissionsAsync();
    const microphonePermission = await AudioModule.getRecordingPermissionsAsync();

    return {
        cameraGranted: cameraPermission.granted,
        microphoneGranted: microphonePermission.granted,
        allGranted: cameraPermission.granted && microphonePermission.granted,
    };
};