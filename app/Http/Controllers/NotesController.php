<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ManagesNotes;
use App\Models\Note;
use App\Models\User;
use Illuminate\Contracts\Database\Eloquent\Builder as BuilderContract;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NotesController extends Controller
{
    use ManagesNotes;

    public function index(Request $request): Response
    {
        $user = $request->user();

        $filters = $this->noteFilters($request);

        $notes = $this->filteredNotesQuery($user, $filters)
            ->get()
            ->map(fn (Note $note) => $note->toCard());

        return Inertia::render('Notes/Index', [
            'notes' => $notes,
            'filters' => $filters,
            'folders' => $user->folders()->withCount('notes')->orderBy('name')->get(['id', 'name', 'color']),
            'recent' => DB::table('note_views')
                ->join('notes', 'notes.id', '=', 'note_views.note_id')
                ->where('note_views.user_id', $user->id)
                ->orderByDesc('note_views.viewed_at')
                ->limit(6)
                ->get(['notes.id', 'notes.title']),
            'totals' => [
                'all' => $user->notes()->count(),
                'none' => $user->notes()->whereNull('folder_id')->count(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();
        $folder = (string) $request->query('folder', '');

        return Inertia::render('Notes/Edit', [
            'note' => null,
            'folders' => $user->folders()->orderBy('name')->get(['id', 'name']),
            // Предварително избрана папка (когато "Нова" е натиснато от папка).
            'preselectedFolder' => ctype_digit($folder) && $user->folders()->whereKey((int) $folder)->exists() ? (int) $folder : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        $data = $this->validatedNote($request, $user);

        $note = $user->notes()->create($this->noteAttributes($data));
        $this->syncNoteTags($user, $note, $data['tags'] ?? []);

        return redirect()->route('notes.show', $note->id);
    }

    public function edit(Request $request, int $note): Response
    {
        $user = $request->user();
        $note = $user->notes()->with('tags:id,name')->findOrFail($note);

        return Inertia::render('Notes/Edit', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => (string) $note->content,
                'cover' => $note->cover_image,
                'tags' => $note->tags->pluck('name')->values(),
                'folder_id' => $note->folder_id,
            ],
            'folders' => $user->folders()->orderBy('name')->get(['id', 'name']),
            'preselectedFolder' => null,
        ]);
    }

    public function update(Request $request, int $note): RedirectResponse
    {
        $user = $request->user();
        $note = $user->notes()->findOrFail($note);
        $data = $this->validatedNote($request, $user);

        $note->update($this->noteAttributes($data));
        $this->syncNoteTags($user, $note, $data['tags'] ?? []);

        return redirect()->route('notes.show', $note->id);
    }

    public function show(Request $request, int $note): Response
    {
        $user = $request->user();
        $note = $user->notes()->with('tags:id,name')->findOrFail($note);

        DB::table('note_views')->upsert(
            [['user_id' => $user->id, 'note_id' => $note->id, 'viewed_at' => now()]],
            ['user_id', 'note_id'],
            ['viewed_at'],
        );

        return Inertia::render('Notes/Show', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => (string) $note->content,
                'cover' => $note->cover_image,
                'tags' => $note->tags->pluck('name')->values(),
                'updated_at' => $note->updated_at?->toIso8601String(),
                'reading_time' => Note::readingTime((string) $note->content),
                'share_url' => $note->share_token ? url('/s/'.$note->share_token) : null,
            ],
        ]);
    }

    public function moveToFolder(Request $request, int $note): RedirectResponse
    {
        $user = $request->user();
        $note = $user->notes()->findOrFail($note);

        $data = $request->validate([
            'folder_id' => ['nullable', 'integer'],
        ]);

        $folderId = $data['folder_id'] ?? null;

        if ($folderId !== null) {
            $user->folders()->findOrFail($folderId); // само собствена папка
        }

        // Преместването не променя updated_at, за да не "скача" бележката в списъка.
        $note->timestamps = false;
        $note->update(['folder_id' => $folderId]);

        return back();
    }

    public function destroy(Request $request, int $note): RedirectResponse
    {
        $request->user()->notes()->findOrFail($note)->delete();

        // От страницата на бележката се връщаме към списъка (back() би сочило изтритата бележка).
        return $request->input('to') === 'index' ? redirect()->route('notes.index') : back();
    }
}
