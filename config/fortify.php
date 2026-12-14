<?php

use Laravel\Fortify\Features;

return [

    'guard' => 'web',

    'middleware' => ['web'],

    'auth_middleware' => 'auth',

    'passwords' => 'users',

    'username' => 'email',

    'email' => 'email',

    'lowercase_usernames' => true,

    // Изгледите се регистрират в FortifyServiceProvider (Inertia).
    'views' => true,

    'home' => '/notes',

    'prefix' => '',

    'domain' => null,

    'limiters' => [
        'login' => 'login',
    ],

    'paths' => [],

    'redirects' => [],

    /*
    | Регистрацията НЕ е тук: тя се включва/изключва динамично от Настройки
    | (виж RegisterController и middleware "registration.enabled").
    */
    'features' => [
        Features::resetPasswords(),
        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]),
    ],

];
