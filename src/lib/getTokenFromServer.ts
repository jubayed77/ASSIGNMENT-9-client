
import { auth } from "./auth";
import { headers } from "next/headers";
export const getTokenFromServer = async ()=> {
    const jwtToken = await auth.api.getToken({
        headers: await headers(),
    });
    return jwtToken.token;
}
