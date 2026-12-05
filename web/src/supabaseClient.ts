import { createClient } from '@supabase/supabase-js';

// A publishable key is intended for use in browser applications.
// Access is protected by Supabase Auth and Row Level Security policies.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zllqtmgohxqetfayairx.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_KxDNMkkpDsOR7ieKKzmTeA_UMQ316hF';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
