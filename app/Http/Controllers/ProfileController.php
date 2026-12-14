<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Profile/Show', [
            'profile' => $user->only(['name', 'email', 'bio']),
            'stats' => [
                'notes' => $user->notes()->count(),
                'folders' => $user->folders()->count(),
                'shared' => $user->notes()->whereNotNull('share_token')->count(),
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'bio' => ['nullable', 'string', 'max:160'],
        ]);

        $user->update([
            'name' => trim($data['name']),
            'email' => strtolower($data['email']),
            'bio' => isset($data['bio']) ? trim($data['bio']) : null,
        ]);

        return back();
    }
}
