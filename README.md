# NoteHub

Laravel 13 + Inertia v3 + React 19 + Tailwind 4 (JavaScript), MySQL, Fortify (сесии).

## Инсталация
```bash
composer install
cp .env.example .env && php artisan key:generate
# .env: DB_*, ADMIN_EMAIL, ADMIN_PASSWORD, MAIL_*
php artisan migrate --seed     # създава администратор
npm install && npm run build   # dev: npm run dev
```

## Apache (Ubuntu)
```apache
<VirtualHost *:80>
    ServerName notehub.local
    DocumentRoot /var/www/notehub/public
    <Directory /var/www/notehub/public>
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```
`sudo a2enmod rewrite`, PHP 8.3+ (препоръчително 8.4+, php-fpm или libapache2-mod-php),
`chown -R www-data storage bootstrap/cache`.

## Забележки
- Регистрацията се включва от Настройки (само администратор). Без нея потребители се създават със сийдър.
- Преводи: `lang/bg.json` (ключ = английският текст), валидация: `lang/{bg,en}/*.php`.
- С `MAIL_MAILER=log` линковете за парола са в `storage/logs/laravel.log`.

## Качване на изображения
Корицата и картинките в текста се качват в `storage/app/public/uploads/{user_id}`.
Нужно е еднократно `php artisan storage:link`. Лимитът е 5 MB (JPG, PNG, GIF, WebP);
проверете и `upload_max_filesize` / `post_max_size` в php.ini (по подразбиране 2M).
