// Import the Supabase connection that was created in supabaseClient.js
import { supabase } from './supabaseClient'

// TEMPORARY TEST: ask Supabase for up to 5 rows from the "items" table.
// "async" means this function can wait for the internet reply before continuing.
async function testConnection() {
  // Listing the columns wanted instead of using select('*'),
  // because finder_code is not readable by the public.
  // "await" pauses here until Supabase answers.
  const { data, error } = await supabase
    .from('items')
    .select('id, name, status')
    .limit(5)

  // If Supabase sends back an error, show it in red in the console
  if (error) {
    console.error('Supabase test FAILED:', error.message)
  } else {
    // Otherwise show how many rows came back, and the rows themselves
    console.log('Supabase test OK. Rows returned:', data.length, data)
  }
}

// Run the test as soon as this file is loaded
testConnection()
