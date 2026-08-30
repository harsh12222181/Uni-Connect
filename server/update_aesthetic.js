require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const realStudents = [
  {
    name: 'Harsh Kumar',
    email: 'harsh.kumar@lpu.in',
    branch: 'CSE-AI',
    year: '4th Year',
    role: 'student',
    bio: 'Full Stack Developer & AI Enthusiast. Building UniConnect to bridge the gap between students and alumni. Passionate about NLP and scalable architectures.',
    skills: ['React', 'Node.js', 'Supabase', 'Python', 'NLP', 'Socket.io', 'Git', 'Vite', 'Express'],
    socialLinks: { github: 'https://github.com/harsh12222181', linkedin: 'https://linkedin.com/in/harsh' }
  },
  {
    name: 'Simran Mehta',
    email: 'simran.mehta@lpu.in',
    branch: 'MBA',
    year: 'Alumni',
    role: 'alumni',
    bio: 'Product Manager with a background in engineering. I love building user-centric products and helping juniors find their path in the industry.',
    skills: ['Product Management', 'Agile', 'SQL', 'UI/UX Design', 'Strategy', 'Market Research'],
    socialLinks: { linkedin: 'https://linkedin.com/in/simran' }
  },
  {
    name: 'Shruti Mehta',
    email: 'shruti.mehta@lpu.in',
    branch: 'CSE-DS',
    year: '3rd Year',
    role: 'student',
    bio: 'Data Science student focused on Machine Learning and Computer Vision. Currently exploring Generative AI and its applications in healthcare.',
    skills: ['Python', 'PyTorch', 'Scikit-learn', 'Computer Vision', 'Pandas', 'NumPy', 'SQL', 'Data Visualization'],
    socialLinks: { github: 'https://github.com/shruti' }
  }
];

const mockStudents = [
  { name: 'Aarav Sharma', branch: 'IT', year: '2nd Year', role: 'student', skills: ['Java', 'Spring Boot', 'MySQL'], bio: 'Java developer passionate about backend systems.' },
  { name: 'Saanvi Verma', branch: 'CSE', year: '4th Year', role: 'student', skills: ['React', 'Firebase', 'JavaScript'], bio: 'Frontend developer and UI/UX enthusiast.' },
  { name: 'Vihaan Gupta', branch: 'ECE', year: 'Alumni', role: 'alumni', skills: ['Embedded Systems', 'C', 'VLSI'], bio: 'Alumni from ECE branch, currently working in semiconductor industry.' },
  { name: 'Ananya Singh', branch: 'CSE-DS', year: '2nd Year', role: 'student', skills: ['Python', 'Tableau', 'Excel'], bio: 'Aspiring data scientist. Love playing with data.' },
  { name: 'Arjun Das', branch: 'MCA', year: '3rd Year', role: 'student', skills: ['PHP', 'Laravel', 'Bootstrap'], bio: 'Web developer focused on PHP ecosystems.' },
  { name: 'Ishani Patel', branch: 'MBA', year: 'Alumni', role: 'alumni', skills: ['Marketing', 'CRM', 'Salesforce'], bio: 'Marketing professional helping startups grow.' },
  { name: 'Krishna Reddy', branch: 'CSE-AI', year: '1st Year', role: 'student', skills: ['C++', 'Python', 'Mathematics'], bio: 'Freshman exploring the world of AI.' },
  { name: 'Diya Iyer', branch: 'IT', year: '4th Year', role: 'student', skills: ['Cloud Computing', 'AWS', 'Linux'], bio: 'Cloud architect in the making.' },
  { name: 'Shaurya Mishra', branch: 'CSE', year: '3rd Year', role: 'student', skills: ['Go', 'Docker', 'Kubernetes'], bio: 'DevOps and backend developer.' },
  { name: 'Riya Pandey', branch: 'ECE', year: '2nd Year', role: 'student', skills: ['Arduino', 'IoT', 'Python'], bio: 'IoT hobbyist and electronics student.' },
  { name: 'Ishaan Jain', branch: 'CSE-DS', year: '4th Year', role: 'student', skills: ['R', 'Spark', 'Hadoop'], bio: 'Big data enthusiast.' },
  { name: 'Kavya Ahuja', branch: 'MBA', year: '1st Year', role: 'student', skills: ['Finance', 'Accounting', 'Analysis'], bio: 'Finance student interested in fintech.' }
];

