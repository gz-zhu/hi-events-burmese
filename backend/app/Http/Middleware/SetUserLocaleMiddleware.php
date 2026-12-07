<?php

namespace HiEvents\Http\Middleware;

use Closure;
use HiEvents\DomainObjects\UserDomainObject;
use HiEvents\Services\Application\Locale\LocaleService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Auth;

class SetUserLocaleMiddleware
{
    public function __construct(private readonly LocaleService $localeService) {}

    public function handle(Request $request, Closure $next)
    {
        $this->setLocale($request);

        return $next($request);
    }

    protected function setLocale(Request $request): void
    {
        $locale = $this->localeService->resolve($request->header('X-HiEvents-Locale'));
        if ($locale !== null) {
            App::setLocale($locale);

            return;
        }

        if ($this->setLocaleFromCookie($request)) {
            return;
        }

        if ($this->setLocaleFromUser()) {
            return;
        }

        App::setLocale(config('app.locale'));
    }

    protected function setLocaleFromCookie(Request $request): bool
    {
        $frontend = parse_url(config('app.frontend_url'));
        $port = $frontend['port'] ?? null;
        $defaultPort = ($frontend['scheme'] ?? null) === 'https' ? 443 : 80;
        $cookie = $port !== null && $port !== $defaultPort ? "locale_{$port}" : 'locale';

        if ($locale = $request->cookie($cookie)) {
            App::setLocale($this->localeService->getLocaleOrDefault($locale));

            return true;
        }

        return false;
    }

    protected function setLocaleFromUser(): bool
    {
        if (Auth::check()) {
            $user = UserDomainObject::hydrateFromModel(Auth::user());
            App::setLocale($this->localeService->getLocaleOrDefault($user->getLocale()));

            return true;
        }

        return false;
    }
}
