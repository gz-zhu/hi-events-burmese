<?php

namespace HiEvents\Helper;

use Carbon\Carbon;
use Carbon\CarbonInterface;
use IntlDateFormatter;

class DateHelper
{
    public static function convertToUTC(string $eventDate, string $userTimezone): string
    {
        return Carbon::parse($eventDate, $userTimezone)
            ->setTimezone('UTC')
            ->toString();
    }

    public static function convertFromUTC(string $eventDate, string $userTimezone): string
    {
        return Carbon::parse($eventDate, 'UTC')
            ->setTimezone($userTimezone)
            ->toString();
    }

    public static function formatForLocale(
        CarbonInterface $date,
        string $format,
        int $dateStyle,
        int $timeStyle,
        ?string $locale = null,
    ): string {
        if (($locale ?? app()->getLocale()) === 'my') {
            $formatter = new IntlDateFormatter('my-MM', $dateStyle, $timeStyle, $date->getTimezone());

            return $formatter->format($date) ?: $date->format($format);
        }

        return $date->format($format);
    }

    public static function formatIsoForLocale(CarbonInterface $date, string $format, bool $includeTimezone = false): string
    {
        if (app()->getLocale() === 'my') {
            $dateText = self::formatForLocale($date, 'D, M j, Y H:i', IntlDateFormatter::LONG, IntlDateFormatter::SHORT);

            return $includeTimezone ? $dateText.' ('.$date->format('T').')' : $dateText;
        }

        return $date->isoFormat($format);
    }

    public static function utcDateIsPast(string $eventDate): bool
    {
        return Carbon::parse($eventDate, 'UTC')->isPast();
    }

    public static function utcDateIsFuture(string $eventDate): bool
    {
        return Carbon::parse($eventDate, 'UTC')->isFuture();
    }
}
