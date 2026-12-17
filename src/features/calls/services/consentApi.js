import axios from 'axios';

const api = axios.create({
    baseURL: 'https://ilhbs-app.dialit.co.in/api/airline',
    withCredentials: true,
    headers: {
        Origin: 'https://ilhbs-app.dialit.co.in',
        'Content-Type': 'application/json',
        'x-calling-app-request': '1',
    },
});

// Get pending passenger consents for the active call.
export const getPendingConsents = async (callId) => {
    if (!callId) {
        throw new Error('Active call ID is missing.');
    }

    const response = await api.get('/consents/pending', { params: { callId } });

    if (!Array.isArray(response.data)) {
        throw new Error('Invalid pending consent response.');
    }

    return response.data;
};

// Accept a pending passenger consent.
export const acceptConsent = async (consentId) => {
    if (!consentId) {
        throw new Error('Consent ID is missing.');
    }

    const response = await api.post(`/consents/${encodeURIComponent(consentId)}/accept`, {});

    return response.data;
};