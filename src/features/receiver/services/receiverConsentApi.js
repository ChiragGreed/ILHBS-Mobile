import axios from 'axios';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const api = axios.create({
    baseURL: 'https://ilhbs-app.dialit.co.in/api',
    withCredentials: true,
    headers: {
        Origin: 'https://ilhbs-app.dialit.co.in',
        'Content-Type': 'application/json',
        'x-calling-app-request': '1',
    },
});

export const CONSENT_TYPES = { DISPOSE: 'disposeConsent', HANDOVER: 'handoverConsent', CLEAR: 'clearConsent' };

// Submit a passenger consent from the active receiver call.
export const submitReceiverConsents = async (callId, consentTypes) => {
    if (!callId) {
        throw new Error('Active call ID is missing.');
    }

    const response = await api.post('/receiver/consents', { requestId: uuidv4(), callId, consentTypes });

    if (!Array.isArray(response.data)) {
        throw new Error('Invalid consent submission response.');
    }

    return response.data;
};

// Retrieve consents accepted by the Airline caller.
export const getAcceptedReceiverConsents = async (callId) => {
    if (!callId) {
        throw new Error('Active call ID is missing.');
    }

    const response = await api.get('/receiver/consents/accepted', { params: { callId } });

    if (!Array.isArray(response.data)) {
        throw new Error('Invalid accepted consent response.');
    }

    return response.data;
};