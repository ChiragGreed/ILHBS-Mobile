import axios from 'axios';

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