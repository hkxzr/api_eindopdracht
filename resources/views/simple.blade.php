<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Restaurant Reservering API</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
</head>
<body class="bg-gray-100">
    <div class="min-h-screen">
        <!-- Header -->
        <header class="bg-white shadow">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center py-6">
                    <h1 class="text-3xl font-bold text-gray-900">Restaurant Reservering API</h1>
                </div>
            </div>
        </header>

        <!-- Main content -->
        <main class="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <!-- API Endpoints Overview -->
            <div class="mb-12">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">API Endpoints</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Restaurants -->
                    <div class="bg-white p-6 rounded-lg shadow">
                        <h3 class="text-xl font-semibold mb-4 text-blue-600">Restaurants</h3>
                        <ul class="space-y-2 text-sm">
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">GET /api/restaurants</span> - Alle restaurants</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">GET /api/restaurants/{id}</span> - Specifiek restaurant</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">POST /api/restaurants</span> - Nieuw restaurant</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">PUT /api/restaurants/{id}</span> - Update restaurant</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">DELETE /api/restaurants/{id}</span> - Verwijder restaurant</li>
                        </ul>
                    </div>

                    <!-- Reservations -->
                    <div class="bg-white p-6 rounded-lg shadow">
                        <h3 class="text-xl font-semibold mb-4 text-green-600">Reserveringen</h3>
                        <ul class="space-y-2 text-sm">
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">GET /api/reservations</span> - Alle reserveringen</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">GET /api/reservations/{id}</span> - Specifieke reservering</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">POST /api/reservations</span> - Nieuwe reservering</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">PUT /api/reservations/{id}</span> - Update reservering</li>
                            <li><span class="font-mono bg-gray-100 px-2 py-1 rounded">DELETE /api/reservations/{id}</span> - Verwijder reservering</li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Live Data Demo -->
            <div class="mb-12">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Live Data Demo</h2>
                
                <!-- Restaurants -->
                <div class="mb-8">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold text-blue-600">Restaurants</h3>
                        <button onclick="loadRestaurants()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                            Ververs Data
                        </button>
                    </div>
                    <div id="restaurants-container" class="space-y-4">
                        <!-- Restaurants worden hier geladen -->
                    </div>
                </div>

                <!-- Reservations -->
                <div class="mb-8">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold text-green-600">Reserveringen</h3>
                        <button onclick="loadReservations()" class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                            Ververs Data
                        </button>
                    </div>
                    <div id="reservations-container" class="space-y-4">
                        <!-- Reserveringen worden hier geladen -->
                    </div>
                </div>
            </div>

            <!-- Create Reservation Form -->
            <div class="bg-white p-6 rounded-lg shadow">
                <h3 class="text-xl font-semibold mb-4 text-purple-600">Nieuwe Reservering Maken</h3>
                <form id="reservation-form" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Restaurant</label>
                        <select id="restaurant-select" class="w-full border border-gray-300 rounded-md px-3 py-2" required>
                            <option value="">Selecteer een restaurant</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Naam</label>
                        <input type="text" id="customer-name" class="w-full border border-gray-300 rounded-md px-3 py-2" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input type="email" id="customer-email" class="w-full border border-gray-300 rounded-md px-3 py-2" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Aantal gasten</label>
                        <input type="number" id="guest-count" min="1" max="20" class="w-full border border-gray-300 rounded-md px-3 py-2" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Datum</label>
                        <input type="date" id="reservation-date" class="w-full border border-gray-300 rounded-md px-3 py-2" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Tijd</label>
                        <input type="time" id="reservation-time" class="w-full border border-gray-300 rounded-md px-3 py-2" required>
                    </div>
                    <div class="md:col-span-2">
                        <button type="submit" class="bg-purple-500 text-white px-6 py-2 rounded hover:bg-purple-600">
                            Reservering Maken
                        </button>
                    </div>
                </form>
                <div id="form-message" class="mt-4"></div>
            </div>
        </main>
    </div>

    <script>
        // Base URL voor de API
        const baseURL = window.location.origin;
        
        // Load restaurants
        async function loadRestaurants() {
            try {
                const response = await axios.get(`${baseURL}/api/restaurants`);
                const restaurants = response.data;
                
                const container = document.getElementById('restaurants-container');
                container.innerHTML = '';
                
                restaurants.forEach(restaurant => {
                    container.innerHTML += `
                        <div class="bg-gray-50 p-4 rounded border">
                            <h4 class="font-semibold text-lg">${restaurant.name}</h4>
                            <p class="text-gray-600">${restaurant.description}</p>
                            <p class="text-sm text-gray-500">📞 ${restaurant.phone} | 📍 ${restaurant.city}</p>
                        </div>
                    `;
                });
                
                // Update restaurant select dropdown
                const select = document.getElementById('restaurant-select');
                select.innerHTML = '<option value="">Selecteer een restaurant</option>';
                restaurants.forEach(restaurant => {
                    select.innerHTML += `<option value="${restaurant.id}">${restaurant.name} (${restaurant.city})</option>`;
                });
                
            } catch (error) {
                console.error('Error loading restaurants:', error);
                document.getElementById('restaurants-container').innerHTML = '<p class="text-red-500">Fout bij laden van restaurants</p>';
            }
        }
        
        // Load reservations
        async function loadReservations() {
            try {
                const response = await axios.get(`${baseURL}/api/reservations`);
                const reservations = response.data;
                
                const container = document.getElementById('reservations-container');
                container.innerHTML = '';
                
                reservations.forEach(reservation => {
                    container.innerHTML += `
                        <div class="bg-gray-50 p-4 rounded border">
                            <div class="flex justify-between items-start">
                                <div>
                                    <h4 class="font-semibold">${reservation.customer_name}</h4>
                                    <p class="text-gray-600">${reservation.restaurant.name}</p>
                                    <p class="text-sm text-gray-500">
                                        📅 ${reservation.reservation_date} om ${reservation.reservation_time} 
                                        | 👥 ${reservation.guest_count} personen
                                    </p>
                                    <p class="text-sm text-gray-500">✉️ ${reservation.customer_email}</p>
                                </div>
                                <div class="flex space-x-2">
                                    <button onclick="editReservation(${reservation.id})" 
                                            class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm">
                                        ✏️ Bewerken
                                    </button>
                                    <button onclick="deleteReservation(${reservation.id})" 
                                            class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm">
                                        🗑️ Verwijder
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                
            } catch (error) {
                console.error('Error loading reservations:', error);
                document.getElementById('reservations-container').innerHTML = '<p class="text-red-500">Fout bij laden van reserveringen</p>';
            }
        }
        
        // Create reservation
        document.getElementById('reservation-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                restaurant_id: document.getElementById('restaurant-select').value,
                customer_name: document.getElementById('customer-name').value,
                customer_email: document.getElementById('customer-email').value,
                guest_count: parseInt(document.getElementById('guest-count').value),
                reservation_date: document.getElementById('reservation-date').value,
                reservation_time: document.getElementById('reservation-time').value
            };
            
            try {
                const response = await axios.post(`${baseURL}/api/reservations`, formData);
                
                // Show success message
                document.getElementById('form-message').innerHTML = `
                    <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                        Reservering succesvol aangemaakt!
                    </div>
                `;
                
                // Reset form
                document.getElementById('reservation-form').reset();
                
                // Reload reservations
                loadReservations();
                
            } catch (error) {
                document.getElementById('form-message').innerHTML = `
                    <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        Fout bij aanmaken reservering: ${error.response?.data?.message || 'Onbekende fout'}
                    </div>
                `;
            }
        });
        
        // Set minimum date to today
        document.getElementById('reservation-date').min = new Date().toISOString().split('T')[0];
        
        // Delete reservation function
        window.deleteReservation = async function(reservationId) {
            if (!confirm('Weet je zeker dat je deze reservering wilt verwijderen?')) {
                return;
            }
            
            try {
                await fetch(`/api/reservations/${reservationId}`, {
                    method: 'DELETE'
                });
                
                alert('Reservering succesvol verwijderd!');
                loadReservations(); // Reload the list
                
            } catch (error) {
                alert('Fout bij verwijderen reservering');
            }
        };
        
        // Load initial data
        loadRestaurants();
        loadReservations();
    </script>
</body>
</html>