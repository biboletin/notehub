<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Създава (или обновява) администратора от ADMIN_* в .env.
 * Без ADMIN_PASSWORD се генерира случайна парола и се показва в конзолата.
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $config = config('notehub.admin');
        $email = strtolower($config['email']);

        if (User::where('email', $email)->exists()) {
            User::where('email', $email)->first()->forceFill(['is_admin' => true])->save();
            $this->command?->info("Администраторът {$email} вече съществува (паролата не е променена).");

            return;
        }

        $password = $config['password'] ?: Str::password(16);

        $user = new User([
            'name' => $config['name'],
            'email' => $email,
            'password' => $password,
            'locale' => config('app.locale'),
        ]);
        $user->is_admin = true;
        $user->save();

        $this->command?->info("Създаден администратор: {$email}");

        if (! $config['password']) {
            $this->command?->warn("Генерирана парола: {$password}");
        }
    }
}
