// Import the function that creates a connection to Supabase
import { createClient } from '@supabase/supabase-js'

// Read the connection details from the private .env.local file.
// import.meta.env is how Vite hands those settings to the code.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Stop early with a clear message if a setting is missing,
// instead of failing later with a confusing error
if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase settings. Check your .env.local file.')
}

// Create ONE connection and export it so any file in the app can use it
export const supabase = createClient(supabaseUrl, supabaseKey)
