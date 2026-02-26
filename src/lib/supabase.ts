import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://jxmwgggroctphuilkotc.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc3YTVkNzQ1LTJiOTktNGEwZS1hYjA4LWRkNzBkMmQwOGNiNiJ9.eyJwcm9qZWN0SWQiOiJqeG13Z2dncm9jdHBodWlsa290YyIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzcyMDQ0NTQ1LCJleHAiOjIwODc0MDQ1NDUsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.qQVuFeRTEJlYfzjYrLnqYVf7GQysnyu8roFWNPVoAws';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };