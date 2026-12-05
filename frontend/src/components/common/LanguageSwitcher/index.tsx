import {Select} from "@mantine/core";
import {availableLocales, dynamicActivateLocale, getClientLocale, getLocaleName, SupportedLocales} from "../../../locales.ts";
import {t} from "@lingui/macro";
import {IconWorld} from "@tabler/icons-react";
import {useLingui} from "@lingui/react";
import {resolveClientEmbedLocale} from "../../../utilites/embedLocale.ts";
import {WIDGET_PARAM} from "../../../utilites/widgetConfig.ts";

export const LanguageSwitcher = ({checkout = false}: {checkout?: boolean}) => {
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
                    if (!value) return;
                    document.cookie = `locale=${value};path=/;max-age=31536000`;
                    const url = new URL(window.location.href);
                    if (checkout) {
                        if (resolveClientEmbedLocale()) {
                            url.searchParams.set(WIDGET_PARAM.locale, value);
                            window.history.replaceState(window.history.state, "", url);
                        }
                        void dynamicActivateLocale(value);
                    } else {
                        window.location.assign(url);
                    }
                }}
            />
        </>
    )
}
