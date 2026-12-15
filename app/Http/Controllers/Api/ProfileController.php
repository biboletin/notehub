<?php

namespace App\Http\Controllers\Api;

use App\Actions\Fortify\PasswordValidationRules;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    use PasswordValidationRules;

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => AuthController::userPayload($user),
            'stats' => [
                'notes' => $user->notes()->count(),
                'folders' => $user->folders()->count(),
                'shared' => $user->notes()->whereNotNull('share_token')->count(),
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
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

        return response()->json(['user' => AuthController::userPayload($user->fresh())]);
    }

    public function password(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => $this->passwordRules(),
        ]);

        $request->user()->update(['password' => $data['password']]);

        return response()->json(['message' => 'ok']);
    }
}
