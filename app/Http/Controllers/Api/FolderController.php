<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FolderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'folders' => $user->folders()->withCount('notes')->orderBy('name')->get(['id', 'name', 'color']),
            'totals' => [
                'all' => $user->notes()->count(),
                'none' => $user->notes()->whereNull('folder_id')->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100']]);

        $user = $request->user();
        $color = Folder::COLORS[$user->folders()->count() % count(Folder::COLORS)];

        $folder = $user->folders()->create(['name' => trim($data['name']), 'color' => $color]);

        return response()->json(['folder' => $folder->only(['id', 'name', 'color']) + ['notes_count' => 0]], 201);
    }

    public function update(Request $request, int $folder): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100']]);

        $folder = $request->user()->folders()->findOrFail($folder);
        $folder->update(['name' => trim($data['name'])]);

        return response()->json(['folder' => $folder->only(['id', 'name', 'color'])]);
    }

    public function destroy(Request $request, int $folder): JsonResponse
    {
        $request->user()->folders()->findOrFail($folder)->delete();

        return response()->json(['message' => 'ok']);
    }
}
