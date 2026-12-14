<?php

return [
    'accepted' => 'Полето :attribute трябва да бъде прието.',
    'array' => 'Полето :attribute трябва да бъде масив.',
    'boolean' => 'Полето :attribute трябва да бъде true или false.',
    'confirmed' => 'Потвърждението на полето :attribute не съвпада.',
    'current_password' => 'Паролата е грешна.',
    'email' => 'Полето :attribute трябва да бъде валиден имейл адрес.',
    'exists' => 'Избраното :attribute е невалидно.',
    'in' => 'Избраното :attribute е невалидно.',
    'integer' => 'Полето :attribute трябва да бъде цяло число.',
    'max' => [
        'array' => 'Полето :attribute не може да има повече от :max елемента.',
        'file' => 'Полето :attribute не може да бъде по-голямо от :max килобайта.',
        'numeric' => 'Полето :attribute не може да бъде по-голямо от :max.',
        'string' => 'Полето :attribute не може да бъде по-дълго от :max символа.',
    ],
    'min' => [
        'array' => 'Полето :attribute трябва да има поне :min елемента.',
        'file' => 'Полето :attribute трябва да бъде поне :min килобайта.',
        'numeric' => 'Полето :attribute трябва да бъде поне :min.',
        'string' => 'Полето :attribute трябва да бъде поне :min символа.',
    ],
    'required' => 'Полето :attribute е задължително.',
    'string' => 'Полето :attribute трябва да бъде текст.',
    'unique' => 'Стойността на :attribute вече е заета.',

    'password' => [
        'letters' => 'Полето :attribute трябва да съдържа поне една буква.',
        'mixed' => 'Полето :attribute трябва да съдържа поне една главна и една малка буква.',
        'numbers' => 'Полето :attribute трябва да съдържа поне една цифра.',
        'symbols' => 'Полето :attribute трябва да съдържа поне един специален символ.',
        'uncompromised' => 'Зададената :attribute е изтекла в публичен пробив. Изберете друга.',
    ],

    'custom' => [],

    'attributes' => [
        'name' => 'име',
        'title' => 'заглавие',
        'content' => 'съдържание',
        'cover_image' => 'корица',
        'folder_id' => 'папка',
        'tags' => 'тагове',
        'tags.*' => 'таг',
        'image' => 'изображение',
        'email' => 'имейл',
        'password' => 'парола',
        'password_confirmation' => 'потвърждение на паролата',
        'code' => 'код',
        'recovery_code' => 'код за възстановяване',
        'locale' => 'език',
        'enabled' => 'стойност',
    ],
];
