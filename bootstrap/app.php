<?php

use App\Http\Middleware\ApiLocale;
use App\Http\Middleware\ApplyRememberDuration;
use App\Http\Middleware\EnsureRegistrationEnabled;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            ApplyRememberDuration::class,
            SetLocale::class,
            HandleInertiaRequests::class,
        ]);

        $middleware->api(append: [ApiLocale::class]);

        $middleware->alias([
            'admin' => EnsureUserIsAdmin::class,
            'registration.enabled' => EnsureRegistrationEnabled::class,
        ]);

        $middleware->redirectUsersTo('/notes');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
