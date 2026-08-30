require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const studentData = [
  {
    name: 'Harsh Kumar',
    email: 'harsh.kumar@lpu.in',
    branch: 'CSE-AI',
    year: '4th Year',
    role: 'student',
    skills: ['React', 'Node.js', 'Supabase', 'Python', 'NLP', 'Socket.io', 'Git', 'Vite', 'Express', 'Tailwind CSS', 'Docker'],
    bio: 'Full Stack Developer & AI Enthusiast. Building UniConnect to bridge the gap between students and alumni. | 🎨 Hobbies: Digital Painting, Competitive Programming | 🚀 Current Project: AI-powered networking engine.',
  },
  {
    name: 'Simran Mehta',
    email: 'simran.mehta@lpu.in',
    branch: 'MBA',
    year: 'Alumni',
    role: 'alumni',
    skills: ['Product Management', 'Agile', 'SQL', 'UI/UX Design', 'Strategy', 'Market Research', 'Jira', 'Figma', 'Tableau'],
    bio: 'Product Manager with a background in engineering. I love building user-centric products. | 📚 Hobbies: Reading Tech Blogs, Chess | 💼 Project: Optimizing supply chain workflows.',
  },
  {
    name: 'Shruti Mehta',
    email: 'shruti.mehta@lpu.in',
    branch: 'CSE-DS',
    year: '3rd Year',
    role: 'student',
    skills: ['Python', 'PyTorch', 'Scikit-learn', 'Computer Vision', 'Pandas', 'NumPy', 'SQL', 'Data Visualization', 'TensorFlow'],
    bio: 'Data Science student focused on ML and CV. Exploring Generative AI in healthcare. | 📸 Hobbies: Nature Photography, Hiking | 🧬 Project: Early detection of anomalies in medical imaging.',
  },
  {
    name: 'Aarav Sharma',
    branch: 'IT',
    year: '2nd Year',
    role: 'student',
    skills: ['Java', 'Spring Boot', 'MySQL', 'Hibernate', 'REST APIs', 'JUnit', 'Maven'],
    bio: 'Java developer passionate about backend systems. | 🏸 Hobbies: Badminton, Playing Guitar | 🛠 Project: Scalable e-commerce microservices.',
  },
  {
    name: 'Saanvi Verma',
    branch: 'CSE',
    year: '4th Year',
    role: 'student',
    skills: ['React', 'Firebase', 'JavaScript', 'Redux', 'Material UI', 'HTML5', 'CSS3'],
    bio: 'Frontend developer and UI/UX enthusiast. | 💃 Hobbies: Kathak Dancing, Origami | 💻 Project: Interactive dashboard for personal finance.',
  },
  {
    name: 'Vihaan Gupta',
    branch: 'ECE',
    year: 'Alumni',
    role: 'alumni',
    skills: ['Embedded Systems', 'C', 'VLSI', 'Microcontrollers', 'Raspberry Pi', 'FPGA'],
    bio: 'ECE Alumni working in semiconductor industry. | 🤖 Hobbies: Building Robotics, Star Gazing | ⚡ Project: Low-power IoT sensor nodes.',
  },
  {
    name: 'Ananya Singh',
    branch: 'CSE-DS',
    year: '2nd Year',
    role: 'student',
    skills: ['Python', 'Tableau', 'Excel', 'Statistics', 'Power BI', 'Google Analytics'],
    bio: 'Aspiring data scientist. Love playing with data. | 🍳 Hobbies: Experimental Cooking, Blogging | 📊 Project: Analyzing social media sentiment trends.',
  },
  {
    name: 'Arjun Das',
    branch: 'MCA',
    year: '3rd Year',
    role: 'student',
    skills: ['PHP', 'Laravel', 'Bootstrap', 'jQuery', 'PostgreSQL', 'Docker'],
    bio: 'Web developer focused on PHP ecosystems. | ⚽ Hobbies: Football, Travel Vlogging | 🌍 Project: Community-driven tourism platform.',
  },
  {
    name: 'Ishani Patel',
    branch: 'MBA',
    year: 'Alumni',
    role: 'alumni',
    skills: ['Marketing', 'CRM', 'Salesforce', 'SEO', 'Content Strategy', 'Public Speaking'],
    bio: 'Marketing professional helping startups grow. | 🧘 Hobbies: Yoga, Podcast Hosting | 📈 Project: Brand identity for an EdTech startup.',
  },
  {
    name: 'Krishna Reddy',
    branch: 'CSE-AI',
    year: '1st Year',
    role: 'student',
    skills: ['C++', 'Python', 'Mathematics', 'Algorithms', 'Data Structures', 'Linux'],
    bio: 'Freshman exploring the world of AI. | 🎮 Hobbies: PC Gaming, Solve Rubik Cube | 🔢 Project: Math solver using neural networks.',
  },
  {
    name: 'Diya Iyer',
    branch: 'IT',
    year: '4th Year',
    role: 'student',
    skills: ['Cloud Computing', 'AWS', 'Linux', 'Terraform', 'Jenkins', 'CloudFormation'],
    bio: 'Cloud architect in the making. | 🏊 Hobbies: Swimming, Writing Sci-Fi | ☁️ Project: Multi-cloud infrastructure automation.',
  },
  {
    name: 'Shaurya Mishra',
    branch: 'CSE',
    year: '3rd Year',
    role: 'student',
    skills: ['Go', 'Docker', 'Kubernetes', 'Microservices', 'gRPC', 'Prometheus'],
    bio: 'DevOps and backend developer. | 攀 Hobbies: Rock Climbing, DIY Electronics | 🚢 Project: Orchestrating containerized legacy apps.',
  },
  {
    name: 'Riya Pandey',
    branch: 'ECE',
    year: '2nd Year',
    role: 'student',
    skills: ['Arduino', 'IoT', 'Python', 'Matlab', 'Circuit Design', 'Proteus'],
    bio: 'IoT hobbyist and electronics student. | 🎨 Hobbies: Sketching, Gardening | 🏠 Project: Smart home automation via MQTT.',
  },
  {
    name: 'Ishaan Jain',
    branch: 'CSE-DS',
    year: '4th Year',
    role: 'student',
    skills: ['R', 'Spark', 'Hadoop', 'Big Data', 'Kafka', 'Scala'],
    bio: 'Big data enthusiast. | 🍿 Hobbies: Movie Buff, Basketball | 📡 Project: Real-time data pipeline for financial transactions.',
  },
  {
    name: 'Kavya Ahuja',
    branch: 'MBA',
    year: '1st Year',
    role: 'student',
    skills: ['Finance', 'Accounting', 'Analysis', 'FinTech', 'Risk Management', 'Blockchain'],
    bio: 'Finance student interested in fintech. | 🧩 Hobbies: Sudoku, Philately | 💰 Project: Decentralized finance (DeFi) protocol analysis.',
  }
];

async function forceEnrich() {
  console.log('--- Force Enriching First 15 Students ---');

  const { data: users, error: fetchError } = await supabase
    .from('users')
    .select('id, email')
    .limit(15);

  if (fetchError || !users || users.length < 15) {
    console.error('Failed to fetch enough users:', fetchError?.message);
    return;
  }

  for (let i = 0; i < 15; i++) {
    const user = users[i];
    const data = studentData[i];
    console.log(`Updating user ${user.id} to ${data.name}...`);
    
    await supabase.from('users').update({
      name: data.name,
      email: data.email || `${data.name.toLowerCase().replace(' ', '.')}@lpu.in`,
      branch: data.branch,
      year: data.year,
      role: data.role,
      skills: data.skills,
      bio: data.bio,
      is_profile_complete: true,
      cv_raw_text: `Professional Profile: ${data.name}\nBio: ${data.bio}\nSkills: ${data.skills.join(', ')}`
    }).eq('id', user.id);
  }

  console.log('--- Force Enrichment Completed! ---');
}

forceEnrich().catch(console.error);
