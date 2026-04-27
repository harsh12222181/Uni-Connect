const fs = require('fs');

const randomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomElements = (arr, count) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const firstNames = ['Aarav', 'Vihaan', 'Aditya', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya', 'Diya', 'Saanvi', 'Aanya', 'Priya', 'Riya', 'Aarohi', 'Ananya', 'Avni', 'Ishita', 'Kavya', 'Rahul', 'Vikram', 'Rohan', 'Neha', 'Pooja', 'Shruti', 'Karan', 'Sneha', 'Amit', 'Nikhil', 'Simran', 'Tanvi', 'Varun', 'Tarun', 'Sanjay', 'Geeta', 'Meera', 'Ravi', 'Akash', 'Gaurav', 'Manish', 'Kunal', 'Ritu', 'Swati', 'Pankaj', 'Suresh', 'Deepak'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Patel', 'Singh', 'Kumar', 'Das', 'Bose', 'Nair', 'Reddy', 'Rao', 'Iyer', 'Pillai', 'Joshi', 'Mishra', 'Pandey', 'Dubey', 'Tiwari', 'Yadav', 'Chauhan', 'Thakur', 'Jain', 'Shah', 'Mehta', 'Desai', 'Bhat', 'Kaur', 'Khatri', 'Ahuja', 'Kapoor'];
const branches = ['Computer Science', 'Information Technology', 'Electronics and Communication', 'Data Science', 'Artificial Intelligence', 'Software Engineering'];
const years = ['2023', '2024', '2025', '2026', '2027'];
const techSkills = ['React', 'Node.js', 'Python', 'Django', 'Machine Learning', 'Data Science', 'AWS', 'Docker', 'Kubernetes', 'Java', 'Spring Boot', 'C++', 'Go', 'Flutter', 'React Native', 'SQL', 'MongoDB', 'PostgreSQL', 'Redis', 'GraphQL', 'Next.js', 'Vue.js', 'Angular', 'TensorFlow', 'PyTorch', 'Azure', 'GCP'];

const companies = ['Amazon', 'Microsoft', 'Google', 'Atlassian', 'Flipkart', 'Zoho', 'Paytm', 'CRED', 'TCS', 'Infosys', 'Wipro'];
const locations = ['Bangalore, KA', 'Hyderabad, TS', 'Pune, MH', 'Gurugram, HR', 'Chennai, TN', 'Noida, UP', 'Remote (India)'];
const referralRoles = ['Frontend Engineer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'Machine Learning Engineer', 'DevOps Engineer', 'Cloud Architect', 'Product Manager', 'SDE-1', 'SDE-2'];
const jobTypes = ['internship', 'full-time', 'part-time', 'contract'];

let sql = `
-- Drop existing triggers to avoid them running during bulk insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DO $$
DECLARE
`;

// Variables for UUIDs
for (let i = 1; i <= 47; i++) {
  sql += `  u${i} uuid := gen_random_uuid();\n`;
}

sql += `BEGIN
`;

// 1. Insert into auth.users
for (let i = 1; i <= 47; i++) {
  const firstName = randomElement(firstNames);
  const lastName = randomElement(lastNames);
  const name = `${firstName} ${lastName}`;
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@lpu.in`;
  const roleRand = Math.random();
  let role = 'student';
  if (roleRand > 0.85) role = 'mentor';
  else if (roleRand > 0.6) role = 'alumni';

  const metadata = JSON.stringify({ name, role });

  sql += `
  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u${i}, 'authenticated', 'authenticated', '${email}', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '${metadata}', now(), now(), '', '', '', '');
`;
}

// 2. Insert into public.users
for (let i = 1; i <= 47; i++) {
  const firstName = randomElement(firstNames);
  const lastName = randomElement(lastNames);
  const name = `${firstName} ${lastName}`;
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@lpu.in`;
  const roleRand = Math.random();
  let role = 'student';
  if (roleRand > 0.85) role = 'mentor';
  else if (roleRand > 0.6) role = 'alumni';
  
  const branch = randomElement(branches);
  const year = randomElement(years);
  const bio = `Passionate ${role} from LPU specialized in ${branch}. Always eager to learn new technologies and connect with like-minded individuals.`;
  
  const numSkills = Math.floor(Math.random() * 4) + 3;
  const userSkills = randomElements(techSkills, numSkills);
  const skillsArray = `ARRAY['${userSkills.join("','")}']`;

  sql += `
  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u${i}, '${email}', '${name}', '${role}', true, '${bio}', '${year}', '${branch}', ${skillsArray});
`;
}

// 3. Insert 12 Referrals
for (let i = 1; i <= 12; i++) {
  const referrerIndex = Math.floor(Math.random() * 15) + 1; // Pick from first 15 users
  const company = randomElement(companies);
  const jobRole = randomElement(referralRoles);
  const location = randomElement(locations);
  const type = randomElement(jobTypes);
  const desc = `We are hiring a ${jobRole} at ${company} in ${location}. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.`;
  
  const numSkills = Math.floor(Math.random() * 3) + 2;
  const reqSkills = randomElements(techSkills, numSkills);
  const skillsArray = `ARRAY['${reqSkills.join("','")}']`;

  sql += `
  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u${referrerIndex}, '${company}', '${jobRole}', '${desc}', '${type}', '${location}', ${skillsArray}, true);
`;
}

sql += `
END $$;

-- Recreate trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    COALESCE(new.raw_user_meta_data->>'role', 'student')
  );
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
`;

fs.writeFileSync('seed_data.sql', sql);
console.log('seed_data.sql created successfully!');
