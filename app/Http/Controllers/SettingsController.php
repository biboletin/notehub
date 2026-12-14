<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Settings/Index', [
            'twoFactor' => [
                'enabled' => $user->two_factor_secret !== null,
                'confirmed' => $user->two_factor_confirmed_at !== null,
            ],
        ]);
    }

    /** Всички бележки и папки на потребителя като JSON файл. */
    public function export(Request $request): StreamedResponse
    {
        $user = $request->user();

        $data = [
            'exported_at' => now()->toIso8601String(),
            'folders' => $user->folders()->orderBy('name')->get(['id', 'name', 'color']),
            'notes' => $user->notes()->with(['tags:id,name', 'folder:id,name'])->orderBy('id')->get()->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => (string) $note->content,
                'folder' => $note->folder?->name,
                'tags' => $note->tags->pluck('name'),
                'cover' => $note->cover_image,
                'shared' => $note->share_token !== null,
                'created_at' => $note->created_at?->toIso8601String(),
                'updated_at' => $note->updated_at?->toIso8601String(),
            ]),
        ];

        return response()->streamDownload(
            function () use ($data) {
                echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
            },
            'notehub-export-'.now()->format('Y-m-d').'.json',
            ['Content-Type' => 'application/json'],
        );
    }

    /** Изчиства списъка "Скорошни" (бележките не се засягат). */
    public function clearRecent(Request $request): RedirectResponse
    {
        DB::table('note_views')->where('user_id', $request->user()->id)->delete();

        return back();
    }

    /**
     * Само за администратор (route middleware "admin").
     */
    public function updateRegistration(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        Setting::setRegistrationEnabled((bool) $data['enabled']);

        return back();
    }
}
