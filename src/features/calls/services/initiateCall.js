import 'react-native-get-random-values';
import { getSignalingSocket } from './signalingService';
import { signalingRequest } from '../utils/signalingRequest';
import { v4 as uuidv4 } from 'uuid';

const pendingRequests = new Map();

const createRequestId = () => uuidv4();;

export const initiateCall = async (bagDetails) => {
    console.log("bagDetails:", bagDetails);
    const socket = getSignalingSocket();

    if (!socket?.connected) {
        throw new Error('Signaling server is not connected.');
    }

    const scannedBagTag = String(bagDetails?.scannedBagTag ?? '').trim();

    if (!scannedBagTag) {
        throw new Error('Original scanned baggage tag is missing.');
    }

    let requestId = pendingRequests.get(scannedBagTag);

    if (!requestId) {
        requestId = createRequestId();
        pendingRequests.set(scannedBagTag, requestId);
    }

    const payload = {
        requestId,
        bagTag: scannedBagTag,
        callReference: scannedBagTag,
    };

    try {
        const result = await signalingRequest(
            socket,
            'call:initiate',
            payload
        );

        pendingRequests.delete(scannedBagTag);

        return result;
    } catch (error) {
        throw error;
    }
};
