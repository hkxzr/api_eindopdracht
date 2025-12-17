<?php

namespace Tests\Feature;

use App\Models\Restaurant;
use App\Models\Reservation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        
        // Maak test restaurant aan
        $this->restaurant = Restaurant::create([
            'name' => 'Test Restaurant',
            'description' => 'Een test restaurant',
            'phone' => '0123456789',
            'city' => 'Amsterdam'
        ]);
    }

    public function test_can_get_restaurants()
    {
        $response = $this->get('/api/restaurants');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     '*' => ['id', 'name', 'description', 'phone', 'city']
                 ]);
    }

    public function test_can_get_specific_restaurant()
    {
        $response = $this->get("/api/restaurants/{$this->restaurant->id}");

        $response->assertStatus(200)
                 ->assertJson([
                     'name' => 'Test Restaurant',
                     'city' => 'Amsterdam'
                 ]);
    }

    public function test_can_create_reservation()
    {
        $reservationData = [
            'restaurant_id' => $this->restaurant->id,
            'customer_name' => 'John Doe',
            'customer_email' => 'john@test.nl',
            'reservation_date' => '2025-12-20',
            'reservation_time' => '19:00',
            'guest_count' => 4
        ];

        $response = $this->postJson('/api/reservations', $reservationData);

        $response->assertStatus(201)
                 ->assertJson([
                     'customer_name' => 'John Doe',
                     'restaurant_id' => $this->restaurant->id
                 ]);

        $this->assertDatabaseHas('reservations', [
            'customer_name' => 'John Doe',
            'customer_email' => 'john@test.nl'
        ]);
    }

    public function test_can_get_reservations()
    {
        // Maak test reservering
        Reservation::create([
            'restaurant_id' => $this->restaurant->id,
            'customer_name' => 'Test Klant',
            'customer_email' => 'test@example.com',
            'reservation_date' => '2025-12-20',
            'reservation_time' => '18:00',
            'guest_count' => 2
        ]);

        $response = $this->get('/api/reservations');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     '*' => [
                         'id', 'customer_name', 'customer_email', 
                         'reservation_date', 'reservation_time', 'guest_count',
                         'restaurant' => ['id', 'name']
                     ]
                 ]);
    }
}
