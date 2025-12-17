// Authentication management
function updateAuthUI() {
    const isAuthenticated = api.isAuthenticated();
    const user = api.getStoredUser();

    // Navigation elements
    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');
    const navUser = document.getElementById('nav-user');
    const navReservations = document.getElementById('nav-reservations');
    const userNameSpan = document.getElementById('user-name');

    if (isAuthenticated && user) {
        // Show user menu, hide login/register
        if (navLogin) navLogin.style.display = 'none';
        if (navRegister) navRegister.style.display = 'none';
        if (navUser) navUser.style.display = 'block';
        if (navReservations) navReservations.style.display = 'block';
        if (userNameSpan) userNameSpan.textContent = user.name;
    } else {
        // Show login/register, hide user menu
        if (navLogin) navLogin.style.display = 'block';
        if (navRegister) navRegister.style.display = 'block';
        if (navUser) navUser.style.display = 'none';
        if (navReservations) navReservations.style.display = 'none';
    }
}

// Logout handler
function setupLogoutHandler() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            try {
                await api.logout();
                showAlert('success', 'Je bent succesvol uitgelogd.');
                
                // Redirect naar home page na 1 seconde
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } catch (error) {
                console.error('Logout error:', error);
                // Force logout even if API call fails
                api.clearAuth();
                window.location.href = 'index.html';
            }
        });
    }
}

// Check if user is authenticated for protected pages
function requireAuth() {
    if (!api.isAuthenticated()) {
        showAlert('warning', 'Je moet ingelogd zijn om deze pagina te bezoeken.');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return false;
    }
    return true;
}

// Initialize auth UI on page load
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    setupLogoutHandler();
});