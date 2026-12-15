<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Note;
use App\Models\User;
use Illuminate\Contracts\Database\Eloquent\Builder as BuilderContract;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Обща логика за бележки: ползва се от уеб (Inertia) и от мобилния API контролер.
 */
trait ManagesNotes
{
    protected const NOTE_TYPES = ['code', 'image', 'link'];

    /**
     * @return array{q: string, tag: string, folder: string, type: string}
     */
    protected function noteFilters(Request $request): array
    {
        return [
            'q' => trim((string) $request->query('q', '')),
            'tag' => (string) $request->query('tag', ''),
            'folder' => (string) $request->query('folder', ''),
            'type' => in_array($request->query('type'), self::NOTE_TYPES, true) ? $request->query('type') : 'all',
        ];
    }

    /**
     * Заявка за бележките на потребителя според филтрите (най-новите първо).
     */
    protected function filteredNotesQuery(User $user, array $filters)
    {
        return $user->notes()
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
            ->latest('updated_at');
    }

    /**
     * @return array<string, mixed>
     */
    protected function validatedNote(Request $request, User $user): array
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
    protected function noteAttributes(array $data): array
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
    protected function normalizeTags(array $tags): array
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
    protected function syncNoteTags(User $user, Note $note, array $names): void
    {
        $note->tags()->sync(
            collect($names)->map(fn (string $name) => $user->tags()->firstOrCreate(['name' => $name])->id)->all(),
        );
    }

    /**
     * Типовете се проверяват върху Markdown съдържанието (както в шаблона).
     */
    protected function applyType(BuilderContract $query, string $type): void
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
