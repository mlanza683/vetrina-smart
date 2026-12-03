<?php

use App\Http\Controllers\PasswordController;
use App\Http\Controllers\StudioController;
use Illuminate\Support\Facades\Route;

Route::get('/', [StudioController::class, 'editor'])->name('login');
Route::get('/presentazione', [StudioController::class, 'presentation']);
Route::get('/demo/{slug}', function (string $slug) {
    return view('studio', ['state' => ['mode' => 'landing-demo', 'slug' => $slug]]);
})->whereIn('slug', ['workshop-ceramica', 'personal-trainer', 'parrucchiere']);
Route::get('/v/{slug}', [StudioController::class, 'show'])->name('storefront');
Route::get('/recupera-password/{token}', [PasswordController::class, 'form'])->name('password.reset');
Route::middleware('throttle:6,1,password-recovery')->group(function () {
    Route::post('/recupera-password', [PasswordController::class, 'send']);
    Route::post('/reimposta-password', [PasswordController::class, 'reset']);
});
Route::middleware(['guest', 'throttle:10,1'])->group(function () {
    Route::post('/account', [StudioController::class, 'register']);
    Route::post('/session', [StudioController::class, 'login']);
});
Route::middleware('auth')->group(function () {
    Route::delete('/session', [StudioController::class, 'logout']);
    Route::put('/storefront', [StudioController::class, 'save']);
});
