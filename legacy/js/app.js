// ============================================================
// BuildRush — Main Application Router
// ============================================================
// Hash-based routing for a single HTML file app.
// Manages page transitions and global state.
// ============================================================

import { projectState } from './state/projectState.js';
import { timerManager } from './state/timerManager.js';
import { getCurrentParticipantId, isSubmitted, isAdmin } from './utils/firebaseHelpers.js';

// Page modules (lazy loaded)
const pages = {};

// Current page cleanup function
let currentCleanup = null;

// Route definitions
const routes = {
    '': 'landing',
    'landing': 'landing',
    'register': 'register',
    'templates': 'templates',
    'builder': 'builder',
    'preview': 'preview',
    'submitted': 'submitted',
    'admin': 'adminDashboard',
    'admin/login': 'adminLogin',
    'admin/dashboard': 'adminDashboard',
    'admin/judge': 'judgeView',
    'admin/leaderboard': 'leaderboard',
    'leaderboard': 'leaderboard'
};

// Navigate to a route
export function navigate(route) {
    if (!route || route === '#') {
        window.location.hash = '';
    } else if (route.startsWith('#')) {
        window.location.hash = route;
    } else {
        window.location.hash = '#' + route;
    }
}

// Get current route
function getCurrentRoute() {
    const hash = window.location.hash.slice(1) || '';
    return hash.split('?')[0];
}

// Get query params from hash
export function getQueryParams() {
    const hash = window.location.hash.slice(1);
    const queryIndex = hash.indexOf('?');
    if (queryIndex === -1) return {};
    const params = new URLSearchParams(hash.slice(queryIndex));
    const result = {};
    for (const [key, value] of params) {
        result[key] = value;
    }
    return result;
}

// Load and render a page
async function loadPage(pageName) {
    const app = document.getElementById('app');
    
    // Cleanup previous page
    if (currentCleanup) {
        try { currentCleanup(); } catch(e) {}
        currentCleanup = null;
    }

    // Add page transition
    app.classList.add('page-transition-out');
    await new Promise(r => setTimeout(r, 150));

    let pageModule = pages[pageName];
    if (!pageModule) {
        try {
            pageModule = await import(`./pages/${pageName}.js`);
            pages[pageName] = pageModule;
        } catch (e) {
            console.error(`Failed to import page module: ${pageName}`, e);
            app.innerHTML = `
                <div class="error-page">
                    <div class="error-content">
                        <h1>⚠️ Page Not Found</h1>
                        <p>The page "${pageName}" could not be loaded.</p>
                        <button class="btn btn-primary" onclick="window.location.hash=''">Back to Home</button>
                    </div>
                </div>
            `;
            return;
        }
    }

    try {
        if (pageModule.render) {
            app.innerHTML = pageModule.render();
        }
    } catch (renderErr) {
        console.error(`Error rendering page ${pageName}:`, renderErr);
    }

    try {
        if (pageModule.init) {
            currentCleanup = pageModule.init() || null;
        }
    } catch (initErr) {
        console.error(`Error initializing page ${pageName}:`, initErr);
    }

    app.classList.remove('page-transition-out');
    app.classList.add('page-transition-in');
    setTimeout(() => app.classList.remove('page-transition-in'), 300);
}

// Route handler
function handleRoute() {
    const route = getCurrentRoute();
    const pageName = routes[route];

    if (pageName) {
        loadPage(pageName);
    } else {
        // Try to match partial routes
        const segments = route.split('/');
        if (segments[0] === 'admin') {
            const adminPage = routes[route] || 'adminDashboard';
            loadPage(adminPage);
        } else {
            loadPage('landing');
        }
    }
}

// Initialize app
function init() {
    // Handle hash changes
    window.addEventListener('hashchange', handleRoute);

    // Handle initial route
    handleRoute();

    // Check if participant has already submitted
    const participantId = getCurrentParticipantId();
    if (participantId && isSubmitted(participantId)) {
        const route = getCurrentRoute();
        if (['builder', 'templates'].includes(routes[route])) {
            navigate('submitted');
        }
    }
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

export default { navigate, getQueryParams };
