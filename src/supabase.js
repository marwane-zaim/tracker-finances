import { createClient } from '@supabase/supabase-js'

const url  = import.meta.env.VITE_SUPABASE_URL
const aKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !aKey) {
  console.error('⚠️  Variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY manquantes dans .env.local')
}

export const supabase = createClient(url, aKey)
