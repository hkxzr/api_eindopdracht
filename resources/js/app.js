import './bootstrap';

// Main application logic voor index.html
document.addEventListener('DOMContentLoaded', function() {
    // Zet datum input op vandaag
    const searchDateInput = document.getElementById('search-date');
    if (searchDateInput) {
        const today = new Date().toISOString().split('T')[0];
        searchDateInput.value = today;
    }

    // Load restaurants on page load
    loadRestaurants();

    // Setup search functionality
    setupSearch();
});

// Load en display restaurants
async function loadRestaurants(searchTerm = '') {
    const restaurantsContainer = document.getElementById('restaurants-list');
    
    try {
        // Show loading spinner
        restaurantsContainer.innerHTML = `
            <div class="col-12 text-center">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Laden...</span>
                </div>
                <p class="mt-2">Restaurants laden...</p>
            </div>
        `;

        const response = await api.getRestaurants();
        console.log('API Response:', response); // Debug log
        
        // Extract restaurants array from response - handle different response formats
        let restaurants;
        if (Array.isArray(response)) {
            restaurants = response;
        } else if (response && response.data && Array.isArray(response.data)) {
            restaurants = response.data;
        } else if (response && Array.isArray(response.restaurants)) {
            restaurants = response.restaurants;
        } else {
            console.error('Unexpected API response format:', response);
            restaurants = [];
        }
        
        // Filter restaurants if search term provided
        let filteredRestaurants = restaurants;
        if (searchTerm && restaurants.length > 0) {
            filteredRestaurants = restaurants.filter(restaurant => 
                restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                restaurant.city.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        displayRestaurants(filteredRestaurants);

    } catch (error) {
        console.error('Error loading restaurants:', error);
        restaurantsContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger text-center" role="alert">
                    <i class="bi bi-exclamation-triangle"></i>
                    Er ging iets mis bij het laden van restaurants. Probeer het opnieuw.
                    <br><small>Fout: ${error.message}</small>
                </div>
            </div>
        `;
    }
}

// Display restaurants in grid
function displayRestaurants(restaurants) {
    const restaurantsContainer = document.getElementById('restaurants-list');
    
    if (!restaurants || restaurants.length === 0) {
        restaurantsContainer.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info" role="alert">
                    <i class="bi bi-info-circle"></i>
                    Geen restaurants gevonden.
                </div>
            </div>
        `;
        return;
    }

    restaurantsContainer.innerHTML = restaurants.map(restaurant => `
        <div class="col-lg-4 col-md-6 mb-4 fade-in">
            <div class="card restaurant-card h-100">
                <img src="${restaurant.image || 'https://via.placeholder.com/400x200/6c757d/fff?text=Restaurant'}" 
                     class="card-img-top" alt="${restaurant.name}">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${restaurant.name}</h5>
                    <p class="card-text text-muted">
                        <i class="bi bi-geo-alt"></i> ${restaurant.address}, ${restaurant.city}
                    </p>
                    <p class="card-text">${restaurant.description || 'Geen beschrijving beschikbaar.'}</p>
                    <div class="mt-auto">
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">
                                <i class="bi bi-clock"></i> ${restaurant.opening_hours || 'Zie website'}
                            </small>
                        </div>
                        <div class="mt-3">
                            <a href="/restaurant?id=${restaurant.id}" class="btn btn-primary">
                                <i class="bi bi-calendar-plus"></i> Reserveren
                            </a>
                            <a href="/restaurant?id=${restaurant.id}" class="btn btn-outline-secondary">
                                <i class="bi bi-info-circle"></i> Details
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Setup search functionality
function setupSearch() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-restaurant');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', handleSearch);
        
        // Search on Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
}

// Handle search
async function handleSearch() {
    const searchTerm = document.getElementById('search-restaurant').value.trim();
    await loadRestaurants(searchTerm);
    
    // Scroll to results
    const restaurantsSection = document.getElementById('restaurants');
    if (restaurantsSection) {
        restaurantsSection.scrollIntoView({ 
            behavior: 'smooth' 
        });
    }
}

// Utility function voor alerts
window.showAlert = function(type, message, container = null) {
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    if (container) {
        container.innerHTML = alertHTML + container.innerHTML;
    } else {
        // Find first container or create one
        const mainContainer = document.querySelector('.container');
        if (mainContainer) {
            const alertContainer = document.createElement('div');
            alertContainer.innerHTML = alertHTML;
            mainContainer.insertBefore(alertContainer.firstElementChild, mainContainer.firstChild);
        }
    }
}

// Make functions globally available
window.loadRestaurants = loadRestaurants;
window.displayRestaurants = displayRestaurants;
