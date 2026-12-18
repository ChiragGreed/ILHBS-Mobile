import { useCallback } from "react";
import { airlineLoginApi, airlineVerifyApi, getMeApi, logoutApi } from "../services/authApi";

const useAuth = () => {
    const airlineLoginHandler = async (username, password) => {
        return airlineLoginApi(username, password);
    }

    const airlineVerifyHandler = async (challangeId, code) => {
        const response = await airlineVerifyApi(challangeId, code);
        if (response) return true;
        else return false;
    }

    const logoutHandler = useCallback(async () => {
        return await logoutApi();
    }, []);

    const getMeHandler = useCallback(async () => {
        const res = await getMeApi();
        return res;
    }, []);

    return { airlineLoginHandler, airlineVerifyHandler, logoutHandler, getMeHandler }
}

export default useAuth;