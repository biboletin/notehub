<?php

namespace App\Http\Controllers;

use App\Models\Folder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class FolderController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100']]);

        $user = $request->user();
        $color = Folder::COLORS[$user->folders()->count() % count(Folder::COLORS)];

        $user->folders()->create(['name' => trim($data['name']), 'color' => $color]);

        return back();
    }

    public function update(Request $request, int $folder): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100']]);

        $request->user()->folders()->findOrFail($folder)->update(['name' => trim($data['name'])]);

        return back();
    }

    public function destroy(Request $request, int $folder): RedirectResponse
    {
        $request->user()->folders()->findOrFail($folder)->delete(); // бележките остават без папка (FK null on delete)

        return back();
    }
}
