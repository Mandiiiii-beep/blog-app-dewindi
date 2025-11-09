/**
 * Global configuration
 */
const CONFIG = {
    API_BASE_URL: 'api/',
    STORAGE_KEY: 'blog_user'
};

/**
 * Show error message
 * @param {string} elementId - ID of error message element
 * @param {string} message - Error message to display
 */
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            errorElement.classList.remove('show');
        }, 5000);
    }
}

/**
 * Hide error message
 * @param {string} elementId - ID of error message element
 */
function hideError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.classList.remove('show');
    }
}

/**
 * Show loading state
 * @param {string} buttonId - ID of button element
 * @param {string} text - Loading text
 */
function showLoading(buttonId, text = 'Loading...') {
    const button = document.getElementById(buttonId);
    if (button) {
        button.disabled = true;
        button.dataset.originalText = button.innerHTML;
        button.innerHTML = `<span>${text}</span>`;
    }
}

/**
 * Hide loading state
 * @param {string} buttonId - ID of button element
 */
function hideLoading(buttonId) {
    const button = document.getElementById(buttonId);
    if (button) {
        button.disabled = false;
        if (button.dataset.originalText) {
            button.innerHTML = button.dataset.originalText;
        }
    }
}

/**
 * Get current user from session storage
 * @returns {object|null} User object or null
 */
function getCurrentUser() {
    // Prefer sessionStorage for current session, but fall back to other common keys
    const keysToCheck = [CONFIG.STORAGE_KEY, 'currentUser'];

    for (const key of keysToCheck) {
        const s = sessionStorage.getItem(key);
        if (s) {
            try { return JSON.parse(s); } catch (e) { return null; }
        }
    }

    // Also check localStorage for compatibility with other pages
    for (const key of keysToCheck) {
        const s = localStorage.getItem(key);
        if (s) {
            try { return JSON.parse(s); } catch (e) { return null; }
        }
    }

    return null;
}

/**
 * Save user to session storage
 * @param {object} user - User object
 */
function saveUser(user) {
    // Save to sessionStorage for current session and to localStorage for compatibility
    try {
        sessionStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(user));
    } catch (e) { /* ignore */ }
    try {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } catch (e) { /* ignore */ }
}

/**
 * Remove user from session storage
 */
function removeUser() {
    try { sessionStorage.removeItem(CONFIG.STORAGE_KEY); } catch (e) {}
    try { sessionStorage.removeItem('currentUser'); } catch (e) {}
    try { localStorage.removeItem('currentUser'); } catch (e) {}
    try { localStorage.removeItem(CONFIG.STORAGE_KEY); } catch (e) {}
}

/**
 * Check if user is logged in
 * @returns {boolean} True if logged in
 */
function isLoggedIn() {
    return getCurrentUser() !== null;
}

/**
 * Redirect to login if not authenticated
 */
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
    }
}

/**
 * Make API request
 * @param {string} endpoint - API endpoint
 * @param {string} method - HTTP method
 * @param {object} data - Request data
 * @returns {Promise} API response
 */
async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(CONFIG.API_BASE_URL + endpoint, options);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message || 'Request failed');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * Format date to readable string
 * @param {string} dateString - Date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
function truncateText(text, maxLength = 150) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

/**
 * Convert markdown to HTML (simple implementation)
 * @param {string} markdown - Markdown text
 * @returns {string} HTML string
 */
function markdownToHtml(markdown) {
    let html = markdown;
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold and Italic
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // Lists
    html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    
    // Line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br>');
    
    // Wrap in paragraphs
    html = '<p>' + html + '</p>';
    
    return html;
}

/**
 * Update authentication buttons in navigation
 */
