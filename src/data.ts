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
};

export const MANIFESTO: { t: string; red?: boolean }[] = [
  { t: "I'm a" },
  { t: 'full-stack software engineer', red: true },
  { t: 'and B.Tech AI & ML student at Jain University. I ship products' },
  { t: 'end to end', red: true },
  { t: '— APIs, databases, interfaces — and wire in' },
  { t: 'machine learning', red: true },
  { t: 'where it earns its place, from face recognition to a' },
  { t: 'live marketplace.', red: true },
];

export const STATS = [
  { value: '8.22', label: 'CGPA · B.Tech AI & ML' },
  { value: '96', suffix: '%', label: 'Face-recognition accuracy' },
  { value: '03', label: 'Products deployed live' },
];

export type Project = {
  name: string;
  cat: string;
  line: string;
  chips: string[];
  repo: string;
  live: string;
  visual: 'calendar' | 'face' | 'reco';
  shot: string;
};

export const PROJECTS: Project[] = [
  {
    name: 'FarmRent',
    cat: 'Full-stack marketplace',
    line: 'Peer-to-peer equipment rental for farmers, live in production with real-time bookings.',
    chips: ['Next.js', 'Node.js', 'PostgreSQL', 'Supabase'],
    repo: 'https://github.com/Aravindreddykothuru/FarmRent',
    live: 'https://farmrentcom.in',
    visual: 'calendar',
    shot: './projects/farmrent.webp',
  },
  {
    name: 'AttendNet',
    cat: 'Computer vision',
    line: 'Takes attendance for a whole room from one camera frame at 96% accuracy.',
    chips: ['FaceNet', 'OpenCV', 'Flask', 'Supabase'],
    repo: 'https://github.com/Aravindreddykothuru/aTTENDNET',
    live: 'https://reddythrived-attendnet.hf.space',
    visual: 'face',
    shot: './projects/attendnet.webp',
  },
  {
    name: 'RedBox',
    cat: 'Machine learning',
    line: 'Content-based movie recommender over TMDB 5000 using TF-IDF and cosine similarity.',
    chips: ['Python', 'Scikit-learn', 'NLP', 'Streamlit'],
    repo: 'https://github.com/Aravindreddykothuru/movie-recommendation-system',
    live: 'https://movie-recommendation-system.streamlit.app',
    visual: 'reco',
    shot: './projects/redbox.webp',
  },
];

export const JOURNEY = {
  from: 2023,
  to: 2026,
  items: [
    { year: '2026', title: 'GRINOVA Ideathon', org: 'Recognition · Team Phoenix, JAIN University' },
    { year: '2025', title: 'AI/ML Trainee', org: 'VISWAM.AI (Swecha) · Summer of AI' },
    { year: '2023', title: 'B.Tech AI & ML', org: 'Jain University, Bengaluru' },
  ],
};

export const SKILLS = [
  'Python', 'Java', 'JavaScript', 'SQL', 'React', 'Next.js', 'Node.js', 'Express.js',
  'Flask', 'PostgreSQL', 'Supabase', 'Docker', 'AWS', 'Machine Learning', 'Scikit-learn', 'OpenCV',
  'LLMs', 'RAG', 'Pandas', 'NumPy', 'Matplotlib', 'Tableau',
];

export const COUNTERS = [
  { n: 3, suffix: '+', label: 'Live products' },
  { n: 5, suffix: '+', label: 'Certifications' },
  { n: 30, suffix: '+', label: 'Tools & technologies' },
  { n: 1, suffix: '★', label: 'Ideathon recognition' },
];

export const CERTS = [
  { title: 'Generative AI', issuer: 'IBM' },
  { title: 'AI & Machine Learning', issuer: 'IBM' },
  { title: 'Data Analytics Job Simulation', issuer: 'Deloitte' },
  { title: 'Student Development Program — Java', issuer: 'E&ICT Academy, IIT Kanpur' },
  { title: 'GRINOVA 2026 Ideathon', issuer: 'JAIN University' },
  { title: 'Summer of AI Internship', issuer: 'VISWAM.AI (Swecha)' },
];
