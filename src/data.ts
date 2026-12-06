export const ME = {
  first: 'Aravind',
  full: 'Aravind Reddy',
  role: ['SOFTWARE', 'ENGINEER.'] as [string, string],
  sub: 'Full-stack SDE · AI/ML',
  tagline:
    'I build full-stack products end to end — Next.js, Node and PostgreSQL — and bring machine learning, computer vision and GenAI into them.',
  email: 'aravindreddy8189@gmail.com',
  github: 'https://github.com/Aravindreddykothuru',
  linkedin: 'https://www.linkedin.com/in/aravind-reddy-9994052a4/',
  resume: './resume.pdf',
  open: 'Open to work · full-time roles',
  roles: ['Software Developer', 'Full-stack', 'Backend', 'Frontend', 'AI / ML', 'Data'],
};

export const MANIFESTO: { t: string; red?: boolean }[] = [
  { t: "I'm a" },
  { t: 'full-stack software engineer', red: true },
  { t: 'and B.Tech Computer Science student at Jain University. I ship products' },
  { t: 'end to end', red: true },
  { t: '— APIs, databases, interfaces — and wire in' },
  { t: 'machine learning', red: true },
  { t: 'where it earns its place, from face recognition to a' },
  { t: 'live marketplace.', red: true },
];

export const STATS = [
  { value: '83', suffix: '%', label: 'B.Tech CSE · Jain University' },
  { value: '96', suffix: '%', label: 'Face-recognition accuracy' },
  { value: '05', label: 'Products deployed live' },
];

export type Project = {
  name: string;
  cat: string;
  line: string;
  /** measured results, taken from each repo's README / evaluation */
  metrics: { v: string; l: string }[];
  chips: string[];
  repo: string;
  live: string;
  /** screenshot of the live site, captured from `live` */
  shot: string;
};

export const PROJECTS: Project[] = [
  {
    name: 'FarmRent',
    cat: 'Full-stack marketplace',
    line: 'Peer-to-peer farm-equipment rental, live in production: owners list machines, farmers book dates, and bookings update in real time.',
    metrics: [
      { v: '10', l: 'Indian languages' },
      { v: '7', l: 'Rental states, server-enforced' },
      { v: '0', l: 'Double-bookings: DB constraint' },
    ],
    chips: ['Next.js', 'Express', 'PostgreSQL', 'Socket.IO'],
    repo: 'https://github.com/Aravindreddykothuru/FarmRent',
    live: 'https://farmrentcom.in',
    shot: './projects/farmrent.webp',
  },
  {
    name: 'AttendNet',
    cat: 'Computer vision',
    line: 'Marks attendance for a whole room from one camera frame: multi-face detection, face embeddings and temporal validation against false matches.',
    metrics: [
      { v: '96%', l: 'Recognition accuracy' },
      { v: '128-D', l: 'Face embeddings' },
      { v: 'Multi', l: 'Faces per frame, real time' },
    ],
    chips: ['Python', 'OpenCV', 'Flask', 'Supabase'],
    repo: 'https://github.com/Aravindreddykothuru/aTTENDNET',
    live: 'https://reddythrived-attendnet.hf.space',
    shot: './projects/attendnet.webp',
  },
  {
    name: 'RedBox',
    cat: 'Recommender systems',
    line: 'Hybrid movie recommender: 5 candidate models feed a LightGBM ranker with diversity re-ranking, serving 35,000 films live.',
    metrics: [
      { v: '0.132', l: 'NDCG@10, 15k test users' },
      { v: '+18.5%', l: 'Over best single model' },
      { v: '11', l: 'Models benchmarked' },
    ],
    chips: ['PyTorch', 'LightGBM', 'FastAPI', 'Next.js'],
    repo: 'https://github.com/Aravindreddykothuru/RedBox',
    live: 'https://redbox-recommender.vercel.app',
    shot: './projects/redbox.webp',
  },
];

