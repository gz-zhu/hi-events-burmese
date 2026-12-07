import {useGetMe} from "./queries/useGetMe.ts";
import {useEffect} from "react";
import {dynamicActivateLocale, getClientLocale} from "./locales.ts";
import {isPublicLocalePath, resolveLocale} from "./utilites/localeResolution.ts";

export const StartupChecks = () => {
    const hasServerLocale = typeof window !== "undefined" && !!window.__SSR_LOCALE__;
    const {data} = useGetMe();
    const locale = resolveLocale(data?.locale);

    useEffect(() => {
        if (!hasServerLocale && locale && !isPublicLocalePath(window.location.pathname) && locale !== getClientLocale()) {
            void dynamicActivateLocale(locale);
        }
    }, [hasServerLocale, locale]);

    return null;
};
