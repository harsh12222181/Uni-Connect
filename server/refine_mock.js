require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function refine() {
  console.log('--- Refining Mock Data for Circle Visibility ---');

  // 1. Find Harsh Kumar
  const { data: harsh } = await supabase.from('users').select('id').eq('name', 'Harsh Kumar').single();
  if (!harsh) {
    console.error('Harsh Kumar not found');
    return;
  }

  // 2. Set half of Harsh's referrals to 'circle' and half to 'public'
  const { data: referrals } = await supabase.from('referrals').select('id').eq('posted_by', harsh.id);
  if (referrals && referrals.length > 0) {
    for (let i = 0; i < referrals.length; i++) {
      const visibility = i % 2 === 0 ? 'circle' : 'public';
      await supabase.from('referrals').update({ visibility_tier: visibility }).eq('id', referrals[i].id);
      console.log(`Updated referral ${referrals[i].id} visibility to ${visibility}`);
    }
  }

  // 3. Ensure all 15 aesthetic users have cv_raw_text and complete profiles
  const aestheticNames = ['Harsh Kumar', 'Simran Mehta', 'Shruti Mehta', 'Aarav Sharma', 'Saanvi Verma', 'Vihaan Gupta', 'Ananya Singh', 'Arjun Das', 'Ishani Patel', 'Krishna Reddy', 'Diya Iyer', 'Shaurya Mishra', 'Riya Pandey', 'Ishaan Jain', 'Kavya Ahuja'];
  
  for (const name of aestheticNames) {
    const { data: user } = await supabase.from('users').select('id, skills').eq('name', name).single();
    if (user) {
      await supabase.from('users').update({
        is_profile_complete: true,
        cv_raw_text: `Professional Profile of ${name}. Expertise in ${user.skills.join(', ')}. Passionate about solving complex problems.`
      }).eq('id', user.id);
    }
  }

  console.log('--- Refinement Completed! ---');
}

refine().catch(console.error);
