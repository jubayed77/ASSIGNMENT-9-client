import { authClient } from "./auth-client";

const getTokenFormClient = async (): Promise<string | null> => {
  if (typeof window === "undefined") return null;

  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) return null;
    return data.token;
  } catch {
    return null;
  }
};

export default getTokenFormClient;
