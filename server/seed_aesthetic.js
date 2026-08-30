require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const branches = ['CSE', 'CSE-AI', 'CSE-DS', 'IT', 'ECE', 'ME', 'MBA', 'MCA'];
const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Alumni'];

const realStudents = [
  {
    name: 'Harsh Kumar',
    email: 'harsh.kumar@lpu.in',
    role: 'student',
    branch: 'CSE-AI',
    year: '4th Year',
    bio: 'Full Stack Developer & AI Enthusiast. Building UniConnect to bridge the gap between students and alumni. Passionate about NLP and scalable architectures.',
    skills: ['React', 'Node.js', 'Supabase', 'Python', 'NLP', 'Socket.io', 'Git', 'Vite', 'Express'],
    socialLinks: { github: 'https://github.com/harsh12222181', linkedin: 'https://linkedin.com/in/harsh' }
  },
  {
    name: 'Simran Mehta',
    email: 'simran.mehta@lpu.in',
    role: 'alumni',
    branch: 'MBA',
    year: 'Alumni',
    bio: 'Product Manager with a background in engineering. I love building user-centric products and helping juniors find their path in the industry.',
    skills: ['Product Management', 'Agile', 'SQL', 'UI/UX Design', 'Strategy', 'Market Research'],
    socialLinks: { linkedin: 'https://linkedin.com/in/simran' }
  },
  {
    name: 'Shruti Mehta',
    email: 'shruti.mehta@lpu.in',
    role: 'student',
    branch: 'CSE-DS',
    year: '3rd Year',
    bio: 'Data Science student focused on Machine Learning and Computer Vision. Currently exploring Generative AI and its applications in healthcare.',
    skills: ['Python', 'PyTorch', 'Scikit-learn', 'Computer Vision', 'Pandas', 'NumPy', 'SQL', 'Data Visualization'],
    socialLinks: { github: 'https://github.com/shruti' }
  }
];

const mockStudents = [
  { name: 'Aarav Sharma', branch: 'IT', year: '2nd Year', role: 'student', skills: ['Java', 'Spring Boot', 'MySQL'] },
  { name: 'Saanvi Verma', branch: 'CSE', year: '4th Year', role: 'student', skills: ['React', 'Firebase', 'JavaScript'] },
  { name: 'Vihaan Gupta', branch: 'ECE', year: 'Alumni', role: 'alumni', skills: ['Embedded Systems', 'C', 'VLSI'] },
  { name: 'Ananya Singh', branch: 'CSE-DS', year: '2nd Year', role: 'student', skills: ['Python', 'Tableau', 'Excel'] },
  { name: 'Arjun Das', branch: 'MCA', year: '3rd Year', role: 'student', skills: ['PHP', 'Laravel', 'Bootstrap'] },
  { name: 'Ishani Patel', branch: 'MBA', year: 'Alumni', role: 'alumni', skills: ['Marketing', 'CRM', 'Salesforce'] },
  { name: 'Krishna Reddy', branch: 'CSE-AI', year: '1st Year', role: 'student', skills: ['C++', 'Python', 'Mathematics'] },
  { name: 'Diya Iyer', branch: 'IT', year: '4th Year', role: 'student', skills: ['Cloud Computing', 'AWS', 'Linux'] },
  { name: 'Shaurya Mishra', branch: 'CSE', year: '3rd Year', role: 'student', skills: ['Go', 'Docker', 'Kubernetes'] },
  { name: 'Riya Pandey', branch: 'ECE', year: '2nd Year', role: 'student', skills: ['Arduino', 'IoT', 'Python'] },
  { name: 'Ishaan Jain', branch: 'CSE-DS', year: '4th Year', role: 'student', skills: ['R', 'Spark', 'Hadoop'] },
  { name: 'Kavya Ahuja', branch: 'MBA', year: '1st Year', role: 'student', skills: ['Finance', 'Accounting', 'Analysis'] }
];

const massRecruiters = [
  { company: 'Accenture', role: 'Application Development Associate', type: 'full-time', skills: ['Java', 'Cloud', 'Problem Solving'], desc: 'Join Accenture as an ADA. We are looking for graduates with strong analytical skills and a passion for technology.' },
  { company: 'Capgemini', role: 'Analyst', type: 'full-time', skills: ['SQL', 'SDLC', 'Communication'], desc: 'Capgemini is hiring Analysts. Work on global projects and accelerate your career in digital transformation.' },
  { company: 'Tech Mahindra', role: 'Software Engineer', type: 'full-time', skills: ['C++', 'Testing', 'OS'], desc: 'Exciting opportunity at Tech Mahindra for Software Engineers. Help us build next-gen solutions for our clients.' },
  { company: 'Infosys', role: 'Systems Engineer', type: 'full-time', skills: ['Python', 'Automation', 'Unix'], desc: 'Infosys is looking for Systems Engineers to manage and optimize complex IT infrastructures.' }
];

