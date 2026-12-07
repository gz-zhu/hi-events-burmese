export const defaultLocale = "en";
const supportedLocales = ["en", "de", "fr", "it", "nl", "pt", "es", "zh-cn", "zh-hk", "pt-br", "vi", "tr", "hu", "pl", "se", "sk", "el", "ko", "ja", "fi", "cs", "my"] as const;
export type SupportedLocales = typeof supportedLocales[number];
export const availableLocales: string[] = [...supportedLocales];

export const resolveLocale = (locale?: string | null): SupportedLocales | undefined => {
    const code = locale?.trim().toLowerCase().replaceAll("_", "-");
    if (!code || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(code)) return undefined;

    const exact = supportedLocales.find(supported => supported === code);
    if (exact) return exact;

    const [language, ...subtags] = code.split("-");
    if (language === "zh") {
        if (subtags.includes("hans")) return "zh-cn";
        if (subtags.includes("hant") || subtags.some(tag => ["tw", "hk", "mo"].includes(tag))) return "zh-hk";
        return "zh-cn";
    }
    if (language === "sv") return "se";

    return supportedLocales.find(supported => supported === language);
};

export const resolvePreferredLocale = (locales: readonly string[]): SupportedLocales | undefined => {
    for (const locale of locales) {
        const supported = resolveLocale(locale);
        if (supported) return supported;
    }
    return undefined;
};

export const resolveAcceptLanguage = (header?: string): SupportedLocales | undefined => {
    const ordered = (header ?? "").split(",")
        .map(part => {
            const [locale, ...params] = part.trim().split(";");
            const weight = params.find(param => /^\s*q\s*=/i.test(param));
            const quality = weight === undefined ? 1 : Number(weight.split("=")[1]);
            return {locale, quality};
        })
        .filter(({quality}) => quality > 0 && quality <= 1)
        .sort((first, second) => second.quality - first.quality);

    return resolvePreferredLocale(ordered.map(({locale}) => locale));
};

export const isPublicLocalePath = (path: string): boolean =>
    /^\/(?:events|e|event|widget|checkout|product|order|check-in)(?:\/|$)/.test(path)
    && !/^\/event\/[^/]+\/preview(?:\/|$)/.test(path);
