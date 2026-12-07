<?php

namespace Tests\Feature\Http\Middleware;

use HiEvents\Helper\FrontendCookie;
use HiEvents\Http\Middleware\SetUserLocaleMiddleware;
use HiEvents\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class SetUserLocaleMiddlewareTest extends TestCase
{
    public function test_it_selects_the_first_supported_browser_language_by_quality(): void
    {
        config(['app.frontend_url' => 'http://localhost:8123', 'app.locale' => 'en']);
        $request = Request::create('/api/auth/login', cookies: ['locale_8123' => 'not-valid-locale'], server: [
            'HTTP_ACCEPT_LANGUAGE' => 'zz-ZZ, ja-JP;q=0.4, my-MM;q=0.9, en-US;q=0',
        ]);

        self::assertSame('my', $this->localeFor($request));
    }

    public function test_public_and_administrative_requests_have_separate_priorities(): void
    {
        config(['app.frontend_url' => 'http://localhost:8123']);
        Auth::shouldReceive('user')->once()->andReturn(new User(['locale' => 'ja']));
        $cookies = ['locale_8123' => 'my', 'public_locale_8123' => 'zh-hk'];

        self::assertSame('ja', $this->localeFor(Request::create('/api/users/me', cookies: $cookies)));
        self::assertSame('zh-hk', $this->localeFor(Request::create('/api/public/events/example', cookies: $cookies)));
    }

    public function test_auth_cookie_scope_preserves_the_default_name_on_external_domains(): void
    {
        config(['app.frontend_url' => 'http://localhost:8123']);
        self::assertSame('token_8123', FrontendCookie::auth());
        config(['app.frontend_url' => 'http://localhost:8125']);
        self::assertSame('token_8125', FrontendCookie::auth());
        config(['app.frontend_url' => 'https://tickets.example.test:8443']);
        self::assertSame('token', FrontendCookie::auth());
    }

    private function localeFor(Request $request): string
    {
        return app(SetUserLocaleMiddleware::class)->handle($request, static fn () => App::getLocale());
    }
}
