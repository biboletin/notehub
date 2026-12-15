<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;

/**
 * Вход за мобилния клиент: Sanctum токени (+ двуфакторна автентикация на две стъпки).
 */
class AuthController extends Controller
{
    private const CHALLENGE_MINUTES = 5;

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['required', 'string', 'max:100'],
        ]);

        $user = User::where('email', strtolower($data['email']))->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => [__('auth.failed')]]);
        }

        // Със 2FA паролата не е достатъчна: връщаме кратко живеещо "предизвикателство".
        if ($user->hasEnabledTwoFactorAuthentication()) {
            return response()->json(['two_factor' => true, 'challenge' => $this->makeChallenge($user)]);
        }

        return $this->tokenResponse($user, $data['device_name']);
    }

    public function twoFactor(Request $request): JsonResponse
    {
        $data = $request->validate([
            'challenge' => ['required', 'string'],
            'device_name' => ['required', 'string', 'max:100'],
            'code' => ['nullable', 'string', 'required_without:recovery_code'],
            'recovery_code' => ['nullable', 'string'],
        ]);

        $user = $this->resolveChallenge($data['challenge']);

        if (! empty($data['code'])) {
            $valid = app(TwoFactorAuthenticationProvider::class)
                ->verify(decrypt($user->two_factor_secret), preg_replace('/\s+/', '', $data['code']));

            if (! $valid) {
                throw ValidationException::withMessages(['code' => [__('The provided two factor authentication code was invalid.')]]);
            }
        } else {
            $recovery = collect($user->recoveryCodes())
                ->first(fn (string $code) => hash_equals($code, (string) $data['recovery_code']));

            if (! $recovery) {
                throw ValidationException::withMessages(['recovery_code' => [__('The provided two factor recovery code was invalid.')]]);
            }

            $user->replaceRecoveryCode($recovery); // кодът е за еднократна употреба
        }

        return $this->tokenResponse($user, $data['device_name']);
    }

    public function register(Request $request, CreatesNewUsers $creator): JsonResponse
    {
        abort_unless(Setting::registrationEnabled(), 403, __('Registration is disabled.'));

        $request->validate(['device_name' => ['required', 'string', 'max:100']]);

        $user = $creator->create($request->all());

        return $this->tokenResponse($user, $request->input('device_name'), 201);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'ok']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => self::userPayload($request->user())]);
    }

    /** @return array<string, mixed> */
    public static function userPayload(User $user): array
    {
        return $user->only(['id', 'name', 'email', 'bio', 'locale', 'is_admin']);
    }

    private function tokenResponse(User $user, string $deviceName, int $status = 200): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'user' => self::userPayload($user),
        ], $status);
    }

    private function makeChallenge(User $user): string
    {
        return Crypt::encryptString(json_encode(['id' => $user->id, 'exp' => now()->addMinutes(self::CHALLENGE_MINUTES)->timestamp]));
    }

    private function resolveChallenge(string $challenge): User
    {
        try {
            $payload = json_decode(Crypt::decryptString($challenge), true, 512, JSON_THROW_ON_ERROR);
        } catch (\Throwable) {
            $payload = null;
        }

        $user = is_array($payload) && ($payload['exp'] ?? 0) >= now()->timestamp
            ? User::find($payload['id'] ?? 0)
            : null;

        if (! $user || ! $user->hasEnabledTwoFactorAuthentication()) {
            throw ValidationException::withMessages(['challenge' => [__('The sign-in session has expired. Please sign in again.')]]);
        }

        return $user;
    }
}
