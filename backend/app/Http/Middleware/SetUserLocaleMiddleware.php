<?php

namespace HiEvents\Http\Middleware;

use Closure;
use HiEvents\Helper\FrontendCookie;
use HiEvents\Services\Application\Locale\LocaleService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\AcceptHeader;

class SetUserLocaleMiddleware
{
    public function __construct(private readonly LocaleService $localeService) {}

    public function handle(Request $request, Closure $next)
    {
        $publicRequest = $request->is('api/public/*');
        $cookie = FrontendCookie::name($publicRequest ? 'public_locale' : 'locale');
        $locale = $this->localeService->resolve($request->header('X-HiEvents-Locale'))
            ?? ($publicRequest ? null : $this->localeService->resolve(Auth::user()?->locale))
            ?? $this->localeService->resolve($request->cookie($cookie))
            ?? $this->localeFromAcceptLanguage($request)
            ?? config('app.locale');
        App::setLocale($locale);

        return $next($request);
    }

    private function localeFromAcceptLanguage(Request $request): ?string
    {
        $choices = AcceptHeader::fromString($request->header('Accept-Language', ''))->all();
        $allowed = array_filter($choices, static fn ($choice) => $choice->getQuality() > 0 && $choice->getQuality() <= 1);

        return $this->localeService->resolvePreferred(array_keys($allowed));
    }
}
