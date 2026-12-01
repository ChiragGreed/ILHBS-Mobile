import { scanBagTagApi } from "../services/baggageApi";

const useBaggage = () => {

    const scanBagTagHandler = async (tagNumber) => {
        const res =  await scanBagTagApi(tagNumber);
        return res; 
    }

    return { scanBagTagHandler }
}

export default useBaggage;