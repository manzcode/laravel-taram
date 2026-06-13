<?php

use App\Http\Controllers\CustomerController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\StockMovementController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::resource('products', ProductController::class);
Route::resource('stock-movements', StockMovementController::class)->only(['index', 'store', 'destroy']);
Route::resource('customers', CustomerController::class)->except(['show']);

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
