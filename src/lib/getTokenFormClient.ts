
import { authClient } from './auth-client';

const getTokenFormClient = async () => {
    const { data, error } = await authClient.token();
    const token = data?.token;
    if(error){
        console.log(error);
    }
    else{
        console.log(token)
    }
    return token;

};

export default getTokenFormClient;