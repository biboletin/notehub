<?php

return [

    /*
    | Поддържани езици на интерфейса: код => име (на самия език).
    | Първият език от APP_LOCALE е по подразбиране.
    */
    'locales' => [
        'bg' => 'Български',
        'en' => 'English',
    ],

    /*
    | Начална стойност на настройката "Позволи регистрация". Ползва се само докато
    | администраторът не е записал стойност от страница Настройки.
    */
    'registration_default' => (bool) env('REGISTRATION_ENABLED', false),

    /*
    | Администраторът, създаван от AdminUserSeeder.
    */
    'admin' => [
        'name' => env('ADMIN_NAME', 'Administrator'),
        'email' => env('ADMIN_EMAIL', 'admin@example.com'),
        'password' => env('ADMIN_PASSWORD'),
    ],

    /*
    | За колко минути се помни потребителят при "Запомни ме" (30 дни).
    */
    'remember_minutes' => 60 * 24 * 30,

];