const massRecruiters = [
  { company: 'Accenture', role: 'Application Development Associate', type: 'full-time', skills: ['Java', 'Cloud', 'Problem Solving'], desc: 'Join Accenture as an ADA. We are looking for graduates with strong analytical skills and a passion for technology.' },
  { company: 'Capgemini', role: 'Analyst', type: 'full-time', skills: ['SQL', 'SDLC', 'Communication'], desc: 'Capgemini is hiring Analysts. Work on global projects and accelerate your career in digital transformation.' },
  { company: 'Tech Mahindra', role: 'Software Engineer', type: 'full-time', skills: ['C++', 'Testing', 'OS'], desc: 'Exciting opportunity at Tech Mahindra for Software Engineers. Help us build next-gen solutions for our clients.' },
  { company: 'Infosys', role: 'Systems Engineer', type: 'full-time', skills: ['Python', 'Automation', 'Unix'], desc: 'Infosys is looking for Systems Engineers to manage and optimize complex IT infrastructures.' }
];

async function updateAesthetic() {
  console.log('--- Updating Existing Users for Aesthetic Look ---');

  // 1. Fetch 20 users to update
  const { data: users, error } = await supabase.from('users').select('id, email').limit(20);
  if (error || !users || users.length < 15) {
    console.error('Not enough users found to update:', error?.message);
    return;
  }

  const updatedIds = [];

  // 2. Update Real Students (first 3)
  for (let i = 0; i < 3; i++) {
    const user = users[i];
    const data = realStudents[i];
    console.log(`Updating user ${user.id} to ${data.name}...`);
    await supabase.from('users').update({
      name: data.name,
      email: data.email,
      role: data.role,
      branch: data.branch,
      year: data.year,
      bio: data.bio,
      skills: data.skills,
      social_links: data.socialLinks,
      is_profile_complete: true,
      cv_raw_text: `Resume of ${data.name}\nEducation: Lovely Professional University\nSkills: ${data.skills.join(', ')}`
    }).eq('id', user.id);
    updatedIds.push({ id: user.id, name: data.name });
  }

  // 3. Update Mock Students (next 12)
  for (let i = 0; i < 12; i++) {
    const user = users[i + 3];
    const data = mockStudents[i];
    console.log(`Updating user ${user.id} to ${data.name}...`);
    const email = `${data.name.toLowerCase().replace(' ', '.')}@lpu.in`;
    await supabase.from('users').update({
      name: data.name,
      email: email,
      role: data.role,
      branch: data.branch,
      year: data.year,
      bio: data.bio,
      skills: data.skills,
      is_profile_complete: true
    }).eq('id', user.id);
    updatedIds.push({ id: user.id, name: data.name });
  }

  // 4. Clear existing referrals and add new ones
  console.log('Adding mass recruiter referrals...');
  const referrers = updatedIds.filter(u => ['Simran Mehta', 'Vihaan Gupta', 'Ishani Patel', 'Harsh Kumar'].includes(u.name));
  
  for (const r of massRecruiters) {
    const referrer = referrers[Math.floor(Math.random() * referrers.length)];
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 30);

    await supabase.from('referrals').insert({
      posted_by: referrer.id,
      company: r.company,
      role: r.role,
      type: r.type,
      location: 'Remote / PAN India',
      description: r.desc,
      skills: r.skills,
      deadline: deadline.toISOString(),
      visibility: 'public'
    });
  }

  // 5. Setup 8 connections for Harsh Kumar
  const harsh = updatedIds.find(u => u.name === 'Harsh Kumar');
  if (harsh) {
    console.log('Setting up 8 connections for Harsh Kumar...');
    const others = updatedIds.filter(u => u.id !== harsh.id).slice(0, 8);
    for (const other of others) {
      await supabase.from('connections').insert({
        sender: other.id,
        receiver: harsh.id,
        status: 'accepted',
        circle_type: Math.random() > 0.7 ? 'close_circle' : 'circle'
      });
    }
  }

  console.log('--- Aesthetic Update Completed! ---');
}

updateAesthetic().catch(console.error);
