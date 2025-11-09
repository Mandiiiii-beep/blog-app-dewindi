/**
 * Handle user login
 */
async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    // Validation
    if (!username || !password) {
        showError('errorMessage', 'Please enter both username and password');
        return;
    }
    
    hideError('errorMessage');
    showLoading('loginBtn', 'Logging in...');
    
    try {
        const response = await apiRequest('login.php', 'POST', {
            username: username,
            password: password
        });
        
        // Save user data
        saveUser(response.data);
        
        // Show success message
        alert(response.message);
        
    // Mark that the user just logged in so we can show a one-time welcome banner
    try { sessionStorage.setItem('justLoggedIn', '1'); } catch (e) {}
    // Redirect to home page
    window.location.href = 'home.html';
        
    } catch (error) {
        showError('errorMessage', error.message);
        hideLoading('loginBtn');
    }
}

/**
 * Handle user registration
 */
async function handleRegister(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validation
    if (!username || !email || !password || !confirmPassword) {
        showError('errorMessage', 'Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        showError('errorMessage', 'Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        showError('errorMessage', 'Password must be at least 6 characters long');
        return;
    }
    
    // Username validation
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showError('errorMessage', 'Username can only contain letters, numbers, and underscores');
        return;
    }
    
    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('errorMessage', 'Please enter a valid email address');
        return;
    }
    
    hideError('errorMessage');
    showLoading('registerBtn', 'Creating account...');
    
    try {
        const response = await apiRequest('register.php', 'POST', {
            username: username,
            email: email,
            password: password
        });
        
        // Save user data
        saveUser(response.data);
        
        // Show success message
        alert(response.message);
        
    // Mark that the user just registered so the next time they land on home we greet them with "Hi"
    try { sessionStorage.setItem('justRegistered', '1'); } catch (e) {}
    // Redirect to profile page after successful registration
    window.location.href = 'profile.html';
        
    } catch (error) {
        showError('errorMessage', error.message);
        hideLoading('registerBtn');
    }
}

// Attach event listeners when page loads
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Redirect to home if already logged in
    if (isLoggedIn() && (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html'))) {
        window.location.href = 'home.html';
    }
});