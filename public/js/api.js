// API configuratie en helper functies
const API_BASE_URL = 'http://127.0.0.1:8000/api';

class API {
    constructor() {
        this.token = localStorage.getItem('auth_token');
    }

    // Helper voor API calls
    async makeRequest(url, options = {}) {
        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        if (this.token) {
            defaultHeaders['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            headers: defaultHeaders,
            ...options
        };

        try {
            const response = await fetch(`${API_BASE_URL}${url}`, config);
            
            if (response.status === 401) {
                // Token is verlopen of ongeldig
                this.logout();
                throw new Error('Session expired. Please login again.');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Authentication methods
    async register(userData) {
        const response = await this.makeRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        if (response.token) {
            this.setToken(response.token);
            localStorage.setItem('user_data', JSON.stringify(response.user));
        }
        
        return response;
    }

    async login(credentials) {
        const response = await this.makeRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (response.token) {
            this.setToken(response.token);
            localStorage.setItem('user_data', JSON.stringify(response.user));
        }
        
        return response;
    }

    async logout() {
        if (this.token) {
            try {
                await this.makeRequest('/auth/logout', {
                    method: 'POST'
                });
            } catch (error) {
                console.error('Logout error:', error);
            }
        }
        
        this.clearAuth();
    }

    async getUser() {
        return await this.makeRequest('/auth/user');
    }

    // Restaurant methods
    async getRestaurants() {
        return await this.makeRequest('/restaurants');
    }

    async getRestaurant(id) {
        return await this.makeRequest(`/restaurants/${id}`);
    }

    async getRestaurantTables(restaurantId) {
        return await this.makeRequest(`/restaurants/${restaurantId}/tables`);
    }

    async getRestaurantAvailability(restaurantId, date) {
        return await this.makeRequest(`/restaurants/${restaurantId}/availability/${date}`);
    }

    // Reservation methods
    async getReservations() {
        return await this.makeRequest('/reservations');
    }

    async getReservation(id) {
        return await this.makeRequest(`/reservations/${id}`);
    }

    async createReservation(reservationData) {
        return await this.makeRequest('/reservations', {
            method: 'POST',
            body: JSON.stringify(reservationData)
        });
    }

    async updateReservation(id, reservationData) {
        return await this.makeRequest(`/reservations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(reservationData)
        });
    }

    async deleteReservation(id) {
        return await this.makeRequest(`/reservations/${id}`, {
            method: 'DELETE'
        });
    }

    async checkAvailability(checkData) {
        return await this.makeRequest('/availability/check', {
            method: 'POST',
            body: JSON.stringify(checkData)
        });
    }

    // Auth helper methods
    setToken(token) {
        this.token = token;
        localStorage.setItem('auth_token', token);
    }

    clearAuth() {
        this.token = null;
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        // Redirect naar login als we op een beschermde pagina zijn
        const protectedPages = ['reservations.html', 'reserve.html'];
        const currentPage = window.location.pathname.split('/').pop();
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'login.html';
        }
        // Update UI
        updateAuthUI();
    }

    isAuthenticated() {
        return !!this.token;
    }

    getStoredUser() {
        const userData = localStorage.getItem('user_data');
        return userData ? JSON.parse(userData) : null;
    }
}

// Create global API instance
const api = new API();