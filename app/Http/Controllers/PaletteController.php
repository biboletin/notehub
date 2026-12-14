<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaletteController extends Controller
{
    /** Данни за командната палитра (Ctrl/⌘+K): папки и последните бележки (само заглавия). */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'folders' => $user->folders()->orderBy('name')->get(['id', 'name']),
            'notes' => $user->notes()->orderByDesc('updated_at')->limit(300)->get(['id', 'title']),
        ]);
    }
}
