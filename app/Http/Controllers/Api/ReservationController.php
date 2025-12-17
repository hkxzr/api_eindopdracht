<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function index()
    {
        $reservations = Reservation::with('restaurant')->get();
        return response()->json($reservations);
    }

    public function show($id)
    {
        $reservation = Reservation::with('restaurant')->findOrFail($id);
        return response()->json($reservation);
    }

    public function store(Request $request)
    {
        $reservation = Reservation::create($request->validate([
            'restaurant_id' => 'required|exists:restaurants,id',
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'required|email|max:255',
            'reservation_date' => 'required|date',
            'reservation_time' => 'required|string',
            'guest_count' => 'required|integer|min:1'
        ]));

        return response()->json($reservation->load('restaurant'), 201);
    }

    public function update(Request $request, $id)
    {
        $reservation = Reservation::findOrFail($id);
        $reservation->update($request->validate([
            'customer_name' => 'string|max:255',
            'customer_email' => 'email|max:255',
            'reservation_date' => 'date',
            'reservation_time' => 'string',
            'guest_count' => 'integer|min:1'
        ]));

        return response()->json($reservation->load('restaurant'));
    }

    public function destroy($id)
    {
        $reservation = Reservation::findOrFail($id);
        $reservation->delete();
        return response()->json(['message' => 'Reservation deleted successfully']);
    }
}
