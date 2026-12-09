import axios from 'axios';

const api = axios.create({
    baseURL: 'https://ilhbs-app.dialit.co.in/api/airline',
    withCredentials: true,
    headers: {
        'Origin': 'https://ilhbs-app.dialit.co.in',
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

export const submitAirlineFormApi = async (formData) => {
    try {

        const response = await api.post('/form', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        console.log("submitAirline Form Respone: ", response.data);
        return response.data;
    }
    catch (error) {
        if (error.response) {
            // The server responded with a status code outside the 2xx range (e.g., 400, 422, 500)
            console.error("Server Error Data:", error.response.data);
            console.error("Status Code:", error.response.status);
            console.error("Headers:", error.response.headers);
        } else if (error.request) {
            // The request was made, but no response was received (e.g., network error, CORS, timeout)
            console.error("No Response Received:", error.request);
        } else {
            // Something happened in setting up the request
            console.error("Request Setup Error:", error.message);
        }

        // Logs the entire raw error object for deep inspection
        console.error("Full Error Object:", error);

        // Re-throw the error so your UI component knows the submission failed
        throw error;

    }
}