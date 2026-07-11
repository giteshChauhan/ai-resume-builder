import { Resume, ResumeEntry } from './types';
import { generateId } from './utils';

export const DEFAULT_RESUME_ID = 'resume-default';

export const defaultResume: Resume = {
  name: 'GITESH CHAUHAN',
  title: 'Full Stack Developer',
  contact: {
    email: 'giteshchauhanXXXX@gmail.com',
    phone: '+91 9350XXXXXX',
    linkedin: 'https://linkedin.com/in/giteshchauhan20',
    github: 'https://github.com/giteshChauhan',
  },
  summary:
    'Full Stack Developer with 3+ years of experience building scalable, high-performance applications across gaming, SaaS, and enterprise platforms. Skilled in React, Next.js, TypeScript, Node.js, and cloud-native architectures on AWS and Azure. Experienced in developing real-money gaming systems, integrating Unity game builds, and managing multi-database infrastructures with MongoDB, PostgreSQL, and Redis. Proven ability to design resilient APIs, optimize performance, and deliver end-to-end product features—backed by leadership experience developing a B2B SaaS platform impacting thousands of users.',
  workExperience: [
    {
      id: 'we-1',
      company: 'Underpin Technology',
      role: 'SDE',
      startDate: 'Jul 2025',
      endDate: 'current',
      location: 'UAE, Remote',
      bullets: [
        'Developed backend integrations for real-money gaming and betting platforms, implemented game logic for over 50 different games using TypeScript and Fastify.',
        'Developed and deployed a real-time scalable gaming system using Next.js, React, and TypeScript, crafted responsive UI workflows and backend APIs, leveraging AWS services like ECS, S3, and CloudFront, serving over 1,000 concurrent users.',
        'Collaborated with a team of 7 Unity developers to integrate game builds by developing RESTful APIs and optimising server logic, enhancing gameplay performance and security.',
        'Managing multi-database architecture with MongoDB as primary storage, PostgreSQL for analytics, and Redis for caching to ensure scalability and efficiency.',
      ],
    },
    {
      id: 'we-2',
      company: 'CogniTensor',
      role: 'Full Stack Developer',
      startDate: 'Dec 2024',
      endDate: 'May 2025',
      location: 'Noida, UP, India',
      bullets: [
        'Developed REST APIs in NestJS/Node.js with TypeScript, achieving a 70% reduction in latency and enhancing database query efficiency.',
        'Integrated 15+ APIs on React frontend in TypeScript, ensuring 99.9% uptime and seamless user interactions.',
        'Successfully deployed 2 scalable servers on Azure, enhancing deployment efficiency by 30% through optimized Git version control.',
      ],
    },
    {
      id: 'we-3',
      company: 'Cognifix Technologies Private Limited',
      role: 'Full Stack Developer, Co-founder',
      startDate: 'Dec 2022',
      endDate: 'Nov 2024',
      location: 'Remote',
      bullets: [
        'Led a 3-member team to build a B2B SaaS platform transforming the IELTS industry for institutes, students, and teachers.',
        'Transformed student outcomes by optimizing efficiency and cutting administrative overhead using React.js and Node.js.',
        'Leveraged Postgres, Redis, and DigitalOcean to enhance application performance and enable real-time monitoring, boosting user engagement.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'AI Resume Builder',
      startDate: 'May 2026',
      endDate: 'May 2026',
      bullets: [
      'Built an AI-powered resume builder using Next.js, React, and TypeScript, enabling users to create tailored resumes with real-time AI suggestions.',
      'Implemented a custom AI integration system supporting multiple providers (OpenAI, Gemini, Anthropic) with dynamic model selection and cost optimization features.',
      'Designed a user-friendly interface with live preview capabilities and seamless PDF export functionality, enhancing user experience and engagement.',
    ],
    },
    {
      id: 'proj-2',
      name: 'IELTS Proficiency',
      startDate: 'Dec 2022',
      endDate: 'Nov 2024',
      bullets: [
        'Revolutionary IELTS platform with panels for institutes, students, and teachers, enabling efficient learning experiences.',
        'Built and managed PWAs and backend services to optimize user engagement and satisfaction.',
        'Delivered real-time testing environments to reduce anxiety and ensure smooth exam preparation.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'University Institute of Engineering & Technology',
      degree: 'BTech',
      field: 'Computer Science',
      cgpa: '8.26',
    },
  ],
  skills: [
    { id: 'sk-1', label: 'Languages', value: 'JavaScript, TypeScript' },
    {
      id: 'sk-2',
      label: 'Web Technologies',
      value:
        'HTML, CSS, React, Node.js, Express.js, Nest, Strapi, Bootstrap, Socket.io, Prisma, Nats Jetstream, BullMQ, Db Bouncer, Docker & AWS (S3, Cloudfront, ECS, RDS, Valkeys)',
    },
    { id: 'sk-3', label: 'Testing', value: 'Artillery (load testing), Jest (unit testing)' },
    { id: 'sk-4', label: 'Databases', value: 'SQL, Redis, Mongo' },
    {
      id: 'sk-5',
      label: 'Developer Tools',
      value: 'VS Code, Git, GitHub, Postman, Canva, Vite, JIRA, NPM, DBeaver, Copilot',
    },
    {
      id: 'sk-6',
      label: 'Computer Fundamentals',
      value:
        'Problem-Solving, Object Oriented Programming, Data Structures and Algorithms, Database Management System, Operating System, Computer Networks, System Design',
    },
    {
      id: 'sk-7',
      label: 'Web Fundamentals',
      value: 'DNS management, Logging, Testing, Debugging, API Monitoring, Load Balancing',
    },
    {
      id: 'sk-8',
      label: 'Modern Tools',
      value: 'Sentry, Sendgrid, Moesif, Stripe, Razorpay, Cloudflare, Digital Ocean, Claude',
    },
  ],
  softwareLogos: [],
  pageBreaks: [],
};

export function makeResumeEntry(name: string, data?: Resume): ResumeEntry {
  return { id: generateId(), name, data: data ?? { ...defaultResume, pageBreaks: [] }, updatedAt: Date.now() };
}

export const defaultResumeEntry: ResumeEntry = {
  id: DEFAULT_RESUME_ID,
  name: 'My Resume',
  data: defaultResume,
  updatedAt: Date.now(),
};
