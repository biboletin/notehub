<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Съдържание на бележка за WebView в мобилното приложение.
 * Достъпът е само с временен подписан адрес (виж Api\NotesController::payload), без вход.
 */
class EmbedController extends Controller
{
    public function show(Request $request, int $note): Response
    {
        $lang = (string) $request->query('lang');

        if (in_array($lang, array_keys(config('notehub.locales')), true)) {
            app()->setLocale($lang);
        }

        $note = Note::query()->with('tags:id,name')->findOrFail($note);

        return Inertia::render('Embed/Note', [
            'note' => [
                'content' => (string) $note->content,
                'cover' => $note->cover_image,
                'tags' => $note->tags->pluck('name')->values(),
            ],
        ]);
    }
}
