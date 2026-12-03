import { scanBagTagApi, submitAirlineFormApi } from "../services/baggageApi";

const useBaggage = () => {

    const scanBagTagHandler = async (tagNumber) => {
        const res = await scanBagTagApi(tagNumber);
        return res;
    }

    const submitAirlineFormHandler = async (formData) => {

        const res = await submitAirlineFormApi(formData);
        return res;
    }

    return { scanBagTagHandler, submitAirlineFormHandler }
}

export default useBaggage;