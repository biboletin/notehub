<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UploadController extends Controller
{
    /**
     * Качва изображение (корица или картинка в текста) на диска "public".
     * Изисква `php artisan storage:link`. SVG не се приема (XSS).
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:5120'],
        ]);

        $path = $request->file('image')->store("uploads/{$request->user()->id}", 'public');

        // Относителен адрес, за да не зависи от APP_URL.
        return response()->json(['url' => '/storage/'.$path]);
    }
}
