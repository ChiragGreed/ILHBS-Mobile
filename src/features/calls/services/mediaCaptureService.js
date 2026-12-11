import { mediaDevices } from 'react-native-webrtc';

export const captureCallMedia = async () => {
    try {
        return await mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
            },
            video: {
                width: 1280,
                height: 720,
                frameRate: 24,
            },
        });
    } catch (error) {
        console.error('Media capture failed:', error);
        throw error;
    }
};

export const stopMediaStream = (stream) => {
    if (!stream) return;

    stream.getTracks().forEach((track) => {
        track.stop();
    });
};