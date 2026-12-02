import axios from 'axios';

const api = axios.create({
    baseURL: 'http://10.0.2.2:5173/api/airline',
    withCredentials: true,
    headers: {
        'Origin': 'http://localhost:5173',
        'Content-Type': 'application/json',
        'x-calling-app-request': '1'
    }
});

// BagTag Scan
export const scanBagTagApi = async (tagNumber) => {
    const response = await api.post('/scanBagtag', { tagNumber });
    await console.log("response:", response.data);
    return response.data;
}