<?php

namespace Database\Seeders;

use App\Models\Restaurant;
use App\Models\Reservation;
use Illuminate\Database\Seeder;

class RestaurantSeeder extends Seeder
{
    public function run(): void
    {
        // Maak simpele restaurants
        $restaurants = [
            [
                'name' => 'Pizza Roma',
                'description' => 'Authentieke Italiaanse pizza en pasta',
                'phone' => '020-1234567',
                'city' => 'Amsterdam'
            ],
            [
                'name' => 'Bamboe Garden', 
                'description' => 'Modern Aziatisch restaurant',
                'phone' => '070-9876543',
                'city' => 'Den Haag'
            ],
            [
                'name' => 'Sultan Palace',
                'description' => 'Verfijnde Midden-Oosterse keuken',
                'phone' => '030-5551234',
                'city' => 'Utrecht'
            ]
        ];

        foreach ($restaurants as $restaurantData) {
            $restaurant = Restaurant::create($restaurantData);
            
            // Maak wat test reserveringen
            Reservation::create([
                'restaurant_id' => $restaurant->id,
                'customer_name' => 'John Doe',
                'customer_email' => 'john@test.nl',
                'reservation_date' => '2025-12-16',
                'reservation_time' => '19:00',
                'guest_count' => 2
            ]);
        }
    }
}
