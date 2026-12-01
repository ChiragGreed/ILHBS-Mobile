import { useCallback } from "react";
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

    const getMeHandler = useCallback(async () => {
        const res = await getMeApi();
        return res; 
    }, []);

    return { airlineLoginHandler, airlineVerifyHandler, getMeHandler }
}

export default useAuth;