/** everything else on GitHub, shown on the deck's last card */
export const MORE: { name: string; kind: string; line: string; stack: string[]; repo: string; live?: string }[] = [
  {
    name: 'Sentinel AI',
    kind: 'Predictive maintenance',
    line: 'Live machine-sensor dashboard: WebSocket streams, a 3-tier monitor and Gemini diagnoses for critical alerts.',
    stack: ['FastAPI', 'Next.js', 'WebSockets'],
    repo: 'https://github.com/Aravindreddykothuru/sentinel-ai',
    live: 'https://sentinel-ai-frontend-hackathon-mast.vercel.app',
  },
  {
    name: 'MailFlow',
    kind: 'Backend · job queues',
    line: 'Email campaign scheduler with BullMQ + Redis queues, Postgres via Prisma and a React dashboard.',
    stack: ['TypeScript', 'Express', 'BullMQ'],
    repo: 'https://github.com/Aravindreddykothuru/MailFlow',
    live: 'https://mailflow-brown.vercel.app',
  },
  {
    name: 'VoiceCast',
    kind: 'GenAI · speech',
    line: 'AI video dubbing for Indian languages: Whisper ASR, speaker diarization, IndicTrans2 translation, voice synthesis.',
    stack: ['FastAPI', 'Celery', 'PyTorch'],
    repo: 'https://github.com/Aravindreddykothuru/voicecast',
  },
  {
    name: 'Churn Predictor',
    kind: 'ML · forecasting',
    line: 'Telco churn classifier (XGBoost) plus ARIMA/SARIMA churn-rate forecasting in a React dashboard.',
    stack: ['XGBoost', 'ARIMA', 'React'],
    repo: 'https://github.com/Aravindreddykothuru/customerchurnprediction',
  },
  {
    name: 'Traffic Optimizer',
    kind: 'Online learning',
    line: 'Signal timing tuned by multi-armed bandits (UCB1, UCB-V) and online gradient descent, scored with Webster’s delay.',
    stack: ['Python', 'Flask', 'React'],
    repo: 'https://github.com/Aravindreddykothuru/traffic-optimization',
  },
  {
    name: 'DSA in Java',
    kind: 'Problem solving',
    line: 'LeetCode solutions and core Java programs: arrays, two pointers, binary search, linked lists.',
    stack: ['Java', 'DSA', 'LeetCode'],
    repo: 'https://github.com/Aravindreddykothuru/leetcode_problems',
  },
];

export const JOURNEY = {
  from: 2023,
  to: 2026,
  items: [
    { year: '2026', title: 'GRINOVA Ideathon', org: 'Recognition · Team Phoenix, JAIN University' },
    { year: '2025', title: 'AI/ML Trainee', org: 'VISWAM.AI (Swecha) · Summer of AI' },
    { year: '2023', title: 'B.Tech CSE', org: 'Jain University, Bengaluru' },
  ],
};

export const SKILLS = [
  'Python', 'Java', 'JavaScript', 'SQL', 'React', 'Next.js', 'Node.js', 'Express.js',
  'Flask', 'REST APIs', 'PostgreSQL', 'Supabase', 'Prisma', 'Docker', 'AWS', 'Git',
  'Machine Learning', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'OpenCV', 'NLP',
  'LLMs', 'RAG', 'Hugging Face', 'Pandas',
];

export const COUNTERS = [
  { n: 5, suffix: '+', label: 'Live products' },
  { n: 9, suffix: '+', label: 'Projects on GitHub' },
  { n: 5, suffix: '+', label: 'Certifications' },
  { n: 30, suffix: '+', label: 'Tools & technologies' },
];

export const CERTS = [
  { title: 'Generative AI', issuer: 'IBM' },
  { title: 'AI & Machine Learning', issuer: 'IBM' },
  { title: 'Data Analytics Job Simulation', issuer: 'Deloitte' },
  { title: 'Student Development Program — Java', issuer: 'E&ICT Academy, IIT Kanpur' },
  { title: 'GRINOVA 2026 Ideathon', issuer: 'JAIN University' },
  { title: 'Summer of AI Internship', issuer: 'VISWAM.AI (Swecha)' },
];
