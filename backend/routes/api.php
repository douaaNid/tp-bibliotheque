<?php

use App\Http\Controllers\Api\LivreController;
use Illuminate\Support\Facades\Route;

Route::get('/livres', [LivreController::class, 'index']);
Route::get('/livres/{id}', [LivreController::class, 'show']);
Route::post('/livres', [LivreController::class, 'store']);