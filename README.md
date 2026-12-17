# NoteHub

A personal notes application: Markdown notes with code highlighting, math formulas and diagrams, folders and tags, public share links, and a companion mobile app.

- **Web:** Laravel 13 · Inertia v3 · React 19 · Tailwind CSS 4 · Vite · MySQL
- **Auth:** Laravel Fortify (sessions, password reset, two-factor authentication)
- **Mobile:** Expo SDK 58 · React Native · Expo Router (JavaScript), using a JSON API with Sanctum tokens
- **Languages:** Bulgarian and English (UI and validation messages)

## Features

- **Notes:** Markdown editor (CodeMirror 6) with toolbar, live split preview and word count. Syntax highlighting (Prism), KaTeX formulas, Mermaid diagrams, cover image and image uploads.
- **Organization:** folders (drag a note onto a folder to move it), tags, search, filters (with code / image / link), "Recent" list.
- **Sharing and export:** public read-only link per note (`/s/{token}`, revocable); export as Markdown, HTML or PDF (print); export all data as JSON.
- **Account:** profile and statistics, password change, two-factor authentication (QR code + recovery codes), light/dark theme, language switch.
- **Command palette:** `Ctrl/⌘ + K` for actions, folders and notes.
- **Registration control:** an administrator can allow or forbid self-registration from **Settings**. When it is off, users are created with a seeder. Every user sees only their own notes.
- **Mobile app:** sign in (with 2FA), browse and search, view, edit, share, upload images, profile (see [Mobile app](#mobile-app)).

## Requirements

| Component | Version |
| --- | --- |
| PHP | 8.3+ (8.4+ recommended) with `mbstring`, `xml`, `curl`, `mysql`, `zip`, `intl`, `fileinfo` |
| Composer | 2.x |
| Node.js | 20+ (build only) |
| MySQL | 8.x |
| Web server | Apache 2.4 with `mod_rewrite` (or nginx) |

## Installation

```bash
composer install
cp .env.example .env
php artisan key:generate

# Edit .env: DB_*, ADMIN_EMAIL, ADMIN_PASSWORD, MAIL_*
php artisan migrate --seed      # creates tables and the administrator account
php artisan storage:link        # required for uploaded images

npm install
npm run build                   # development: npm run dev
```

For local development run `php artisan serve` and `npm run dev` in two terminals.

> **Mobile API:** the Sanctum migration (`personal_access_tokens`) is already included. Do **not** run `php artisan install:api`.

### Apache (Ubuntu)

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

```bash
sudo a2enmod rewrite
sudo chown -R www-data:www-data storage bootstrap/cache
```

## Configuration

Main `.env` options (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `APP_URL`, `APP_LOCALE` | Public URL; default UI language (`bg` or `en`) |
| `DB_*` | MySQL connection |
| `REGISTRATION_ENABLED` | Initial value of "Allow registration" (the admin can change it in Settings) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Administrator created by `php artisan db:seed`. Without a password a random one is generated and printed. |
| `MAIL_*` | SMTP for password-reset emails. With `MAIL_MAILER=log` the links are written to `storage/logs/laravel.log`. |
| `INERTIA_SSR_ENABLED` | Keep `false` (server-side rendering is not used) |

Other settings live in `config/notehub.php` (supported languages, "remember me" duration).

### Uploads

Cover and in-note images are stored in `storage/app/public/uploads/{user_id}` (JPG, PNG, GIF, WebP, up to 5 MB; SVG is rejected). Make sure PHP allows it: `upload_max_filesize = 6M` and `post_max_size = 8M` (the default 2 MB will reject larger files).

### Languages

- UI strings use the English text as the key. Bulgarian translations are in `lang/bg.json` (English needs no file). Laravel validation and auth messages are in `lang/{bg,en}/*.php`.
- To add a language: add it to `locales` in `config/notehub.php`, create `lang/<code>.json` and `lang/<code>/*.php`.

## Production

1. **Build and install**

   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci && npm run build
   ```

2. **`.env`:** `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://…`, `SESSION_SECURE_COOKIE=true`, `LOG_CHANNEL=daily`, real `MAIL_*`, a dedicated MySQL user. Remove `ADMIN_PASSWORD` after the first seed. Never change `APP_KEY` after launch (it invalidates sessions and 2FA secrets).
3. **Database:** create it with `utf8mb4` / `utf8mb4_unicode_ci`, then `php artisan migrate --force` and `php artisan db:seed --class=AdminUserSeeder --force`.
4. **Permissions:** `storage/` and `bootstrap/cache/` writable by the web server; `php artisan storage:link`.
5. **HTTPS:** serve over TLS (for example `certbot --apache`), redirect HTTP to HTTPS, add HSTS and long cache headers for `public/build`.
6. **Caches:** `php artisan optimize` after each deploy (`php artisan optimize:clear` if something looks stale).
7. **Behind a reverse proxy** (Cloudflare, nginx, load balancer): trust the proxy, otherwise signed URLs used by the mobile app fail with 403. In `bootstrap/app.php` inside `withMiddleware`: `$middleware->trustProxies(at: '*');` (or the proxy IPs).
8. **Deploy routine**

   ```bash
   php artisan down
   git pull && composer install --no-dev -o && npm ci && npm run build
   php artisan migrate --force && php artisan optimize
   php artisan up
   ```

9. **Operations:** health check at `/up`; back up the database and `storage/app/public/uploads`; keep MySQL on `127.0.0.1`; firewall only 80/443.

## Mobile app

The Expo app lives in `mobile/` (details in `mobile/README.md`).

```bash
cd mobile
npm install
npx expo start      # scan the QR code with Expo Go
```

On first launch enter the server address reachable from the phone, for example `http://192.168.1.20:8000` (run the backend with `php artisan serve --host=0.0.0.0`) or your production `https://` URL. Production builds require HTTPS (Android blocks cleartext traffic). Store builds: `eas build` (replace `com.notehub.app` in `mobile/app.json` with your identifiers).

Not included in the mobile app (use the web app): export, command palette, 2FA setup, registration.

The note view is a `WebView` that loads `/m/notes/{id}` through a temporary signed URL (10 minutes), so highlighting, formulas and diagrams look the same as on the web.

### JSON API (`/api/v1`)

Headers: `Accept: application/json`, `Authorization: Bearer <token>`, `Accept-Language: bg|en`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/login` | `email, password, device_name` → `{token, user}` or `{two_factor: true, challenge}` |
| POST | `/auth/two-factor` | `challenge, device_name, code` or `recovery_code` → `{token, user}` |
| POST | `/auth/register` | Only when registration is allowed |
| POST | `/auth/logout` · GET `/me` | Revoke the current token · current user |
| GET, POST | `/notes` | List (`q, tag, folder, type, page`) · create |
| GET, PUT, DELETE | `/notes/{id}` | Full note (includes a temporary `view_url`) |
| PATCH | `/notes/{id}/folder` | `folder_id` (or `null`) |
| POST, DELETE | `/notes/{id}/share` | Create / revoke the public link |
| GET, POST, PUT, DELETE | `/folders[/{id}]` | Folders |
| GET, PUT | `/profile` · PUT `/profile/password` | Profile, password |
| POST | `/uploads` | `image` (multipart) → `{url}` |

## Project structure

```
app/
  Http/Controllers/        Web (Inertia) controllers; Api/ for the mobile API;
                           Concerns/ManagesNotes.php is shared note logic
  Http/Middleware/         Locale, Inertia props, admin and registration guards
  Models/                  User, Note, Folder, Tag, Setting
  Providers/FortifyServiceProvider.php
config/notehub.php         Languages, remember-me duration, admin defaults
database/                  Migrations and seeders (AdminUserSeeder)
lang/                      bg.json and {bg,en}/*.php
resources/js/              React app: pages/, components/, layouts/, lib/
resources/css/             app.css (Tailwind), prose.css (rendered Markdown)
routes/                    web.php, api.php
mobile/                    Expo / React Native app
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Unable to locate file in Vite manifest` | Run `npm run build` (or `npm run dev`); clear compiled views with `php artisan view:clear`; delete any old `public/build`. |
| `@vitejs/plugin-react can't detect preamble` | `resources/views/app.blade.php` must contain `@viteReactRefresh` before `@vite(...)`. |
| `Duplicate column … two_factor_*` on migrate | Keep only one migration that adds the two-factor columns (remove leftovers from a starter kit). |
| Uploaded images return 404 | Run `php artisan storage:link`. |
| Image upload fails above 2 MB | Raise `upload_max_filesize` and `post_max_size` in `php.ini`. |
| Mobile note view returns 403 | Behind a proxy, trust it (see Production, step 7); check `APP_URL` and the server clock. |
| Password-reset email never arrives | Configure SMTP in `MAIL_*` (the `log` mailer only writes to a file). |

## Notes

- The project intentionally has no automated test suite.
- PHP code was syntax-checked and the frontend builds, but run your own smoke test after installation: sign in, create and share a note, upload an image, enable 2FA, and sign in from the mobile app.
