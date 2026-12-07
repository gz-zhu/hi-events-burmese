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

    public function resolvePreferred(array $locales): ?string
    {
        foreach ($locales as $locale) {
            $supported = $this->resolve($locale);
            if ($supported !== null) {
                return $supported;
            }
        }

        return null;
    }

    public function resolve(?string $locale): ?string
    {
        $normalized = strtolower(str_replace('_', '-', trim($locale ?? '')));
        if (! preg_match('/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/', $normalized)) {
            return null;
        }

        $supported = Locale::getSupportedLocales();
        if (in_array($normalized, $supported, true)) {
            return $normalized;
        }

        $subtags = explode('-', $normalized);
        $language = array_shift($subtags);
        if ($language === 'zh') {
            if (in_array('hans', $subtags, true)) {
                return 'zh-cn';
            }

            return in_array('hant', $subtags, true) || array_intersect($subtags, ['tw', 'hk', 'mo'])
                ? 'zh-hk'
                : 'zh-cn';
        }

        $language = $language === 'sv' ? 'se' : $language;

        return in_array($language, $supported, true) ? $language : null;
    }
}
