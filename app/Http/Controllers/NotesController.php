<?php

namespace App\Http\Controllers;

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
    private const TYPES = ['code', 'image', 'link'];

    public function index(Request $request): Response
    {
        $user = $request->user();

        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'tag' => (string) $request->query('tag', ''),
            'folder' => (string) $request->query('folder', ''),
            'type' => in_array($request->query('type'), self::TYPES, true) ? $request->query('type') : 'all',
        ];

        $notes = $user->notes()
            ->select(['id', 'folder_id', 'title', 'content', 'excerpt', 'cover_image', 'updated_at'])
            ->with('tags:id,name')
            ->when($filters['folder'] === '__none__', fn ($q) => $q->whereNull('folder_id'))
            ->when(ctype_digit($filters['folder']), fn ($q) => $q->where('folder_id', (int) $filters['folder']))
            ->when($filters['tag'] !== '', fn ($q) => $q->whereHas('tags', fn ($t) => $t->where('name', $filters['tag'])))
            ->when($filters['q'] !== '', function ($q) use ($filters) {
                $like = '%'.addcslashes($filters['q'], '%_\\').'%';

                $q->where(fn ($w) => $w
                    ->where('title', 'like', $like)
                    ->orWhere('content', 'like', $like)
                    ->orWhereHas('tags', fn ($t) => $t->where('name', 'like', $like)));
            })
            ->when($filters['type'] !== 'all', fn ($q) => $this->applyType($q, $filters['type']))
            ->latest('updated_at')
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
        $data = $this->validated($request, $user);

        $note = $user->notes()->create($this->attributes($data));
        $this->syncTags($user, $note, $data['tags'] ?? []);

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
        $data = $this->validated($request, $user);

        $note->update($this->attributes($data));
        $this->syncTags($user, $note, $data['tags'] ?? []);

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

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, User $user): array
    {
        $request->merge(['tags' => $this->normalizeTags((array) $request->input('tags', []))]);

        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string', 'max:1000000'],
            // Корицата е само качено през /uploads изображение.
            'cover_image' => ['nullable', 'string', 'max:2048', 'regex:#^/storage/uploads/\d+/[A-Za-z0-9._-]+$#'],
            'folder_id' => ['nullable', 'integer', Rule::exists('folders', 'id')->where('user_id', $user->id)],
            'tags' => ['array', 'max:20'],
            'tags.*' => ['string', 'max:50'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data): array
    {
        $content = (string) ($data['content'] ?? '');

        return [
            'title' => trim($data['title']),
            'content' => $content,
            'excerpt' => Note::autoExcerpt($content),
            'cover_image' => $data['cover_image'] ?? null,
            'folder_id' => $data['folder_id'] ?? null,
        ];
    }

    /**
     * Тагове: без "#", интервалите стават "-", без дубликати (без значение от регистъра).
     *
     * @param  array<int, mixed>  $tags
     * @return array<int, string>
     */
    private function normalizeTags(array $tags): array
    {
        return collect($tags)
            ->filter(fn ($tag) => is_string($tag))
            ->map(fn (string $tag) => preg_replace('/\s+/', '-', ltrim(trim($tag), '#')))
            ->filter()
            ->unique(fn (string $tag) => mb_strtolower($tag))
            ->values()
            ->all();
    }

    /**
     * @param  array<int, string>  $names
     */
    private function syncTags(User $user, Note $note, array $names): void
    {
        $note->tags()->sync(
            collect($names)->map(fn (string $name) => $user->tags()->firstOrCreate(['name' => $name])->id)->all(),
        );
    }

    /**
     * Типовете се проверяват върху Markdown съдържанието (както в шаблона).
     */
    private function applyType(BuilderContract $query, string $type): void
    {
        match ($type) {
            'code' => $query->where('content', 'like', '%```%'),
            'image' => $query->where(fn ($w) => $w
                ->whereNotNull('cover_image')
                ->orWhere('content', 'like', '%![%](%')),
            'link' => $query->where('content', 'like', '%](%'),
        };
    }
}
