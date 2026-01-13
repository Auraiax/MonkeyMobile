import { Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Only import polyfill on native platforms
if (Platform.OS !== 'web') {
    require('react-native-url-polyfill/auto');
}

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://mvdthirneyfwyjojgdcc.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12ZHRoaXJuZXlmd3lqb2pnZGNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc0MDY3NDYsImV4cCI6MjA4Mjk4Mjc0Nn0.CpfNAWsX42fM7c4xCWLKBagm40To-xvF0zgAnLjkiGE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