function updateAuthButtons() {
    const authButtonsContainer = document.getElementById('authButtons');
    if (!authButtonsContainer) return;
    // Keep the static header on the home page (home.html) intact — do not overwrite it
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === 'home.html') return;

    // Update header auth area on other pages so we can show appropriate buttons for guests vs users
    
    const user = getCurrentUser();
    
    if (user) {
        // User is logged in
        // Profile page: show only a Logout button styled like other pages (no search, no create/username)
        if (page === 'profile.html') {
            // Make the profile header mirror `home.html` header: Home + search + Logout (btn-primary)
            // Insert search container if missing
            let search = document.querySelector('.main-nav .search-container');
            const nav = document.querySelector('.main-nav');
            if (!search && nav) {
                const searchDiv = document.createElement('div');
                searchDiv.className = 'search-container';
                searchDiv.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="m21 21-4.35-4.35"></path>
                    </svg>
                    <input type="text" id="searchInput" placeholder="Search blogs..." class="search-input">
                `;
                try { nav.insertBefore(searchDiv, authButtonsContainer); } catch (e) { nav.appendChild(searchDiv); }
            }

            // Set auth buttons to a Logout link styled like home (btn-primary) and do NOT include profile icon
            authButtonsContainer.innerHTML = `
                <a href="javascript:void(0)" onclick="handleLogout()" class="btn-primary" title="Logout">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                    <span>Logout</span>
                </a>
            `;

            // Remove any leftover username/user-info or extra Create buttons in header
            const headerCreate = document.querySelector('.main-nav .user-info');
            if (headerCreate) headerCreate.remove();
            const extraCreate = document.querySelector('.main-nav a.btn-primary:not([title="Logout"])');
            if (extraCreate) extraCreate.remove();
        }
        // For the single blog view, mirror the `home.html` header: no Create link or username,
        // only Logout and Profile avatar (search is inserted separately below).
        else if (page === 'view.html') {
            authButtonsContainer.innerHTML = `
                <button onclick="handleLogout()" class="btn-primary">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                    <span>Logout</span>
                </button>
                <a href="profile.html" class="header-avatar-btn" title="Profile" aria-label="Profile">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </a>
            `;

            // ensure search container exists (same insertion as home)
            let search = document.querySelector('.search-container');
            if (!search) {
                const nav = document.querySelector('.main-nav');
                if (nav) {
                    const searchDiv = document.createElement('div');
                    searchDiv.className = 'search-container';
                    searchDiv.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.35-4.35"></path>
                        </svg>
                        <input type="text" id="searchInput" placeholder="Search blogs..." class="search-input">
                    `;
                    try { nav.insertBefore(searchDiv, authButtonsContainer); } catch (e) { nav.appendChild(searchDiv); }
                }
            }
        } else {
            // Default header for logged-in users on other pages: show Create, username, optional Admin and Logout
            let html = `
                <a href="create-blog.html" class="btn-primary">
                    <span>Create</span>
                </a>
                <div class="user-info">
                    <span>${user.username}</span>
                </div>
            `;

            if (user.role && user.role === 'admin') {
                html += `
                    <a href="admin.html" class="btn-secondary" style="margin-left:8px;">Admin</a>
                `;
            }

            html += `
                <button onclick="handleLogout()" class="btn-secondary">
                    Logout
                </button>
            `;

            authButtonsContainer.innerHTML = html;
        }
    } else {
        // User is not logged in — render same markup as index.html for consistency
        authButtonsContainer.innerHTML = `
            <a href="login.html" class="btn-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                    <polyline points="10 17 15 12 10 7"></polyline>
                    <line x1="15" y1="12" x2="3" y2="12"></line>
                </svg>
                <span>Login</span>
            </a>
            <a href="register.html" class="btn-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="8.5" cy="7" r="4"></circle>
                    <line x1="20" y1="8" x2="20" y2="14"></line>
                    <line x1="23" y1="11" x2="17" y2="11"></line>
                </svg>
                <span>Register</span>
            </a>
        `;
    }
}

/**
 * Adjust home/logo links depending on authentication state.
 * - Guests: Home links should point to index.html
 * - Logged-in users: Home links should point to home.html
 */
function updateHomeLinkTargets() {
    const user = getCurrentUser();
    const target = user ? 'home.html' : 'index.html';

    // Update nav links that represent Home (by text or by existing href)
    const navLinks = document.querySelectorAll('.main-nav .nav-link');
    navLinks.forEach(a => {
        const text = (a.textContent || '').trim().toLowerCase();
        const href = (a.getAttribute('href') || '').toLowerCase();
        if (text === 'home' || href.endsWith('home.html') || href.endsWith('index.html')) {
            a.setAttribute('href', target);
        }
    });

    // Update site logo click behavior
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.onclick = () => { window.location.href = target; };
    }
}

/**
 * Show a bold guest message on `index.html` telling guests to login to see more articles.
 */
function updateGuestIndexMessage() {
    const el = document.getElementById('guestIndexMessage');
    if (!el) return;
    const blogsContainer = document.getElementById('blogsContainer');
    if (!isLoggedIn()) {
        el.innerHTML = `<p class="guest-note">Please login or register to see more articles.</p>`;
        // If there's a blogs container, place the message after it and center it
            if (blogsContainer && blogsContainer.parentNode) {
            blogsContainer.parentNode.insertBefore(el, blogsContainer.nextSibling);
            el.style.textAlign = 'center';
            // add a slightly larger gap between the blogs and the guest message
            el.style.marginTop = 'var(--spacing-lg)';
            el.style.marginBottom = 'var(--spacing-lg)';
        }
    } else {
        // remove message for logged-in users
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }
}

/**
 * Handle logout
 */
async function handleLogout() {
    try {
        await apiRequest('logout.php', 'POST');
        removeUser();
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        // Even if API fails, clear local session
        removeUser();
        window.location.href = 'index.html';
    }
}

// Initialize auth buttons on page load
document.addEventListener('DOMContentLoaded', () => {
    updateAuthButtons();
    // Prevent non-logged-in users from accessing home.html
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === 'home.html' && !isLoggedIn()) {
        // redirect guests to public index
        window.location.href = 'index.html';
        return;
    }
    // Adjust home/logo targets depending on auth
    updateHomeLinkTargets();
    // Show guest message on index if needed
    updateGuestIndexMessage();
});