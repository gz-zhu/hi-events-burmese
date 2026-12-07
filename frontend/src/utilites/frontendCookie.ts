import {getConfig} from "./config.ts";

export const getFrontendCookieName = (name: string, loopbackOnly = false): string => {
    const url = getConfig("VITE_FRONTEND_URL");
    if (!url) return name;

    const {hostname, port} = new URL(url);
    if (loopbackOnly && !["localhost", "127.0.0.1", "[::1]"].includes(hostname)) return name;
    return port ? `${name}_${port}` : name;
};

export const getAuthCookieName = (): string => getFrontendCookieName("token", true);
