<?php

declare(strict_types=1);

namespace Tests\Unit\Services\Application\Locale;

use Carbon\Carbon;
use HiEvents\Helper\DateHelper;
use HiEvents\Services\Application\Locale\LocaleService;
use Illuminate\Config\Repository;
use IntlDateFormatter;
use Tests\TestCase;

class LocaleServiceTest extends TestCase
{
    public function test_it_recognizes_burmese_aliases_and_preserves_existing_locales(): void
    {
        $service = new LocaleService(new Repository(['app' => ['fallback_locale' => 'en']]));

        foreach (['my', 'my-MM', 'MY_mm', ' my-mm '] as $tag) {
            self::assertSame('my', $service->resolve($tag));
        }

        self::assertSame('ja', $service->resolve('ja-JP'));
        self::assertSame('zh-hk', $service->resolve('zh-HK'));
        self::assertSame('pt-br', $service->resolve('pt_BR'));
    }

    public function test_browser_locale_selection_skips_unsupported_tags_and_distinguishes_chinese_scripts(): void
    {
        $service = new LocaleService(new Repository(['app' => ['fallback_locale' => 'en']]));

        foreach (['zh', 'zh-CN', 'zh-SG', 'zh-Hans-HK'] as $tag) {
            self::assertSame('zh-cn', $service->resolve($tag));
        }

        foreach (['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant'] as $tag) {
            self::assertSame('zh-hk', $service->resolve($tag));
        }

        self::assertSame('se', $service->resolve('sv-SE'));
        self::assertSame('my', $service->resolvePreferred(['zz-ZZ', 'my-MM', 'en-US']));
        self::assertNull($service->resolvePreferred(['m', 'xx-YY', '*']));
    }

    public function test_it_retains_an_english_fallback_after_activating_burmese(): void
    {
        $service = new LocaleService(new Repository(['app' => ['locale' => 'my', 'fallback_locale' => 'en']]));

        self::assertNull($service->resolve('xx-YY'));
        self::assertSame('en', $service->getLocaleOrDefault('xx-YY'));
        self::assertSame('en', $service->getLocaleOrDefault(null));
    }

    public function test_burmese_formatting_preserves_the_event_timezone(): void
    {
        $date = Carbon::parse('2026-12-05T12:30:00Z')->setTimezone('Asia/Tokyo');

        self::assertSame('9:30 PM', DateHelper::formatForLocale($date, 'g:i A', IntlDateFormatter::NONE, IntlDateFormatter::SHORT, 'en'));
        self::assertSame('၂၁:၃၀', DateHelper::formatForLocale($date, 'g:i A', IntlDateFormatter::NONE, IntlDateFormatter::SHORT, 'my'));
        self::assertSame('2026-12-05T21:30:00+09:00', $date->toIso8601String());
    }
}
