<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Note extends Model
{
    protected $fillable = ['folder_id', 'title', 'content', 'excerpt', 'cover_image'];

    protected function casts(): array
    {
        return ['shared_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function folder(): BelongsTo
    {
        return $this->belongsTo(Folder::class);
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /**
     * Данни за картата в списъка (без пълното съдържание).
     *
     * @return array<string, mixed>
     */
    public function toCard(): array
    {
        $content = (string) $this->content;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'excerpt' => $this->excerpt ?: self::autoExcerpt($content, 140),
            'cover' => $this->cover_image ?: self::firstImage($content),
            'code' => self::codePreview($content),
            'tags' => $this->tags->pluck('name')->values(),
            'folder_id' => $this->folder_id,
            'updated_at' => $this->updated_at?->toIso8601String(),
            'reading_time' => self::readingTime($content),
        ];
    }

    /** Относителен адрес (/storage/…) става абсолютен — за мобилния клиент. */
    public static function absoluteUrl(?string $url): ?string
    {
        return $url !== null && str_starts_with($url, '/') ? url($url) : $url;
    }

    /** Кратко описание от Markdown (порт на autoExcerpt от шаблона). */
    public static function autoExcerpt(string $md, int $length = 160): string
    {
        if ($md === '') {
            return '';
        }

        $text = preg_replace([
            '/```[\s\S]*?```/',
            '/\$\$[\s\S]*?\$\$/',
            '/\$[^$\n]+\$/',
            '/`[^`]+`/',
            '/!\[[^\]]*\]\([^)]+\)/',
        ], ' ', $md) ?? $md;

        $text = preg_replace('/\[([^\]]+)\]\([^)]+\)/', '$1', $text) ?? $text;
        $text = preg_replace('/^#{1,6}\s+/m', '', $text) ?? $text;
        $text = preg_replace('/[*_~]/', '', $text) ?? $text;
        $text = preg_replace('/^>\s?/m', '', $text) ?? $text;
        $text = preg_replace('/^[-*+]\s+/m', '', $text) ?? $text;
        $text = trim(preg_replace('/\s+/', ' ', $text) ?? $text);

        return mb_strlen($text) > $length ? rtrim(mb_substr($text, 0, $length)).'…' : $text;
    }

    /** Първите 4 реда от първия код блок (или null). */
    public static function codePreview(string $md): ?string
    {
        if (! preg_match('/```[\w+-]*\n([\s\S]*?)```/', $md, $m)) {
            return null;
        }

        $lines = explode("\n", preg_replace('/\n$/', '', $m[1]));

        return implode("\n", array_slice($lines, 0, 4)).(count($lines) > 4 ? "\n…" : '');
    }

    public static function firstImage(string $md): ?string
    {
        return preg_match('/!\[[^\]]*\]\(([^)\s]+)/', $md, $m) ? $m[1] : null;
    }

    public static function readingTime(string $md): int
    {
        if ($md === '') {
            return 1;
        }

        $text = preg_replace(['/```[\s\S]*?```/', '/\$\$[\s\S]*?\$\$/'], ' ', $md) ?? $md;
        $words = count(preg_split('/\s+/', $text, -1, PREG_SPLIT_NO_EMPTY) ?: []);

        return max(1, (int) round($words / 200));
    }
}
