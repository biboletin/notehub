<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Определя езика на заявката: профил на потребителя → сесия → бисквитка → по подразбиране.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = array_keys(config('notehub.locales'));

        $candidates = [
            $request->user()?->locale,
            $request->session()->get('locale'),
            $request->cookie('locale'),
        ];

        $locale = collect($candidates)->first(
            fn ($value) => is_string($value) && in_array($value, $supported, true),
            config('app.locale'),
        );

        app()->setLocale($locale);

        return $next($request);
    }
}
