<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Глобални настройки на приложението (ключ => стойност).
 */
class Setting extends Model
{
    public const REGISTRATION_ENABLED = 'registration_enabled';

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = ['key', 'value'];

    public static function get(string $key, ?string $default = null): ?string
    {
        return static::query()->whereKey($key)->value('value') ?? $default;
    }

    public static function put(string $key, string $value): void
    {
        static::query()->updateOrCreate(['key' => $key], ['value' => $value]);
    }

    public static function registrationEnabled(): bool
    {
        $default = config('notehub.registration_default') ? '1' : '0';

        return static::get(self::REGISTRATION_ENABLED, $default) === '1';
    }

    public static function setRegistrationEnabled(bool $enabled): void
    {
        static::put(self::REGISTRATION_ENABLED, $enabled ? '1' : '0');
    }
}
