<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\ManagesNotes;
use App\Http\Controllers\Controller;
use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;

class NotesController extends Controller
{
    use ManagesNotes;

    private const PER_PAGE = 20;

    /** Списък със страниране: ?q=&tag=&folder=&type=&page= */
    public function index(Request $request): JsonResponse
    {
        $page = $this->filteredNotesQuery($request->user(), $this->noteFilters($request))
            ->simplePaginate(self::PER_PAGE);

        return response()->json([
            'data' => collect($page->items())->map(function (Note $note) {
                $card = $note->toCard();
                $card['cover'] = Note::absoluteUrl($card['cover']);

                return $card;
            })->values(),
            'has_more' => $page->hasMorePages(),
            'next_page' => $page->hasMorePages() ? $page->currentPage() + 1 : null,
        ]);
    }

    public function show(Request $request, int $note): JsonResponse
    {
        return response()->json(['note' => $this->payload($request->user()->notes()->with('tags:id,name')->findOrFail($note))]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validatedNote($request, $user);

        $note = $user->notes()->create($this->noteAttributes($data));
        $this->syncNoteTags($user, $note, $data['tags'] ?? []);

        return response()->json(['note' => $this->payload($note->load('tags:id,name'))], 201);
    }

    public function update(Request $request, int $note): JsonResponse
    {
        $user = $request->user();
        $note = $user->notes()->findOrFail($note);
        $data = $this->validatedNote($request, $user);

        $note->update($this->noteAttributes($data));
        $this->syncNoteTags($user, $note, $data['tags'] ?? []);

        return response()->json(['note' => $this->payload($note->load('tags:id,name'))]);
    }

    public function destroy(Request $request, int $note): JsonResponse
    {
        $request->user()->notes()->findOrFail($note)->delete();

        return response()->json(['message' => 'ok']);
    }

    public function moveToFolder(Request $request, int $note): JsonResponse
    {
        $user = $request->user();
        $note = $user->notes()->findOrFail($note);

        $data = $request->validate(['folder_id' => ['nullable', 'integer']]);
        $folderId = $data['folder_id'] ?? null;

        if ($folderId !== null) {
            $user->folders()->findOrFail($folderId);
        }

        $note->timestamps = false;
        $note->update(['folder_id' => $folderId]);

        return response()->json(['note' => $this->payload($note->load('tags:id,name'))]);
    }

    public function share(Request $request, int $note): JsonResponse
    {
        $note = $request->user()->notes()->findOrFail($note);

        if (! $note->share_token) {
            $note->timestamps = false;
            $note->forceFill(['share_token' => \Illuminate\Support\Str::random(32), 'shared_at' => now()])->save();
        }

        return response()->json(['share_url' => url('/s/'.$note->share_token)]);
    }

    public function unshare(Request $request, int $note): JsonResponse
    {
        $note = $request->user()->notes()->findOrFail($note);

        $note->timestamps = false;
        $note->forceFill(['share_token' => null, 'shared_at' => null])->save();

        return response()->json(['share_url' => null]);
    }

    /**
     * Пълна бележка. `cover` е относителен (за обратно записване), `cover_url` — абсолютен (за показване).
     * Относителните картинки в `content` (/storage/…) клиентът разрешава спрямо адреса на сървъра.
     *
     * @return array<string, mixed>
     */
    private function payload(Note $note): array
    {
        return [
            'id' => $note->id,
            'title' => $note->title,
            'content' => (string) $note->content,
            'cover' => $note->cover_image,
            'cover_url' => Note::absoluteUrl($note->cover_image),
            'tags' => $note->tags->pluck('name')->values(),
            'folder_id' => $note->folder_id,
            'share_url' => $note->share_token ? url('/s/'.$note->share_token) : null,
            // Временен адрес (10 мин) за показване на изобразеното съдържание в WebView.
            'view_url' => URL::temporarySignedRoute('embed.note', now()->addMinutes(10), ['note' => $note->id, 'lang' => app()->getLocale()]),
            'reading_time' => Note::readingTime((string) $note->content),
            'created_at' => $note->created_at?->toIso8601String(),
            'updated_at' => $note->updated_at?->toIso8601String(),
        ];
    }
}
