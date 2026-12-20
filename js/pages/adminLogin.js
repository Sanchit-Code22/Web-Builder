import { navigate } from '../app.js';
import { signInAdmin, isAdmin } from '../utils/firebaseHelpers.js';

export function render() {
    return `
        <div class="admin-login-wrapper">
            <div class="admin-login-card">
                <h2>BuildRush</h2>
                <p style="margin-bottom: 2rem; color: #aaa;">Admin & Judge Portal</p>
                
                <button id="btn-admin-google" class="admin-btn admin-btn-primary">
                    Sign in with Google
                </button>
                
                <button id="btn-admin-guest" class="admin-btn admin-btn-outline">
                    Continue as Guest Admin
                </button>
                
                <div style="margin-top: 2rem;">
                    <a href="#" id="link-back-home" style="color: #888; text-decoration: none; font-size: 0.875rem;">&larr; Back to Home</a>
                </div>
            </div>
        </div>
    `;
}

export function init() {
    // If already logged in, redirect
    if (isAdmin()) {
        navigate('#admin/dashboard');
        return;
    }

    const btnGoogle = document.getElementById('btn-admin-google');
    const btnGuest = document.getElementById('btn-admin-guest');
    const linkHome = document.getElementById('link-back-home');

    const handleLogin = async (e) => {
        try {
            if (e.target.id === 'btn-admin-google') {
                btnGoogle.textContent = 'Signing in...';
                await signInAdmin();
            } else {
                // For guest admin, we also just call signInAdmin (it handles offline/mock login)
                // Assuming offline mode for guest if firebase not configured, or a mocked action.
                localStorage.setItem('buildrush-admin', 'true');
            }
            navigate('#admin/dashboard');
        } catch (error) {
            console.error('Login error:', error);
            alert('Login failed. Please try again.');
            btnGoogle.textContent = 'Sign in with Google';
        }
    };

    btnGoogle.addEventListener('click', handleLogin);
    btnGuest.addEventListener('click', handleLogin);
    
    linkHome.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('#');
    });

    return () => {
        btnGoogle.removeEventListener('click', handleLogin);
        btnGuest.removeEventListener('click', handleLogin);
    };
}
