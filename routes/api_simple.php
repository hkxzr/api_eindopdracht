<?php

use App\Http\Controllers\Api\SimpleRestaurantController;
use App\Http\Controllers\Api\SimpleReservationController;
use Illuminate\Support\Facades\Route;

// Simple CRUD endpoints for restaurants
Route::apiResource('restaurants', SimpleRestaurantController::class);

// Simple CRUD endpoints for reservations  
Route::apiResource('reservations', SimpleReservationController::class);