import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Reads from .env (mobile/.env) at build time via Expo
// IMPORTANT: If the env var is missing, paste your full Supabase anon key as the fallback below.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://zpcdopatgcyphflnntfo.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'PASTE_YOUR_FULL_ANON_KEY_HERE';

if (!supabaseAnonKey || supabaseAnonKey === 'PASTE_YOUR_FULL_ANON_KEY_HERE') {
  console.error('[Supabase] ❌ EXPO_PUBLIC_SUPABASE_ANON_KEY is missing! Check mobile/.env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export const USE_SUPABASE = process.env.EXPO_PUBLIC_USE_SUPABASE === 'true';
