require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const studentData = [
  {
    name: 'Harsh Kumar',
    skills: ['React', 'Node.js', 'Supabase', 'Python', 'NLP', 'Socket.io', 'Git', 'Vite', 'Express', 'Tailwind CSS', 'Docker'],
    bio: 'Full Stack Developer & AI Enthusiast. Building UniConnect to bridge the gap between students and alumni. | 🎨 Hobbies: Digital Painting, Competitive Programming | 🚀 Current Project: AI-powered networking engine.',
  },
  {
    name: 'Simran Mehta',
    skills: ['Product Management', 'Agile', 'SQL', 'UI/UX Design', 'Strategy', 'Market Research', 'Jira', 'Figma', 'Tableau'],
    bio: 'Product Manager with a background in engineering. I love building user-centric products. | 📚 Hobbies: Reading Tech Blogs, Chess | 💼 Project: Optimizing supply chain workflows.',
  },
  {
    name: 'Shruti Mehta',
    skills: ['Python', 'PyTorch', 'Scikit-learn', 'Computer Vision', 'Pandas', 'NumPy', 'SQL', 'Data Visualization', 'TensorFlow'],
    bio: 'Data Science student focused on ML and CV. Exploring Generative AI in healthcare. | 📸 Hobbies: Nature Photography, Hiking | 🧬 Project: Early detection of anomalies in medical imaging.',
  },
  {
    name: 'Aarav Sharma',
    skills: ['Java', 'Spring Boot', 'MySQL', 'Hibernate', 'REST APIs', 'JUnit', 'Maven'],
    bio: 'Java developer passionate about backend systems. | 🏸 Hobbies: Badminton, Playing Guitar | 🛠 Project: Scalable e-commerce microservices.',
  },
  {
    name: 'Saanvi Verma',
    skills: ['React', 'Firebase', 'JavaScript', 'Redux', 'Material UI', 'HTML5', 'CSS3'],
    bio: 'Frontend developer and UI/UX enthusiast. | 💃 Hobbies: Kathak Dancing, Origami | 💻 Project: Interactive dashboard for personal finance.',
  },
  {
    name: 'Vihaan Gupta',
    skills: ['Embedded Systems', 'C', 'VLSI', 'Microcontrollers', 'Raspberry Pi', 'FPGA'],
    bio: 'ECE Alumni working in semiconductor industry. | 🤖 Hobbies: Building Robotics, Star Gazing | ⚡ Project: Low-power IoT sensor nodes.',
  },
  {
    name: 'Ananya Singh',
    skills: ['Python', 'Tableau', 'Excel', 'Statistics', 'Power BI', 'Google Analytics'],
    bio: 'Aspiring data scientist. Love playing with data. | 🍳 Hobbies: Experimental Cooking, Blogging | 📊 Project: Analyzing social media sentiment trends.',
  },
  {
    name: 'Arjun Das',
    skills: ['PHP', 'Laravel', 'Bootstrap', 'jQuery', 'PostgreSQL', 'Docker'],
    bio: 'Web developer focused on PHP ecosystems. | ⚽ Hobbies: Football, Travel Vlogging | 🌍 Project: Community-driven tourism platform.',
  },
  {
    name: 'Ishani Patel',
    skills: ['Marketing', 'CRM', 'Salesforce', 'SEO', 'Content Strategy', 'Public Speaking'],
    bio: 'Marketing professional helping startups grow. | 🧘 Hobbies: Yoga, Podcast Hosting | 📈 Project: Brand identity for an EdTech startup.',
  },
  {
    name: 'Krishna Reddy',
    skills: ['C++', 'Python', 'Mathematics', 'Algorithms', 'Data Structures', 'Linux'],
    bio: 'Freshman exploring the world of AI. | 🎮 Hobbies: PC Gaming, Solve Rubik Cube | 🔢 Project: Math solver using neural networks.',
  },
  {
    name: 'Diya Iyer',
    skills: ['Cloud Computing', 'AWS', 'Linux', 'Terraform', 'Jenkins', 'CloudFormation'],
    bio: 'Cloud architect in the making. | 🏊 Hobbies: Swimming, Writing Sci-Fi | ☁️ Project: Multi-cloud infrastructure automation.',
  },
  {
    name: 'Shaurya Mishra',
    skills: ['Go', 'Docker', 'Kubernetes', 'Microservices', 'gRPC', 'Prometheus'],
    bio: 'DevOps and backend developer. | 🧗 Hobbies: Rock Climbing, DIY Electronics | 🚢 Project: Orchestrating containerized legacy apps.',
  },
  {
    name: 'Riya Pandey',
    skills: ['Arduino', 'IoT', 'Python', 'Matlab', 'Circuit Design', 'Proteus'],
    bio: 'IoT hobbyist and electronics student. | 🎨 Hobbies: Sketching, Gardening | 🏠 Project: Smart home automation via MQTT.',
  },
  {
    name: 'Ishaan Jain',
    skills: ['R', 'Spark', 'Hadoop', 'Big Data', 'Kafka', 'Scala'],
    bio: 'Big data enthusiast. | 🍿 Hobbies: Movie Buff, Basketball | 📡 Project: Real-time data pipeline for financial transactions.',
  },
  {
    name: 'Kavya Ahuja',
    skills: ['Finance', 'Accounting', 'Analysis', 'FinTech', 'Risk Management', 'Blockchain'],
    bio: 'Finance student interested in fintech. | 🧩 Hobbies: Sudoku, Philately | 💰 Project: Decentralized finance (DeFi) protocol analysis.',
  }
];

async function enrich() {
  console.log('--- Enriching 15 Students with Tech Skills, Hobbies, and Projects ---');

  for (const s of studentData) {
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('id')
      .eq('name', s.name)
      .single();

    if (fetchError || !user) {
      console.warn(`Student ${s.name} not found, skipping.`);
      continue;
    }

    console.log(`Enriching ${s.name}...`);
    const { error: updateError } = await supabase
      .from('users')
      .update({
        skills: s.skills,
        bio: s.bio,
        is_profile_complete: true,
        cv_raw_text: `Detailed Profile: ${s.name}\nBio: ${s.bio}\nTechnical Skills: ${s.skills.join(', ')}`
      })
      .eq('id', user.id);

    if (updateError) {
      console.error(`Error enriching ${s.name}:`, updateError.message);
    }
  }

  console.log('--- Enrichment Completed! ---');
}

enrich().catch(console.error);
