import { createClient } from '@supabase/supabase-js';

// Get these from your Supabase Dashboard -> Project Settings -> API
const supabaseUrl = 'https://mexxfvoehspxzzczwlmu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1leHhmdm9laHNweHp6Y3p3bG11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0MTE0NjYsImV4cCI6MjA4Njk4NzQ2Nn0.11w94Xdsu0G0iB1we9ijpssMeTLZh_SxlIFFXV5ur1c';

export const supabase = createClient(supabaseUrl, supabaseKey);