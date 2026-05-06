/**
 * Skill Dictionary & Canonical Alias Map
 * Used by nlpProcessor.js for resume skill extraction.
 *
 * Skills are grouped by category for maintainability.
 * The CANONICAL_MAP normalizes aliases/abbreviations to a single form.
 */

// ─── Comprehensive Skill Dictionary (300+ skills) ────────────────────────────
const SKILL_CATEGORIES = {
  languages: [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'c', 'go', 'rust',
    'ruby', 'php', 'swift', 'kotlin', 'dart', 'scala', 'r', 'matlab', 'sql',
    'bash', 'lua', 'perl', 'haskell', 'elixir', 'julia', 'objective-c', 'groovy',
    'assembly', 'solidity', 'verilog', 'vhdl', 'cobol', 'fortran', 'html', 'css',
    'xml', 'json', 'yaml', 'graphql', 'grpc', 'webassembly', 'wasm',
  ],
  frontend: [
    'react', 'vue', 'angular', 'svelte', 'nextjs', 'nuxt', 'gatsby', 'remix',
    'astro', 'htmx', 'alpine.js', 'sass', 'scss', 'less', 'tailwind', 'bootstrap',
    'material ui', 'chakra ui', 'ant design', 'shadcn', 'jquery', 'redux', 'zustand',
    'mobx', 'recoil', 'jotai', 'webpack', 'vite', 'babel', 'rollup', 'esbuild',
    'parcel', 'storybook', 'three.js', 'd3.js', 'chart.js', 'framer motion',
    'gsap', 'pwa', 'web components', 'webgl', 'canvas',
  ],
  backend: [
    'nodejs', 'express', 'fastify', 'koa', 'hapi', 'nestjs', 'django', 'flask',
    'fastapi', 'spring', 'spring boot', 'rails', 'laravel', 'asp.net', 'gin',
    'fiber', 'echo', 'actix', 'rocket', 'phoenix', 'socket.io', 'websocket',
    'graphql', 'grpc', 'rest api', 'restful', 'soap', 'microservices', 'serverless',
    'api gateway', 'message queue', 'rabbitmq', 'celery', 'sidekiq',
  ],
  databases: [
    'mongodb', 'mysql', 'postgresql', 'sqlite', 'redis', 'firebase', 'supabase',
    'dynamodb', 'cassandra', 'elasticsearch', 'neo4j', 'cockroachdb', 'planetscale',
    'couchdb', 'mariadb', 'oracle', 'sql server', 'memcached', 'influxdb',
    'prisma', 'drizzle', 'sequelize', 'mongoose', 'typeorm', 'knex', 'objection',
    'database design', 'data modeling', 'normalization',
  ],
  devops: [
    'docker', 'kubernetes', 'git', 'github', 'gitlab', 'bitbucket', 'ci/cd',
    'jenkins', 'github actions', 'gitlab ci', 'circleci', 'travis ci', 'argo',
    'terraform', 'ansible', 'pulumi', 'cloudformation', 'helm', 'istio',
    'vault', 'consul', 'nginx', 'apache', 'caddy', 'haproxy', 'linux',
    'unix', 'shell scripting', 'vagrant', 'packer',
  ],
  cloud: [
    'aws', 'azure', 'gcp', 'google cloud', 'lambda', 'ec2', 's3', 'ecs', 'eks',
    'fargate', 'cloudfront', 'route 53', 'sqs', 'sns', 'kinesis', 'bigquery',
    'cloud functions', 'azure devops', 'azure functions', 'vercel', 'netlify',
    'heroku', 'digitalocean', 'linode', 'render', 'fly.io', 'railway',
  ],
  ai_ml: [
    'machine learning', 'deep learning', 'artificial intelligence',
    'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'sklearn',
    'pandas', 'numpy', 'scipy', 'matplotlib', 'seaborn', 'plotly',
    'nlp', 'natural language processing', 'computer vision', 'opencv',
    'langchain', 'openai', 'huggingface', 'transformers', 'bert', 'gpt',
    'llm', 'rag', 'prompt engineering', 'fine tuning',
    'xgboost', 'lightgbm', 'catboost', 'random forest', 'neural network',
    'cnn', 'rnn', 'lstm', 'gan', 'autoencoder', 'reinforcement learning',
    'spacy', 'gensim', 'nltk', 'dlib', 'yolo', 'stable diffusion',
    'feature engineering', 'model deployment', 'mlops', 'mlflow', 'kubeflow',
    'data science', 'data analysis', 'data engineering',
    'regression', 'classification', 'clustering', 'dimensionality reduction',
  ],
  data_tools: [
    'spark', 'apache spark', 'pyspark', 'hadoop', 'hive', 'kafka',
    'apache kafka', 'airflow', 'dbt', 'snowflake', 'databricks', 'flink',
    'nifi', 'luigi', 'prefect', 'dagster',
    'tableau', 'power bi', 'looker', 'metabase', 'grafana', 'superset',
    'etl', 'data pipeline', 'data warehouse', 'data lake',
    'excel', 'google sheets',
  ],
  testing: [
    'jest', 'mocha', 'chai', 'jasmine', 'pytest', 'unittest', 'junit',
    'testng', 'rspec', 'minitest', 'selenium', 'puppeteer', 'playwright',
    'cypress', 'vitest', 'cucumber', 'behave', 'postman', 'insomnia',
    'swagger', 'openapi', 'unit testing', 'integration testing',
    'end to end testing', 'e2e testing', 'test driven development', 'tdd',
    'behavior driven development', 'bdd', 'load testing', 'jmeter',
    'k6', 'artillery', 'sonarqube', 'code coverage',
  ],
  mobile: [
    'react native', 'flutter', 'android', 'ios', 'expo', 'swiftui',
    'jetpack compose', 'xamarin', 'ionic', 'capacitor', 'cordova',
    'kotlin multiplatform', 'maui', 'objective-c',
  ],
  security: [
    'cybersecurity', 'owasp', 'penetration testing', 'pentest', 'burp suite',
    'nmap', 'wireshark', 'metasploit', 'encryption', 'authentication',
    'authorization', 'oauth', 'jwt', 'saml', 'sso', 'cors', 'xss',
    'csrf', 'sql injection', 'firewall', 'vpn', 'ssl', 'tls',
    'information security', 'network security',
  ],
  concepts: [
    'data structures', 'algorithms', 'system design', 'object oriented programming',
    'oop', 'oops', 'functional programming', 'design patterns', 'solid principles',
    'clean architecture', 'clean code', 'ddd', 'domain driven design',
    'event driven', 'cqrs', 'soa', 'mvc', 'mvvm', 'mvp',
    'api design', 'distributed systems', 'concurrency', 'multithreading',
    'operating systems', 'computer networks', 'dbms',
    'compiler design', 'automata theory', 'discrete mathematics',
    'software engineering', 'software architecture',
  ],
  methodology: [
    'agile', 'scrum', 'kanban', 'waterfall', 'lean', 'devops',
    'pair programming', 'code review', 'version control',
    'continuous integration', 'continuous deployment',
    'sprint planning', 'retrospective', 'stand up',
  ],
  tools: [
    'jira', 'confluence', 'notion', 'trello', 'asana', 'monday',
    'slack', 'teams', 'figma', 'adobe xd', 'sketch', 'photoshop',
    'illustrator', 'canva', 'blender', 'unity', 'unreal engine',
    'vs code', 'intellij', 'vim', 'emacs',
    'ui/ux', 'ui design', 'ux design', 'responsive design',
    'web design', 'prototyping', 'wireframing',
  ],
  blockchain: [
    'blockchain', 'ethereum', 'solidity', 'web3', 'smart contracts',
    'defi', 'nft', 'ipfs', 'hardhat', 'truffle', 'metamask',
    'polygon', 'binance smart chain', 'cosmos', 'polkadot',
  ],
};

