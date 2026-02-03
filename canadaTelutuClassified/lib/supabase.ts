
import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    if (process.env.NODE_ENV === 'production') {
        console.warn('Supabase environment variables are missing. If this is during build, it might be expected if the route is dynamic.');
    } else {
        // In development, it's better to log a reminder
        console.warn('Missing Supabase environment variables. Please check your .env.local file.');
    }
}

export const supabase = createClient<Database>(supabaseUrl || 'https://placeholder.supabase.co', supabaseKey || 'placeholder');
