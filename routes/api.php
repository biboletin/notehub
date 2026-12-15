<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FolderController;
use App\Http\Controllers\Api\NotesController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

// JSON API за мобилното приложение (Sanctum токени). Адрес: /api/v1/…
Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/auth/two-factor', [AuthController::class, 'twoFactor'])->middleware('throttle:10,1');
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::put('/profile/password', [ProfileController::class, 'password']);

        Route::get('/folders', [FolderController::class, 'index']);
        Route::post('/folders', [FolderController::class, 'store']);
        Route::put('/folders/{folder}', [FolderController::class, 'update'])->whereNumber('folder');
        Route::delete('/folders/{folder}', [FolderController::class, 'destroy'])->whereNumber('folder');

        Route::get('/notes', [NotesController::class, 'index']);
        Route::post('/notes', [NotesController::class, 'store']);
        Route::get('/notes/{note}', [NotesController::class, 'show'])->whereNumber('note');
        Route::put('/notes/{note}', [NotesController::class, 'update'])->whereNumber('note');
        Route::delete('/notes/{note}', [NotesController::class, 'destroy'])->whereNumber('note');
        Route::patch('/notes/{note}/folder', [NotesController::class, 'moveToFolder'])->whereNumber('note');
        Route::post('/notes/{note}/share', [NotesController::class, 'share'])->whereNumber('note');
        Route::delete('/notes/{note}/share', [NotesController::class, 'unshare'])->whereNumber('note');

        Route::post('/uploads', [UploadController::class, 'store'])->middleware('throttle:30,1');
    });
});