// Flatten all categories into one array
const SKILL_DICTIONARY = Object.values(SKILL_CATEGORIES).flat();

// ─── Short / ambiguous skills that need word-boundary matching ────────────────
const SHORT_SKILLS = new Set(['c', 'r', 'go', 'sql', 'css', 'html', 'git', 'aws', 'gcp', 'jwt', 'sso', 'xss', 'ssl', 'tls', 'vpn', 'api', 'oop', 'ddd', 'mvc', 'mvp', 'etl', 'gan', 'cnn', 'rnn', 'nlp', 'llm', 'rag', 'tdd', 'bdd', 'pwa', 'k6', 'lua', 'php', 'ios', 'ui/ux', 'dbt']);

// ─── Canonical Alias Map (150+ aliases → canonical form) ─────────────────────
const CANONICAL_MAP = {
  // Language aliases
  'js':            'javascript',
  'es6':           'javascript',
  'es6+':          'javascript',
  'ecmascript':    'javascript',
  'ts':            'typescript',
  'py':            'python',
  'python3':       'python',
  'python 3':      'python',
  'cplusplus':     'c++',
  'cpp':           'c++',
  'csharp':        'c#',
  'golang':        'go',
  'objective c':   'objective-c',
  'obj-c':         'objective-c',

  // Frontend aliases
  'reactjs':       'react',
  'react.js':      'react',
  'react js':      'react',
  'vuejs':         'vue',
  'vue.js':        'vue',
  'vue js':        'vue',
  'angularjs':     'angular',
  'angular.js':    'angular',
  'angular js':    'angular',
  'next.js':       'nextjs',
  'next js':       'nextjs',
  'nuxt.js':       'nuxt',
  'nuxt js':       'nuxt',
  'gatsby.js':     'gatsby',
  'tailwindcss':   'tailwind',
  'tailwind css':  'tailwind',
  'material-ui':   'material ui',
  'mui':           'material ui',
  'chakra-ui':     'chakra ui',

  // Backend aliases
  'node.js':       'nodejs',
  'node js':       'nodejs',
  'node':          'nodejs',
  'expressjs':     'express',
  'express.js':    'express',
  'express js':    'express',
  'fastify.js':    'fastify',
  'nest.js':       'nestjs',
  'nest js':       'nestjs',
  'springboot':    'spring boot',
  'ruby on rails': 'rails',
  'ror':           'rails',
  'asp.net core':  'asp.net',
  'dotnet':        'asp.net',
  '.net':          'asp.net',
  '.net core':     'asp.net',
  'rest':          'rest api',
  'restful api':   'rest api',
  'restful apis':  'rest api',

  // Database aliases
  'postgres':      'postgresql',
  'mongo':         'mongodb',
  'dynamo':        'dynamodb',
  'elastic search':'elasticsearch',
  'elastic':       'elasticsearch',
  'sql server':    'sql server',
  'mssql':         'sql server',

  // DevOps aliases
  'k8s':           'kubernetes',
  'kube':          'kubernetes',
  'gh actions':    'github actions',
  'ci cd':         'ci/cd',
  'cicd':          'ci/cd',

  // Cloud aliases
  'amazon web services': 'aws',
  'google cloud platform': 'gcp',
  'google cloud':  'gcp',
  'microsoft azure': 'azure',

  // AI/ML aliases
  'ml':            'machine learning',
  'dl':            'deep learning',
  'ai':            'artificial intelligence',
  'cv':            'computer vision',
  'sklearn':       'scikit-learn',
  'sk-learn':      'scikit-learn',
  'sci-kit learn': 'scikit-learn',
  'tf':            'tensorflow',
  'torch':         'pytorch',
  'hf':            'huggingface',
  'hugging face':  'huggingface',
  'large language model':  'llm',
  'large language models': 'llm',
  'retrieval augmented generation': 'rag',
  'convolutional neural network':   'cnn',
  'recurrent neural network':       'rnn',
  'long short term memory':         'lstm',
  'generative adversarial network': 'gan',
  'natural language processing':    'nlp',

  // Data aliases
  'apache spark':  'spark',
  'apache kafka':  'kafka',
  'apache airflow':'airflow',
  'apache flink':  'flink',
  'apache hive':   'hive',
  'apache hadoop': 'hadoop',
  'powerbi':       'power bi',

  // Concept aliases
  'dsa':           'data structures',
  'ds & algo':     'data structures',
  'ds and algo':   'data structures',
  'data structures and algorithms': 'data structures',
  'oops':          'object oriented programming',
  'oop':           'object oriented programming',
  'object oriented': 'object oriented programming',
  'design pattern': 'design patterns',
  'solid':         'solid principles',
  'system design': 'system design',
  'sys design':    'system design',
  'hld':           'system design',
  'lld':           'system design',
  'dbms':          'database management',
  'database management system': 'database management',
  'os':            'operating systems',
  'cn':            'computer networks',
  'computer networking': 'computer networks',

  // Testing aliases
  'e2e':           'end to end testing',
  'e2e testing':   'end to end testing',

  // Mobile aliases
  'rn':            'react native',
  'swift ui':      'swiftui',
  'jetpack':       'jetpack compose',

  // Blockchain aliases
  'web 3':         'web3',
  'web 3.0':       'web3',
  'smart contract': 'smart contracts',
  'defi':          'defi',

  // Misc
  'figma design':  'figma',
  'version control system': 'version control',
  'vcs':           'version control',
};

