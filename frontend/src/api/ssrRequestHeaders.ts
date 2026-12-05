import {InternalAxiosRequestConfig} from "axios";
import {isSsr} from "../utilites/helpers.ts";
import {getClientLocale} from "../locales.ts";
import {getSsrRequestContext} from "../utilites/ssrRequestContext.ts";

export const applySsrRequestHeaders = (config: InternalAxiosRequestConfig) => {
    if (!isSsr()) {
        config.headers.set("X-HiEvents-Locale", getClientLocale());
        return config;
    }

    const context = getSsrRequestContext();

    if (context?.locale) config.headers.set("X-HiEvents-Locale", context.locale);

    if (context?.authToken) {
        config.headers.set('Authorization', `Bearer ${context.authToken}`);
    } else {
        config.headers.delete('Authorization');
    }

    Object.entries(context?.backendHeaders ?? {}).forEach(([name, value]) => {
        config.headers.set(name, value);
    });

    return config;
};
