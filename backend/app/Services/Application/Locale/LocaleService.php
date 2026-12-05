<?php

namespace HiEvents\Services\Application\Locale;

use HiEvents\Locale;
use Illuminate\Config\Repository;

class LocaleService
{
    public function __construct(
        private readonly Repository $config,
    ) {}

    public function getLocaleOrDefault(?string $locale): string
    {
        return $this->resolve($locale) ?? $this->config->get('app.fallback_locale');
    }

    public function resolve(?string $locale): ?string
    {
        $normalizedLocale = strtolower(str_replace('_', '-', trim($locale ?? '')));
        if ($normalizedLocale === '') {
            return null;
        }

        $supportedLocales = Locale::getSupportedLocales();
        if (in_array($normalizedLocale, $supportedLocales, true)) {
            return $normalizedLocale;
        }
        $baseLanguage = explode('-', $normalizedLocale)[0];

        foreach ($supportedLocales as $supportedLocale) {
            if (str_starts_with($supportedLocale, $baseLanguage)) {
                return $supportedLocale;
            }
        }

        return null;
    }
}
