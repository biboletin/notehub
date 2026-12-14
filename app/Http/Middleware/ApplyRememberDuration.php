<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * "Запомни ме" важи 30 дни (по подразбиране в Laravel е ~400 дни).
 */
class ApplyRememberDuration
{
    public function handle(Request $request, Closure $next): Response
    {
        Auth::guard('web')->setRememberDuration((int) config('notehub.remember_minutes'));

        return $next($request);
    }
}
