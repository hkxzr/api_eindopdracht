<?php

use App\Http\Controllers\Api\RestaurantController;
use App\Http\Controllers\Api\ReservationController;
use Illuminate\Support\Facades\Route;

// Simple CRUD endpoints for restaurants
Route::apiResource('restaurants', RestaurantController::class);

// Simple CRUD endpoints for reservations  
Route::apiResource('reservations', ReservationController::class);