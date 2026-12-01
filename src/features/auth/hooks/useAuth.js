import { airlineLoginApi, airlineVerifyApi, getMeApi } from "../services/authApi";

const useAuth = () => {
    const airlineLoginHandler = async (username, password) => {
        return airlineLoginApi(username, password);
    }

    const airlineVerifyHandler = async (challangeId, code) => {
        const response = await airlineVerifyApi(challangeId, code);
        if (response) return true;
        else return false;
    }

    const getMeHandler = async () => {
        const response = await getMeApi();
        console.log("GetMeHandler ", response.data);
        return response.data;
    }

    return { airlineLoginHandler, airlineVerifyHandler, getMeHandler }
}

export default useAuth;