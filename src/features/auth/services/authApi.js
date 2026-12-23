import axios from 'axios';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const api = axios.create({
    baseURL: 'https://ilhbs-app.dialit.co.in/api/auth',
    withCredentials: true,
    headers: {
        'Origin': 'https://ilhbs-app.dialit.co.in',
        'Content-Type': 'application/json',
        'x-calling-app-request': '1'
    }
});

// Inline Login
export const airlineLoginApi = async (username, password) => {

    try {
        const response = await api.post('/airline/login', { username, password });
        console.log('login Data', response.data.challengeId);
        return response.data.challengeId;
    } catch (error) {
        if (error.response) {
            // The server responded with a status code outside the 2xx range
            console.error('Full Error Response:', error.response);
            console.error('Error Data:', error.response.data);
            console.error('Status Code:', error.response.status);
        } else if (error.request) {
            // The request was made, but no response was received (e.g., network error)
            console.error('No Response Received:', error.request);
        } else {
            // Something happened in setting up the request
            console.error('Request Setup Error:', error.message);
        }

        // Re-throw the error or its data so the calling function knows it failed
        throw error.response?.data || error;

    }
}

// Inline Verify
export const airlineVerifyApi = async (challengeId, code) => {
    const response = await api.post('/airline/verify', { challengeId, code });
    console.log('verify Data', response);
    return response;
}

// Inline Logout
export const logoutApi = async () => {
    const response = await api.post('/logout', {});
    return response.status === 204;
};


// Get Me 
export const getMeApi = async () => {
    try {
        await api.get('/me');
        return true;
    } catch (error) {
        return false;
    }

}

//------------------------------------------------------------//

// Inline receiver login.
export const receiverLoginApi = async (username, password) => {
    const response = await api.post('/staff/login', { username: username.trim(), password });

    const identity = response.data;

    if (identity?.role !== 'RECEIVER') {
        throw new Error('This account is not authorized as an Inline receiver.');
    }

    if (!identity.assignedReceiverId || !identity.authorizedReceiverIds?.includes(identity.assignedReceiverId)) {
        throw new Error('No valid receiver endpoint is assigned to this account. Contact your administrator.');
    }

    return identity;
};

// Check whether receiver authentication is configured.
export const getReceiverAuthStatusApi = async () => {
    const response = await api.get('/status');
    return response.data;
};

// Get the currently authenticated identity.
export const getCurrentIdentityApi = async () => {
    try {
        const response = await api.get('/me');
        return response.data;
    } catch (error) {
        if (error.response?.status === 401) { return null; }
        throw error;
    }
};

export const refreshCallSessionApi = async (callId) => {
    const callsApi = axios.create({
        baseURL: 'https://ilhbs-app.dialit.co.in/api/calls',
        withCredentials: true,
        headers: {
            'Origin': 'https://ilhbs-app.dialit.co.in',
            'Content-Type': 'application/json',
            'x-calling-app-request': '1'
        }
    });

    const response = await callsApi.post(
        `/${encodeURIComponent(callId)}/session/refresh`,
        { requestId: uuidv4() }
    );
    return response.data;
};
