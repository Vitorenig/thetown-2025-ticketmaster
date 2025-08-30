// Supabase configuration - can be overridden with environment variables

// Safe environment variable access with fallbacks
const getEnvVar = (key: string, fallback: string): string => {
  try {
    // Check if we're in a Vite environment
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[key] || fallback;
    }
    // Fallback for other environments
    return fallback;
  } catch (error) {
    console.warn(`Environment variable ${key} not accessible, using fallback`);
    return fallback;
  }
};

// Default configuration values
const DEFAULT_PROJECT_ID = "uostzhlorijqfnsltnmo";
const DEFAULT_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvc3R6aGxvcmlqcWZuc2x0bm1vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0MjYxNDQsImV4cCI6MjA3MjAwMjE0NH0.h8Pvo8Cje3bQLyL4SX_5MGdhBMwu-BclUo_a6wrbN7E";

export const projectId = getEnvVar('VITE_PROJECT_ID', DEFAULT_PROJECT_ID);
export const publicAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY', DEFAULT_ANON_KEY);
export const supabaseUrl = getEnvVar('VITE_SUPABASE_URL', `https://${projectId}.supabase.co`);