async function seed() {
  console.log('--- Starting Aesthetic Seed ---');

  const allUserIds = [];

  // 1. Create Real Students
  for (const s of realStudents) {
    console.log(`Registering Real Student: ${s.name}...`);
    const { data, error } = await supabase.auth.signUp({
      email: s.email,
      password: 'Password123!',
      options: { data: { name: s.name, role: s.role } }
    });

    if (error) {
      console.warn(`Could not register ${s.name}: ${error.message}`);
      // Try to find the user if they already exist
      const { data: existing } = await supabase.from('users').select('id').eq('email', s.email).single();
      if (existing) {
        allUserIds.push({ id: existing.id, email: s.email, name: s.name });
        // Update their profile
        await supabase.from('users').update({
          bio: s.bio,
          year: s.year,
          branch: s.branch,
          skills: s.skills,
          social_links: s.socialLinks,
          is_profile_complete: true
        }).eq('id', existing.id);
      }
    } else {
      const userId = data.user.id;
      allUserIds.push({ id: userId, email: s.email, name: s.name });
      await new Promise(r => setTimeout(r, 500));
      await supabase.from('users').update({
        bio: s.bio,
        year: s.year,
        branch: s.branch,
        skills: s.skills,
        social_links: s.socialLinks,
        is_profile_complete: true
      }).eq('id', userId);
    }
  }

  // 2. Create Mock Students
  for (const s of mockStudents) {
    const email = `${s.name.toLowerCase().replace(' ', '.')}@lpu.in`;
    console.log(`Registering Mock Student: ${s.name}...`);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: 'Password123!',
      options: { data: { name: s.name, role: s.role } }
    });

    if (error) {
      console.warn(`Could not register ${s.name}: ${error.message}`);
      const { data: existing } = await supabase.from('users').select('id').eq('email', email).single();
      if (existing) allUserIds.push({ id: existing.id, email, name: s.name });
    } else {
      const userId = data.user.id;
      allUserIds.push({ id: userId, email, name: s.name });
      await new Promise(r => setTimeout(r, 500));
      await supabase.from('users').update({
        bio: `I am ${s.name}, a passionate ${s.branch} student at LPU.`,
        year: s.year,
        branch: s.branch,
        skills: s.skills,
        is_profile_complete: true
      }).eq('id', userId);
    }
  }

  console.log(`Total users in pool: ${allUserIds.length}`);

  // 3. Create Referrals (posted by alumni or senior students)
  const referrers = allUserIds.filter(u => u.name === 'Simran Mehta' || u.name === 'Vihaan Gupta' || u.name === 'Ishani Patel' || u.name === 'Harsh Kumar');
  
  for (const r of massRecruiters) {
    const referrer = referrers[Math.floor(Math.random() * referrers.length)];
    if (!referrer) continue;

    console.log(`Posting Referral: ${r.role} at ${r.company}...`);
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

  // 4. Create 8 Connections for Harsh Kumar
  const harsh = allUserIds.find(u => u.name === 'Harsh Kumar');
  if (harsh) {
    console.log(`Creating 8 connections for Harsh Kumar...`);
    const others = allUserIds.filter(u => u.id !== harsh.id).slice(0, 8);
    for (const other of others) {
      // Check if connection already exists
      const { data: existing } = await supabase.from('connections')
        .select('*')
        .or(`and(sender.eq.${harsh.id},receiver.eq.${other.id}),and(sender.eq.${other.id},receiver.eq.${harsh.id})`);
      
      if (existing && existing.length > 0) continue;

      await supabase.from('connections').insert({
        sender: other.id,
        receiver: harsh.id,
        status: 'accepted',
        circle_type: Math.random() > 0.7 ? 'close_circle' : 'circle'
      });
    }
  }

  // 5. "Parse Resume" for 2 students (Harsh and Shruti)
  console.log('Simulating resume parsing for Harsh and Shruti...');
  const candidates = allUserIds.filter(u => u.name === 'Harsh Kumar' || u.name === 'Shruti Mehta');
  for (const c of candidates) {
    const rawText = `Resume of ${c.name}\nEducation: Lovely Professional University\nExperience: Worked on various projects involving ${c.name === 'Harsh Kumar' ? 'Full Stack Development, React, and NLP' : 'Machine Learning, Computer Vision, and Python'}.\nSkills: ${c.name === 'Harsh Kumar' ? 'React, Node, Supabase, Python, NLP' : 'Python, PyTorch, Scikit-learn, Computer Vision'}`;
    
    await supabase.from('users').update({
      cv_raw_text: rawText,
      is_profile_complete: true
    }).eq('id', c.id);
  }

  console.log('--- Aesthetic Seed Completed! ---');
}

seed().catch(console.error);
