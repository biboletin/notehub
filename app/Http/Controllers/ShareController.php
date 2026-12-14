<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ShareController extends Controller
{
    /** Генерира публичен линк (ако вече има, остава същият). */
    public function store(Request $request, int $note): RedirectResponse
    {
        $note = $request->user()->notes()->findOrFail($note);

        if (! $note->share_token) {
            // Не пипаме updated_at: споделянето не е промяна на съдържанието.
            $note->timestamps = false;
            $note->forceFill(['share_token' => Str::random(32), 'shared_at' => now()])->save();
        }

        return back();
    }

    /** Спира споделянето: старият линк спира да работи. */
    public function destroy(Request $request, int $note): RedirectResponse
    {
        $note = $request->user()->notes()->findOrFail($note);

        $note->timestamps = false;
        $note->forceFill(['share_token' => null, 'shared_at' => null])->save();

        return back();
    }

    /** Публична страница само за четене (без вход). */
    public function show(string $token): Response
    {
        abort_unless(preg_match('/^[A-Za-z0-9]{32}$/', $token) === 1, 404);

        $note = Note::query()->with('tags:id,name')->where('share_token', $token)->firstOrFail();

        return Inertia::render('Share/Show', [
            'note' => [
                'title' => $note->title,
                'content' => (string) $note->content,
                'cover' => $note->cover_image,
                'tags' => $note->tags->pluck('name')->values(),
                'updated_at' => $note->updated_at?->toIso8601String(),
                'reading_time' => Note::readingTime((string) $note->content),
            ],
        ]);
    }
}
