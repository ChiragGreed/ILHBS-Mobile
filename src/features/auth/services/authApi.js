import axios from 'axios';

const api = axios.create({
    baseURL: 'http://10.0.2.2:5173/api/auth',
    withCredentials: true,
    headers: {
        'Origin': 'http://localhost:5173',
        'Content-Type': 'application/json',
        'x-calling-app-request': '1'
    }
});

// Inline Login
export const airlineLoginApi = async (username, password) => {
    const response = await api.post('/airline/login', { username, password });
    console.log('login Data', response.data.challengeId);
    return response.data.challengeId;
}

// Inline Verify
export const airlineVerifyApi = async (challengeId, code) => {
    const response = await api.post('/airline/verify', { challengeId, code });
    console.log('verify Data', response);
    return response;
}

// Get Me 
export const getMeApi = async () => {
    try {
        await api.get('/me');
        return true;
    } catch (error) {
        return false;
    }

}