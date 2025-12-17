// Restaurant detail and reservation logic
let currentRestaurant = null;
let selectedTime = null;
let selectedTable = null;

document.addEventListener('DOMContentLoaded', function() {
    // Get restaurant ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const restaurantId = urlParams.get('id');
    
    if (!restaurantId) {
        window.location.href = 'index.html';
        return;
    }
    
    loadRestaurantDetails(restaurantId);
    setupReservationForm(restaurantId);
});

// Load restaurant details
async function loadRestaurantDetails(restaurantId) {
    const container = document.getElementById('restaurant-details');
    
    try {
        currentRestaurant = await api.getRestaurant(restaurantId);
        displayRestaurantDetails(currentRestaurant);
        
        // Show reservation form if user is authenticated
        if (api.isAuthenticated()) {
            document.getElementById('reservation-section').style.display = 'block';
        }
        
    } catch (error) {
        console.error('Error loading restaurant:', error);
        container.innerHTML = `
            <div class="alert alert-danger text-center" role="alert">
                <i class="bi bi-exclamation-triangle"></i>
                Restaurant niet gevonden of fout bij het laden.
                <br><a href="index.html" class="btn btn-primary mt-2">Terug naar overzicht</a>
            </div>
        `;
    }
}

// Display restaurant details
function displayRestaurantDetails(restaurant) {
    const container = document.getElementById('restaurant-details');
    
    container.innerHTML = `
        <div class="row">
            <div class="col-lg-6 mb-4">
                <img src="${restaurant.image || 'https://via.placeholder.com/600x400/6c757d/fff?text=Restaurant'}" 
                     class="img-fluid rounded shadow" alt="${restaurant.name}">
            </div>
            <div class="col-lg-6">
                <h1 class="display-5 fw-bold">${restaurant.name}</h1>
                <p class="lead text-muted">
                    <i class="bi bi-geo-alt"></i> ${restaurant.address}, ${restaurant.city} ${restaurant.postal_code || ''}
                </p>
                
                ${restaurant.description ? `<p class="fs-5">${restaurant.description}</p>` : ''}
                
                <div class="row g-3 my-4">
                    <div class="col-sm-6">
                        <div class="d-flex align-items-center">
                            <i class="bi bi-clock text-primary me-2"></i>
                            <div>
                                <strong>Openingstijden</strong><br>
                                <small class="text-muted">${restaurant.opening_hours || 'Zie website'}</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-sm-6">
                        <div class="d-flex align-items-center">
                            <i class="bi bi-telephone text-primary me-2"></i>
                            <div>
                                <strong>Telefoon</strong><br>
                                <small class="text-muted">${restaurant.phone || 'Niet beschikbaar'}</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-sm-6">
                        <div class="d-flex align-items-center">
                            <i class="bi bi-envelope text-primary me-2"></i>
                            <div>
                                <strong>Email</strong><br>
                                <small class="text-muted">${restaurant.email || 'Niet beschikbaar'}</small>
                            </div>
                        </div>
                    </div>
                </div>
                
                ${!api.isAuthenticated() ? `
                    <div class="alert alert-info">
                        <i class="bi bi-info-circle"></i>
                        <strong>Reservering maken?</strong> 
                        <a href="login.html" class="alert-link">Log in</a> of 
                        <a href="register.html" class="alert-link">maak een account aan</a> om te reserveren.
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Setup reservation form
function setupReservationForm(restaurantId) {
    const form = document.getElementById('reservation-form');
    const dateInput = document.getElementById('reservation-date');
    const partySizeSelect = document.getElementById('party-size');
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
    
    // Listen for date and party size changes
    dateInput.addEventListener('change', loadAvailability);
    partySizeSelect.addEventListener('change', loadAvailability);
    
    // Handle form submission
    if (form) {
        form.addEventListener('submit', handleReservationSubmit);
    }
}

// Load availability when date/party size changes
async function loadAvailability() {
    const date = document.getElementById('reservation-date').value;
    const partySize = document.getElementById('party-size').value;
    
    if (!date || !partySize) {
        resetTimeSlots();
        return;
    }
    
    try {
        // Load time slots
        const availability = await api.getRestaurantAvailability(currentRestaurant.id, date);
        displayTimeSlots(availability.time_slots || []);
        
    } catch (error) {
        console.error('Error loading availability:', error);
        resetTimeSlots();
        showReservationAlert('warning', 'Kon beschikbaarheid niet laden. Probeer het opnieuw.');
    }
}

// Display available time slots
function displayTimeSlots(timeSlots) {
    const container = document.getElementById('time-slots');
    
    if (timeSlots.length === 0) {
        container.innerHTML = '<p class="text-muted">Geen beschikbare tijden voor deze datum.</p>';
        return;
    }
    
    container.innerHTML = timeSlots.map(slot => `
        <button type="button" class="time-slot btn btn-outline-primary" 
                data-time="${slot.time}" 
                ${!slot.available ? 'disabled' : ''}>
            ${slot.time}
        </button>
    `).join('');
    
    // Add click handlers to time slots
    container.querySelectorAll('.time-slot:not([disabled])').forEach(btn => {
        btn.addEventListener('click', function() {
            selectTimeSlot(this);
        });
    });
}

// Reset time slots
function resetTimeSlots() {
    const container = document.getElementById('time-slots');
    container.innerHTML = '<p class="text-muted">Selecteer eerst een datum en aantal personen</p>';
    selectedTime = null;
    hideTableSelection();
    updateSubmitButton();
}

// Select time slot
function selectTimeSlot(button) {
    // Remove previous selection
    document.querySelectorAll('.time-slot').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Select current button
    button.classList.add('selected');
    selectedTime = button.dataset.time;
    
    // Load available tables for this time
    loadAvailableTables();
    updateSubmitButton();
}

// Load available tables
async function loadAvailableTables() {
    if (!selectedTime) return;
    
    try {
        const tablesResponse = await api.getRestaurantTables(currentRestaurant.id);
        const tables = tablesResponse.tables || [];
        const partySize = parseInt(document.getElementById('party-size').value);
        
        // Filter tables by capacity
        const suitableTables = tables.filter(table => table.capacity >= partySize);
        
        if (suitableTables.length > 0) {
            displayTables(suitableTables);
            showTableSelection();
        } else {
            hideTableSelection();
            showReservationAlert('warning', 'Geen geschikte tafels beschikbaar voor dit aantal personen.');
        }
        
    } catch (error) {
        console.error('Error loading tables:', error);
        hideTableSelection();
        showReservationAlert('warning', 'Kon tafels niet laden.');
    }
}

// Display available tables
function displayTables(tables) {
    const container = document.getElementById('available-tables');
    
    container.innerHTML = tables.map(table => `
        <div class="col-md-6 mb-3">
            <div class="table-card card h-100" data-table-id="${table.id}">
                <div class="card-body text-center">
                    <h6 class="card-title">Tafel ${table.table_number}</h6>
                    <p class="card-text">
                        <i class="bi bi-people"></i> Tot ${table.capacity} personen<br>
                        ${table.description ? `<small class="text-muted">${table.description}</small>` : ''}
                    </p>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add click handlers to table cards
    container.querySelectorAll('.table-card').forEach(card => {
        card.addEventListener('click', function() {
            selectTable(this);
        });
    });
}

// Select table
function selectTable(card) {
    // Remove previous selection
    document.querySelectorAll('.table-card').forEach(c => {
        c.classList.remove('selected');
    });
    
    // Select current card
    card.classList.add('selected');
    selectedTable = parseInt(card.dataset.tableId);
    updateSubmitButton();
}

// Show/hide table selection
function showTableSelection() {
    document.getElementById('table-selection').style.display = 'block';
}

function hideTableSelection() {
    document.getElementById('table-selection').style.display = 'none';
    selectedTable = null;
}

// Update submit button state
function updateSubmitButton() {
    const submitBtn = document.querySelector('#reservation-form button[type="submit"]');
    const isValid = selectedTime && selectedTable;
    
    if (submitBtn) {
        submitBtn.disabled = !isValid;
    }
}

// Handle reservation form submission
async function handleReservationSubmit(e) {
    e.preventDefault();
    
    if (!api.isAuthenticated()) {
        showReservationAlert('warning', 'Je moet ingelogd zijn om een reservering te maken.');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const spinner = document.getElementById('reserve-spinner');
    const text = document.getElementById('reserve-text');
    
    // Show loading state
    spinner.style.display = 'inline-block';
    text.textContent = 'Reservering plaatsen...';
    submitBtn.disabled = true;
    
    try {
        const reservationData = {
            restaurant_id: currentRestaurant.id,
            table_id: selectedTable,
            date: document.getElementById('reservation-date').value,
            time: selectedTime,
            party_size: parseInt(document.getElementById('party-size').value),
            special_requests: document.getElementById('special-requests').value || null
        };
        
        const response = await api.createReservation(reservationData);
        
        showReservationAlert('success', 
            `Reservering succesvol geplaatst! Referentienummer: #${response.id}`
        );
        
        // Reset form after successful reservation
        setTimeout(() => {
            window.location.href = 'reservations.html';
        }, 2000);
        
    } catch (error) {
        console.error('Reservation error:', error);
        showReservationAlert('danger', 
            `Reservering mislukt: ${error.message}`
        );
    } finally {
        // Reset button state
        spinner.style.display = 'none';
        text.textContent = 'Reservering Bevestigen';
        updateSubmitButton(); // This will re-enable if valid
    }
}

// Show reservation alerts
function showReservationAlert(type, message) {
    const container = document.getElementById('reservation-alert-container');
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    container.innerHTML = alertHTML;
}