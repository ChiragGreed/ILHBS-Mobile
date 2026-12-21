import { useCallback } from "react";
import { airlineLoginApi, airlineVerifyApi, getCurrentIdentityApi, getMeApi, getReceiverAuthStatusApi, logoutApi, receiverLoginApi } from "../services/authApi";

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

    const getReceiverAuthStatusHandler = useCallback(async () => {
        const res = getReceiverAuthStatusApi();
        return res;
    }, []);

    const getCurrentIdentityHandler = useCallback(async () => {
        const res = getCurrentIdentityApi();
        return res;
    }, []);

    const receiverLoginHandler = useCallback(async (username, password) => {
        const res = receiverLoginApi(username, password);
        return res;
    }, []);

    return { airlineLoginHandler, airlineVerifyHandler, logoutHandler, getMeHandler, getReceiverAuthStatusHandler, getCurrentIdentityHandler, receiverLoginHandler }
}

export default useAuth;