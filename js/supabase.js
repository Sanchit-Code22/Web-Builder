// ============================================================
// BuildRush Supabase Configuration
// ============================================================
// Replace these placeholder values with your actual Supabase
// project config
// ============================================================

const SUPABASE_URL = 'https://uhdcdzwrfpespcoveces.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoZGNkendyZnBlc3Bjb3ZlY2VzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMTg2NjEsImV4cCI6MjEwNDg5NDY2MX0.HQyx84oMKt_wrpyY3er5gJwx9V3af4WNj3tqDvGJF58';

// Initialize Supabase client using CDN global
const supabase = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// Check if Supabase is configured
function isSupabaseConfigured() {
    return SUPABASE_URL !== 'YOUR_SUPABASE_URL';
}

export { supabase, isSupabaseConfigured };
