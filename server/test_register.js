require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function test() {
  const email = `test.${Date.now()}@lpu.in`;
  const { data, error } = await supabase.auth.signUp({
    email,
    password: 'Password123!',
    options: {
      data: {
        name: 'Test User',
        role: 'student'
      }
    }
  });

  if (error) {
    console.error('Registration failed:', error.message);
  } else {
    console.log('Registration success:', data.user.email);
  }
}

test();
