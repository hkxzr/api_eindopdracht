<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\SimpleSeeder::class);
    }

    public function test_can_get_restaurants()
    {
        $response = $this->get('/api/restaurants');
        $response->assertStatus(200);
        $response->assertJsonCount(3);
    }

    public function test_can_get_single_restaurant()
    {
        $response = $this->get('/api/restaurants/1');
        $response->assertStatus(200);
        $response->assertJsonPath('name', 'Pizza Palace');
    }

    public function test_can_create_restaurant()
    {
        $data = [
            'name' => 'New Restaurant',
            'description' => 'Great food',
            'location' => 'Den Haag'
        ];

        $response = $this->post('/api/restaurants', $data);
        $response->assertStatus(201);
        $response->assertJsonPath('name', 'New Restaurant');
    }

    public function test_can_get_reservations()
    {
        $response = $this->get('/api/reservations');
        $response->assertStatus(200);
        $response->assertJsonCount(2);
    }

    public function test_can_create_reservation()
    {
        $data = [
            'restaurant_id' => 1,
            'customer_name' => 'Test Customer',
            'date' => '2025-12-25',
            'time' => '20:00',
            'guests' => 3
        ];

        $response = $this->post('/api/reservations', $data);
        $response->assertStatus(201);
        $response->assertJsonPath('customer_name', 'Test Customer');
    }
}