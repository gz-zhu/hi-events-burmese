import {useGetMe} from "./queries/useGetMe.ts";
import {useEffect} from "react";
import {dynamicActivateLocale, getClientLocale, getLocaleCookie} from "./locales.ts";
import {resolveClientEmbedLocale} from "./utilites/embedLocale.ts";

export const StartupChecks = () => {
    const {data} = useGetMe();
    const locale = data?.locale;

    useEffect(() => {
        if (locale && !getLocaleCookie() && !resolveClientEmbedLocale() && locale !== getClientLocale()) {
            void dynamicActivateLocale(locale);
        }
    }, [locale]);

    return null;
};
