<?php

use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\EmbedController;
use App\Http\Controllers\FolderController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\NotesController;
use App\Http\Controllers\PaletteController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\ShareController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

// Маршрутите за вход, изход, забравена парола и 2FA идват от Laravel Fortify.

Route::get('/', fn () => redirect()->route(auth()->check() ? 'notes.index' : 'login'));

// Публичен линк към споделена бележка (без вход).
Route::get('/s/{token}', [ShareController::class, 'show'])->middleware('throttle:60,1')->name('share.show');

// Съдържание за WebView в мобилното приложение (временен подписан адрес, без вход).
Route::get('/m/notes/{note}', [EmbedController::class, 'show'])
    ->middleware(['signed', 'throttle:120,1'])
    ->whereNumber('note')
    ->name('embed.note');

Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');

Route::middleware(['guest', 'registration.enabled'])->group(function () {
    Route::get('/register', [RegisterController::class, 'create'])->name('register');
    Route::post('/register', [RegisterController::class, 'store'])->middleware('throttle:10,1');
});

Route::middleware('auth')->group(function () {
    Route::get('/notes', [NotesController::class, 'index'])->name('notes.index');
    Route::get('/notes/create', [NotesController::class, 'create'])->name('notes.create');
    Route::post('/notes', [NotesController::class, 'store'])->name('notes.store');
    Route::get('/notes/{note}/edit', [NotesController::class, 'edit'])->whereNumber('note')->name('notes.edit');
    Route::put('/notes/{note}', [NotesController::class, 'update'])->whereNumber('note')->name('notes.update');
    Route::post('/notes/{note}/share', [ShareController::class, 'store'])->whereNumber('note')->name('notes.share');
    Route::delete('/notes/{note}/share', [ShareController::class, 'destroy'])->whereNumber('note')->name('notes.unshare');
    Route::post('/uploads', [UploadController::class, 'store'])->middleware('throttle:30,1')->name('uploads.store');
    Route::get('/notes/{note}', [NotesController::class, 'show'])->whereNumber('note')->name('notes.show');
    Route::patch('/notes/{note}/folder', [NotesController::class, 'moveToFolder'])->whereNumber('note')->name('notes.folder');
    Route::delete('/notes/{note}', [NotesController::class, 'destroy'])->whereNumber('note')->name('notes.destroy');

    Route::post('/folders', [FolderController::class, 'store'])->name('folders.store');
    Route::put('/folders/{folder}', [FolderController::class, 'update'])->whereNumber('folder')->name('folders.update');
    Route::delete('/folders/{folder}', [FolderController::class, 'destroy'])->whereNumber('folder')->name('folders.destroy');

    Route::get('/palette', [PaletteController::class, 'index'])->name('palette.index');

    Route::get('/profile', [ProfileController::class, 'show'])->name('profile.show');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/settings/password', [PasswordController::class, 'update'])->name('settings.password');

    Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
    Route::get('/settings/export', [SettingsController::class, 'export'])->name('settings.export');
    Route::delete('/settings/recent', [SettingsController::class, 'clearRecent'])->name('settings.recent');
    Route::put('/settings/registration', [SettingsController::class, 'updateRegistration'])
        ->middleware('admin')
        ->name('settings.registration');
});
