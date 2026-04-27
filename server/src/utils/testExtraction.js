/**
 * Test script to validate the improved skill extraction pipeline.
 * Run: node src/utils/testExtraction.js
 */

const { extractSkillsFromText } = require('./nlpProcessor');

// ─── Sample resume text snippets ──────────────────────────────────────────────

const SAMPLE_1 = `
HARSH VERMA
Email: harsh@lpu.in | Phone: +91-98765-43210
LinkedIn: https://linkedin.com/in/harshverma

TECHNICAL SKILLS
Languages: Python, JavaScript, TypeScript, C++, SQL, Java
Frontend: React.js, Next.js, Tailwind CSS, Redux, HTML5, CSS3
Backend: Node.js, Express.js, FastAPI, Django, REST APIs
Databases: MongoDB, PostgreSQL, Redis, Firebase
DevOps: Docker, Kubernetes, AWS (EC2, S3, Lambda), CI/CD, GitHub Actions
AI/ML: TensorFlow, PyTorch, Scikit-learn, Pandas, NumPy, NLP, Computer Vision
Tools: Git, Figma, Postman, VS Code, Jira

EXPERIENCE
Software Engineering Intern | Google | Jan 2025 – May 2025
- Built microservices using Go and gRPC for a real-time data pipeline
- Implemented ML model deployment using Kubernetes and Docker
- Worked with Apache Kafka for event-driven architecture

PROJECTS
AI Resume Parser
- Developed using Python, Flask, and Hugging Face Transformers
- Used NLP techniques for skill extraction from PDF resumes
- Deployed on AWS using Docker containers

E-Commerce Platform
- Full-stack application built with React, Node.js, MongoDB
- Integrated Stripe payment gateway and OAuth2 authentication
- Implemented unit testing with Jest and integration testing with Cypress

EDUCATION
B.Tech Computer Science | LPU | 2022–2026
Relevant coursework: Data Structures, Algorithms, DBMS, OS, Computer Networks
`;

const SAMPLE_2 = `
PRIYA SINGH
priya.singh@lpu.in

Skills: React, Vue.js, Angular, Node, Express, MongoDB, MySQL, Redis, Docker, K8s,
        AWS, Python, Java, Spring Boot, Kafka, RabbitMQ, GraphQL, TypeScript,
        Machine Learning, Deep Learning, TensorFlow, OpenCV

Work Experience:
- Proficient in building scalable web applications using MERN stack
- Experienced with agile methodologies, scrum, and CI/CD pipelines
- Hands-on with cloud services including AWS Lambda, S3, and EC2
- Familiar with blockchain development using Solidity and Hardhat

Technical Projects:
1. Real-time Chat App - Built using Socket.io, React, and Redis
2. ML Image Classifier - Developed using PyTorch and CNN architecture
3. DevOps Dashboard - Implemented with Grafana, Prometheus, and Terraform
`;

const SAMPLE_3 = `
RAHUL KUMAR
CSE Student at LPU | rahul@lpu.in

Areas of Expertise:
DSA, OOP, System Design, DBMS, OS, CN

Technologies used:
JS, TS, Py, C++, HTML, CSS, React, Next.js, Node.js, Express,
MongoDB, PostgreSQL, Git, Linux, Docker

Experience:
Freelance web developer. Created multiple websites using React and Node.
Familiar with Flutter for mobile development. Built Android apps using Kotlin.
Worked on data analysis projects using Pandas and Matplotlib.
Knowledge of ML concepts including regression, classification, and clustering.
`;

// ─── Run Tests ────────────────────────────────────────────────────────────────

console.log('═══════════════════════════════════════════════════════');
console.log('  SKILL EXTRACTION TEST');
console.log('═══════════════════════════════════════════════════════\n');

const samples = [
  { name: 'Sample 1 — Full Resume (Detailed)', text: SAMPLE_1 },
  { name: 'Sample 2 — Mixed Format', text: SAMPLE_2 },
  { name: 'Sample 3 — Abbreviations Heavy', text: SAMPLE_3 },
];

for (const sample of samples) {
  console.log(`\n── ${sample.name} ──`);
  const skills = extractSkillsFromText(sample.text);
  console.log(`Found ${skills.length} skills:`);
  console.log(skills.map((s, i) => `  ${i + 1}. ${s}`).join('\n'));
  console.log('');
}

console.log('═══════════════════════════════════════════════════════');
console.log('  TEST COMPLETE');
console.log('═══════════════════════════════════════════════════════');
