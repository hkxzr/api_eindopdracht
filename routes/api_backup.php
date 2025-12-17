<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;

/**
 * ═══════════════════════════════════════════════════════════════
 *                    API AUTHENTICATION ROUTES
 * ═══════════════════════════════════════════════════════════════
 * 
 * Deze routes zijn OPENBAAR - geen authentication nodig
 * Iedereen kan zich registreren en inloggen
 */

// Authentication routes (public - geen token nodig)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// ✅ PUBLIC RESTAURANT ROUTES (geen auth nodig voor browse/view)
Route::get('restaurants', [\App\Http\Controllers\Api\RestaurantController::class, 'index']);
Route::get('restaurants/{restaurant}', [\App\Http\Controllers\Api\RestaurantController::class, 'show']);
Route::get('restaurants/{restaurant}/tables', [\App\Http\Controllers\Api\RestaurantController::class, 'tables']);

// ✅ PUBLIC AVAILABILITY CHECK (zodat klanten kunnen kijken zonder login)
Route::get('restaurants/{restaurant}/availability/{date}', [\App\Http\Controllers\Api\AvailabilityController::class, 'show']);
Route::get('restaurants/{restaurant}/calendar', [\App\Http\Controllers\Api\AvailabilityController::class, 'calendar']);

/**
 * ═══════════════════════════════════════════════════════════════
 *                    PROTECTED API ROUTES  
 * ═══════════════════════════════════════════════════════════════
 * 
 * Deze routes zijn BEVEILIGD met Sanctum middleware
 * Alleen met geldige API token toegankelijk
 * 
 * HOE WERKT HET?
 * 1. Frontend stuurt token mee in Authorization header
 * 2. Sanctum middleware checkt of token geldig is  
 * 3. Als geldig: zet User object in $request->user()
 * 4. Als ongeldig: return 401 Unauthorized
 */

Route::middleware('auth:sanctum')->group(function () {
    
    // User profile routes
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
    });

    // ✅ RESTAURANT MANAGEMENT (alleen voor owner/admin)
    Route::post('restaurants', [\App\Http\Controllers\Api\RestaurantController::class, 'store']);
    Route::put('restaurants/{restaurant}', [\App\Http\Controllers\Api\RestaurantController::class, 'update']);
    Route::patch('restaurants/{restaurant}', [\App\Http\Controllers\Api\RestaurantController::class, 'update']);
    Route::delete('restaurants/{restaurant}', [\App\Http\Controllers\Api\RestaurantController::class, 'destroy']);
    
    // ✅ RESERVATION ROUTES (CRUD) 
    Route::apiResource('reservations', \App\Http\Controllers\Api\ReservationController::class);
    
    // ✅ PROTECTED AVAILABILITY ROUTES 
    Route::post('availability/check', [\App\Http\Controllers\Api\AvailabilityController::class, 'check']);
});

/**
 * ═══════════════════════════════════════════════════════════════
 *                    VOORBEELD API CALLS
 * ═══════════════════════════════════════════════════════════════
 * 
 * 1. REGISTREER:
 * POST /api/auth/register
 * {
 *   "name": "Jan Jansen", 
 *   "email": "jan@test.com",
 *   "password": "geheim123",
 *   "phone": "0612345678",
 *   "role": "customer"
 * }
 * Response: { "access_token": "1|abc123...", "user": {...} }
 * 
 * 2. LOGIN:
 * POST /api/auth/login  
 * {
 *   "email": "jan@test.com",
 *   "password": "geheim123"
 * }
 * Response: { "access_token": "2|def456...", "user": {...} }
 * 
 * 3. BESCHERMDE ROUTE AANROEPEN:
 * GET /api/auth/user
 * Headers: Authorization: Bearer 2|def456...
 * Response: { "user": {"id": 1, "name": "Jan Jansen", ...} }
 * 
 * 4. LOGOUT:
 * POST /api/auth/logout
 * Headers: Authorization: Bearer 2|def456...
 * Response: { "message": "Logged out successfully" }
 */