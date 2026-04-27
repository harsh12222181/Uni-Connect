require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error("Error: SUPABASE_SERVICE_KEY is missing in .env file.");
  console.error("Please add it to server/.env to run the seeder (you can find it in Supabase Dashboard > Project Settings > API).");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// Helper for random selection
const randomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomElements = (arr, count) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// --- Mock Data Pools ---
const firstNames = ['Aarav', 'Vihaan', 'Aditya', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya', 'Diya', 'Saanvi', 'Aanya', 'Priya', 'Riya', 'Aarohi', 'Ananya', 'Avni', 'Ishita', 'Kavya', 'Rahul', 'Vikram', 'Rohan', 'Neha', 'Pooja', 'Shruti', 'Karan', 'Sneha', 'Amit', 'Nikhil', 'Simran', 'Tanvi', 'Varun', 'Tarun', 'Sanjay', 'Geeta', 'Meera', 'Ravi', 'Akash', 'Gaurav', 'Manish', 'Kunal', 'Ritu', 'Swati', 'Pankaj', 'Suresh', 'Deepak'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Patel', 'Singh', 'Kumar', 'Das', 'Bose', 'Nair', 'Reddy', 'Rao', 'Iyer', 'Pillai', 'Joshi', 'Mishra', 'Pandey', 'Dubey', 'Tiwari', 'Yadav', 'Chauhan', 'Thakur', 'Jain', 'Shah', 'Mehta', 'Desai', 'Bhat', 'Kaur', 'Khatri', 'Ahuja', 'Kapoor'];
const branches = ['Computer Science', 'Information Technology', 'Electronics and Communication', 'Data Science', 'Artificial Intelligence', 'Software Engineering'];
const years = ['2023', '2024', '2025', '2026', '2027'];
const techSkills = ['React', 'Node.js', 'Python', 'Django', 'Machine Learning', 'Data Science', 'AWS', 'Docker', 'Kubernetes', 'Java', 'Spring Boot', 'C++', 'Go', 'Flutter', 'React Native', 'SQL', 'MongoDB', 'PostgreSQL', 'Redis', 'GraphQL', 'Next.js', 'Vue.js', 'Angular', 'TensorFlow', 'PyTorch', 'Azure', 'GCP'];

const companies = ['Amazon', 'Microsoft', 'Google', 'Atlassian', 'Flipkart', 'Zoho', 'Paytm', 'CRED', 'TCS', 'Infosys', 'Wipro', 'HCL', 'Tech Mahindra', 'Swiggy', 'Zomato', 'Uber', 'Ola'];
const locations = ['Bangalore, KA', 'Hyderabad, TS', 'Pune, MH', 'Gurugram, HR', 'Chennai, TN', 'Noida, UP', 'Remote (India)'];
const referralRoles = ['Frontend Engineer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'Machine Learning Engineer', 'DevOps Engineer', 'Cloud Architect', 'Product Manager', 'SDE-1', 'SDE-2'];
const jobTypes = ['internship', 'full-time', 'part-time', 'contract'];

async function seed() {
  console.log('Starting seed process...');

  const createdUserIds = [];

  // Generate 47 Users
  for (let i = 0; i < 47; i++) {
    const firstName = randomElement(firstNames);
    const lastName = randomElement(lastNames);
    const name = `${firstName} ${lastName}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 1000)}@lpu.in`;
    const password = 'Password123!';
    
    // Distribute roles: mostly students, some alumni, few mentors
    const roleRand = Math.random();
    let role = 'student';
    if (roleRand > 0.85) role = 'mentor';
    else if (roleRand > 0.6) role = 'alumni';

    const branch = randomElement(branches);
    const year = randomElement(years);
    const bio = `Passionate ${role} from LPU. specialized in ${branch}. Always eager to learn new technologies and connect with like-minded individuals.`;
    
    // Pick 3-6 random skills
    const numSkills = Math.floor(Math.random() * 4) + 3;
    const userSkills = randomElements(techSkills, numSkills);

    console.log(`Creating user ${i + 1}/47: ${email}`);

    // Create user in auth.users via admin API (bypasses email confirmation if configured)
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role }
    });

    if (authError) {
      console.error(`Error creating auth user ${email}:`, authError.message);
      continue;
    }

    const userId = authData.user.id;
    createdUserIds.push(userId);

    // Give the database trigger a moment to run and create the public.users record
    await new Promise(res => setTimeout(res, 500));

    // Update public profile with skills, branch, bio, etc.
    const { error: updateError } = await supabase
      .from('users')
      .update({
        bio,
        year,
        branch,
        skills: userSkills,
        is_profile_complete: true
      })
      .eq('id', userId);

    if (updateError) {
      console.error(`Error updating public profile for ${email}:`, updateError.message);
    }
  }

  console.log(`Successfully created ${createdUserIds.length} users.`);

  if (createdUserIds.length === 0) {
    console.log('No users created, aborting referrals seed.');
    return;
  }

  // Generate 12 Referrals
  console.log('Creating 12 referrals...');
  const alumniAndMentors = createdUserIds.slice(0, Math.min(15, createdUserIds.length)); // Just use first few users as referrers

  for (let i = 0; i < 12; i++) {
    const referrerId = randomElement(alumniAndMentors);
    const company = randomElement(companies);
    const jobRole = randomElement(referralRoles);
    const location = randomElement(locations);
    const type = randomElement(jobTypes);
    const desc = `We are hiring a ${jobRole} at ${company} in ${location}. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.`;
    
    const numSkills = Math.floor(Math.random() * 3) + 2;
    const reqSkills = randomElements(techSkills, numSkills);

    // Dummy future deadline
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + Math.floor(Math.random() * 30) + 10);

    const { error: refError } = await supabase
      .from('referrals')
      .insert({
        posted_by: referrerId,
        company,
        description: desc,
        role: jobRole,
        type: type,
        location: location,
        skills: reqSkills,
        deadline: deadline.toISOString(),
      });

    if (refError) {
      console.error(`Error creating referral for ${company}:`, refError.message);
    } else {
      console.log(`Created referral: ${jobRole} at ${company}`);
    }
  }

  console.log('Seed process completed!');
}

seed().catch(console.error);

