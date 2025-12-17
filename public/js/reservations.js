// Reservations page logic
let allReservations = [];
let editModal;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!requireAuth()) return;
    
    // Initialize modal
    editModal = new bootstrap.Modal(document.getElementById('editReservationModal'));
    
    // Load reservations
    loadReservations();
    
    // Setup filters
    setupFilters();
    
    // Setup edit form submission
    setupEditForm();
});

// Load user's reservations
async function loadReservations() {
    const container = document.getElementById('reservations-list');
    
    try {
        allReservations = await api.getReservations();
        displayReservations(allReservations);
        
    } catch (error) {
        console.error('Error loading reservations:', error);
        container.innerHTML = `
            <div class="alert alert-danger text-center" role="alert">
                <i class="bi bi-exclamation-triangle"></i>
                Er ging iets mis bij het laden van je reserveringen.
                <br><small>Fout: ${error.message}</small>
            </div>
        `;
    }
}

// Display reservations
function displayReservations(reservations) {
    const container = document.getElementById('reservations-list');
    
    if (reservations.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-calendar-x display-4 text-muted"></i>
                <h3 class="mt-3">Geen reserveringen gevonden</h3>
                <p class="text-muted">Je hebt nog geen reserveringen gemaakt.</p>
                <a href="index.html" class="btn btn-primary">
                    <i class="bi bi-plus"></i> Maak je eerste reservering
                </a>
            </div>
        `;
        return;
    }
    
    // Sort reservations by date (newest first)
    reservations.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
    
    container.innerHTML = reservations.map(reservation => `
        <div class="card mb-3 fade-in reservation-card" data-status="${reservation.status}">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title mb-0">
                                ${reservation.restaurant?.name || 'Restaurant'}
                            </h5>
                            <span class="badge status-${reservation.status} fs-6">
                                ${getStatusText(reservation.status)}
                            </span>
                        </div>
                        
                        <div class="row g-2 text-muted">
                            <div class="col-sm-6">
                                <i class="bi bi-calendar"></i> ${formatDate(reservation.date)}
                            </div>
                            <div class="col-sm-6">
                                <i class="bi bi-clock"></i> ${reservation.time}
                            </div>
                            <div class="col-sm-6">
                                <i class="bi bi-people"></i> ${reservation.party_size} personen
                            </div>
                            <div class="col-sm-6">
                                <i class="bi bi-hash"></i> Reservering #${reservation.id}
                            </div>
                        </div>
                        
                        ${reservation.special_requests ? `
                            <div class="mt-2">
                                <small class="text-muted">
                                    <i class="bi bi-chat-square-text"></i> ${reservation.special_requests}
                                </small>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="col-md-4 text-md-end">
                        <div class="btn-group-vertical d-grid gap-2">
                            ${reservation.status === 'pending' || reservation.status === 'confirmed' ? `
                                <button class="btn btn-outline-primary btn-sm" onclick="editReservation(${reservation.id})">
                                    <i class="bi bi-pencil"></i> Wijzigen
                                </button>
                                <button class="btn btn-outline-danger btn-sm" onclick="cancelReservation(${reservation.id})">
                                    <i class="bi bi-x-circle"></i> Annuleren
                                </button>
                            ` : ''}
                            
                            ${reservation.restaurant ? `
                                <a href="restaurant.html?id=${reservation.restaurant.id}" class="btn btn-outline-secondary btn-sm">
                                    <i class="bi bi-info-circle"></i> Restaurant Info
                                </a>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Setup filter functionality
function setupFilters() {
    const statusFilter = document.getElementById('status-filter');
    const dateFilter = document.getElementById('date-filter');
    const clearBtn = document.getElementById('clear-filters');
    
    statusFilter.addEventListener('change', applyFilters);
    dateFilter.addEventListener('change', applyFilters);
    
    clearBtn.addEventListener('click', () => {
        statusFilter.value = '';
        dateFilter.value = '';
        applyFilters();
    });
}

// Apply filters
function applyFilters() {
    const statusFilter = document.getElementById('status-filter').value;
    const dateFilter = document.getElementById('date-filter').value;
    
    let filtered = [...allReservations];
    
    if (statusFilter) {
        filtered = filtered.filter(r => r.status === statusFilter);
    }
    
    if (dateFilter) {
        filtered = filtered.filter(r => r.date === dateFilter);
    }
    
    displayReservations(filtered);
}

// Edit reservation
async function editReservation(reservationId) {
    try {
        const reservation = await api.getReservation(reservationId);
        
        // Populate form
        document.getElementById('edit-reservation-id').value = reservation.id;
        document.getElementById('edit-date').value = reservation.date;
        document.getElementById('edit-time').value = reservation.time;
        document.getElementById('edit-party-size').value = reservation.party_size;
        document.getElementById('edit-special-requests').value = reservation.special_requests || '';
        
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('edit-date').min = today;
        
        // Show modal
        editModal.show();
        
    } catch (error) {
        console.error('Error loading reservation:', error);
        showAlert('danger', 'Kon reservering niet laden voor bewerking.');
    }
}

// Setup edit form submission
function setupEditForm() {
    const saveBtn = document.getElementById('save-reservation-btn');
    
    saveBtn.addEventListener('click', async () => {
        const spinner = document.getElementById('save-spinner');
        const alertContainer = document.getElementById('edit-alert-container');
        
        alertContainer.innerHTML = '';
        spinner.style.display = 'inline-block';
        saveBtn.disabled = true;
        
        try {
            const reservationId = document.getElementById('edit-reservation-id').value;
            const updateData = {
                date: document.getElementById('edit-date').value,
                time: document.getElementById('edit-time').value,
                party_size: parseInt(document.getElementById('edit-party-size').value),
                special_requests: document.getElementById('edit-special-requests').value || null
            };
            
            await api.updateReservation(reservationId, updateData);
            
            showEditAlert('success', 'Reservering succesvol bijgewerkt!');
            
            // Reload reservations
            setTimeout(() => {
                editModal.hide();
                loadReservations();
            }, 1000);
            
        } catch (error) {
            console.error('Error updating reservation:', error);
            showEditAlert('danger', `Fout bij bijwerken: ${error.message}`);
        } finally {
            spinner.style.display = 'none';
            saveBtn.disabled = false;
        }
    });
}

// Cancel reservation
async function cancelReservation(reservationId) {
    if (!confirm('Weet je zeker dat je deze reservering wilt annuleren?')) {
        return;
    }
    
    try {
        await api.deleteReservation(reservationId);
        showAlert('success', 'Reservering succesvol geannuleerd.');
        loadReservations(); // Reload list
        
    } catch (error) {
        console.error('Error cancelling reservation:', error);
        showAlert('danger', `Fout bij annuleren: ${error.message}`);
    }
}

// Utility functions
function getStatusText(status) {
    const statusMap = {
        'pending': 'In behandeling',
        'confirmed': 'Bevestigd',
        'cancelled': 'Geannuleerd',
        'completed': 'Voltooid'
    };
    return statusMap[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('nl-NL', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function showAlert(type, message) {
    const container = document.getElementById('alert-container');
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    container.innerHTML = alertHTML;
    
    // Scroll to top to show alert
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showEditAlert(type, message) {
    const container = document.getElementById('edit-alert-container');
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    container.innerHTML = alertHTML;
}