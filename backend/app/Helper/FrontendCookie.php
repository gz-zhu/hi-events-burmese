<?php

namespace HiEvents\Helper;

final class FrontendCookie
{
    public static function name(string $name, bool $loopbackOnly = false): string
    {
        $frontend = parse_url(config('app.frontend_url') ?? '');
        $host = strtolower($frontend['host'] ?? '');
        if ($loopbackOnly && ! in_array($host, ['localhost', '127.0.0.1', '[::1]'], true)) {
            return $name;
        }

        $port = $frontend['port'] ?? null;
        $defaultPort = ($frontend['scheme'] ?? null) === 'https' ? 443 : 80;

        return $port !== null && $port !== $defaultPort ? "{$name}_{$port}" : $name;
    }

    public static function auth(): string
    {
        return self::name('token', loopbackOnly: true);
    }
}