// ─── Section Headers for Resume Parsing ──────────────────────────────────────
const SECTION_PATTERNS = {
  skills: /\b(technical\s+skills?|skills?|core\s+competenc|technologies|tech\s+stack|proficienc|tools?\s+(and|&)\s+technolog|areas?\s+of\s+expertise)\b/i,
  experience: /\b(experience|work\s+experience|professional\s+experience|employment|work\s+history|projects?|internship|training)\b/i,
  education: /\b(education|academic|qualification|certific|course|degree|university|college|school)\b/i,
  other: /\b(hobbies|interests|references|objective|summary|profile|declaration|personal\s+details?|contact|address|languages?\s+known)\b/i,
};

// Weights for skills found in different sections
const SECTION_WEIGHTS = {
  skills: 3,
  experience: 2,
  education: 0.5,
  other: 0.3,
  unknown: 1,
};

// ─── Contextual verb patterns for NLP extraction ─────────────────────────────
const CONTEXT_PATTERNS = [
  /(?:proficient|skilled|experienced|expertise|knowledge)\s+(?:in|with|of)\s+([^,.;:\n]+)/gi,
  /(?:worked|working|work)\s+(?:on|with|in)\s+([^,.;:\n]+)/gi,
  /(?:built|developed|created|designed|implemented|deployed|maintained)\s+(?:using|with|in)\s+([^,.;:\n]+)/gi,
  /(?:familiar(?:ity)?|hands[- ]on)\s+(?:with|in)\s+([^,.;:\n]+)/gi,
  /(?:technologies?|tools?|stack)\s*(?:used|include|:|–|-)\s*([^.\n]+)/gi,
];

module.exports = {
  SKILL_DICTIONARY,
  SKILL_CATEGORIES,
  SHORT_SKILLS,
  CANONICAL_MAP,
  SECTION_PATTERNS,
  SECTION_WEIGHTS,
  CONTEXT_PATTERNS,
};
