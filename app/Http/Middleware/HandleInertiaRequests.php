<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Props, достъпни във всяка страница.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $locale = app()->getLocale();

        return [
            ...parent::share($request),

            'appName' => config('app.name'),

            'auth' => [
                'user' => fn () => $request->user()?->only(['id', 'name', 'email', 'is_admin', 'locale']),
            ],

            'locale' => $locale,
            'locales' => config('notehub.locales'),

            // Превежда се на клиента; ключът включва езика, за да се презареди при смяна.
            'translations' => Inertia::once(fn () => $this->translations($locale))->as("translations.{$locale}"),

            'registrationEnabled' => fn () => Setting::registrationEnabled(),

            'status' => fn () => $request->session()->get('status'),
        ];
    }

    /**
     * Всички JSON преводи за езика (lang/{locale}.json), с резервен език.
     *
     * @return array<string, string>
     */
    private function translations(string $locale): array
    {
        $loader = app('translator')->getLoader();

        return array_merge(
            $loader->load(config('app.fallback_locale'), '*', '*'),
            $loader->load($locale, '*', '*'),
        );
    }
}
