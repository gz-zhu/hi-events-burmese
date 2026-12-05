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

        $this->setLocaleFromAcceptLanguage($request);
    }

    protected function setLocaleFromCookie(Request $request): bool
    {
        if ($locale = $request->cookie('locale')) {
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

    protected function setLocaleFromAcceptLanguage(Request $request): bool
    {
        if ($request->hasHeader('Accept-Language')) {
            App::setLocale($this->localeService->getLocaleOrDefault($request->getPreferredLanguage()));

            return true;
        }

        return false;
    }
}
