<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Език на API отговорите (валидация, грешки) от заглавието Accept-Language.
 */
class ApiLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = array_keys(config('notehub.locales'));
        $preferred = strtolower(substr((string) $request->header('Accept-Language', ''), 0, 2));

        app()->setLocale(in_array($preferred, $supported, true) ? $preferred : config('app.locale'));

        return $next($request);
    }
}
