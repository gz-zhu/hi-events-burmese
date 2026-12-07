import {Select} from "@mantine/core";
import {availableLocales, dynamicActivateLocale, getClientLocale, getLocaleName, saveLocaleCookie, SupportedLocales} from "../../../locales.ts";
import {t} from "@lingui/macro";
import {IconWorld} from "@tabler/icons-react";
import {useLingui} from "@lingui/react";
import {resolveClientEmbedLocale} from "../../../utilites/embedLocale.ts";
import {resolveLocale} from "../../../utilites/localeResolution.ts";
import {showError} from "../../../utilites/notifications.tsx";
import {WIDGET_PARAM} from "../../../utilites/widgetConfig.ts";

export const LanguageSwitcher = ({checkout = false, publicPage = checkout}: {checkout?: boolean; publicPage?: boolean}) => {
    const {i18n} = useLingui();

    return (
        <>
            <Select
                leftSection={<IconWorld size={15} color={'#ccc'}/>}
                width={180}
                size={'xs'}
                aria-label={t`Language`}
                allowDeselect={false}
                data={availableLocales.map(locale => ({
                    value: locale,
                    label: getLocaleName(locale as SupportedLocales),
                }))}
                value={i18n.locale || getClientLocale()}
                placeholder={t`English`}
                onChange={(value) => {
                    const locale = resolveLocale(value);
                    if (!locale) return;

                    void dynamicActivateLocale(locale, (activated) => {
                        saveLocaleCookie(activated, publicPage);
                        if (publicPage && !checkout) {
                            window.location.reload();
                            return;
                        }
                        if (checkout && resolveClientEmbedLocale()) {
                            const url = new URL(window.location.href);
                            url.searchParams.set(WIDGET_PARAM.locale, activated);
                            window.history.replaceState(window.history.state, "", url);
                        }
                    }).catch(() => showError(t`Something went wrong. Please try again.`));
                }}
            />
        </>
    )
}
