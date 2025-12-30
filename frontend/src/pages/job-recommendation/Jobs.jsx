import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, Clock, TrendingUp, ExternalLink } from 'lucide-react';
// import api from '../lib/api'; // Uncomment when implementing API
import toast from 'react-hot-toast';

// DUMMY DATA - 100 Jobs untuk testing
const DUMMY_JOBS = [
  { id: 1, title: 'Senior Full Stack Developer', company: 'TechCorp Solutions', location: 'San Francisco, CA', type: 'Full-time', category: 'Software Development', salary_min: 120000, salary_max: 160000, matchPercentage: 95, matchedSkills: ['React', 'Node.js', 'MongoDB', 'JavaScript'], matchedCount: 4, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-15') },
  { id: 2, title: 'Frontend Engineer', company: 'StartupXYZ', location: 'Remote', type: 'Full-time', category: 'Web Development', salary_min: 90000, salary_max: 130000, matchPercentage: 88, matchedSkills: ['React', 'TypeScript', 'CSS'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-14') },
  { id: 3, title: 'Backend Developer', company: 'DataFlow Inc', location: 'New York, NY', type: 'Full-time', category: 'Backend', salary_min: 110000, salary_max: 150000, matchPercentage: 82, matchedSkills: ['Node.js', 'PostgreSQL', 'API'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-13') },
  { id: 4, title: 'DevOps Engineer', company: 'CloudTech', location: 'Austin, TX', type: 'Full-time', category: 'DevOps', salary_min: 115000, salary_max: 155000, matchPercentage: 76, matchedSkills: ['Docker', 'Kubernetes', 'AWS'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-12') },
  { id: 5, title: 'Mobile App Developer', company: 'AppMasters', location: 'Seattle, WA', type: 'Full-time', category: 'Mobile Development', salary_min: 100000, salary_max: 140000, matchPercentage: 70, matchedSkills: ['React Native', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-11') },
  { id: 6, title: 'Data Scientist', company: 'AI Innovations', location: 'Boston, MA', type: 'Full-time', category: 'Data Science', salary_min: 125000, salary_max: 170000, matchPercentage: 65, matchedSkills: ['Python', 'Machine Learning'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-10') },
  { id: 7, title: 'UI/UX Designer', company: 'DesignHub', location: 'Los Angeles, CA', type: 'Full-time', category: 'Design', salary_min: 85000, salary_max: 120000, matchPercentage: 60, matchedSkills: ['Figma', 'UI Design'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-09') },
  { id: 8, title: 'QA Engineer', company: 'TestPro', location: 'Chicago, IL', type: 'Full-time', category: 'Quality Assurance', salary_min: 80000, salary_max: 110000, matchPercentage: 55, matchedSkills: ['Testing', 'Automation'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-08') },
  { id: 9, title: 'Product Manager', company: 'ProductCo', location: 'Denver, CO', type: 'Full-time', category: 'Product Management', salary_min: 130000, salary_max: 180000, matchPercentage: 50, matchedSkills: ['Agile'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-07') },
  { id: 10, title: 'Cloud Architect', company: 'CloudMasters', location: 'Portland, OR', type: 'Full-time', category: 'Cloud Computing', salary_min: 140000, salary_max: 190000, matchPercentage: 92, matchedSkills: ['AWS', 'Azure', 'Cloud Architecture'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-06') },
  { id: 11, title: 'Machine Learning Engineer', company: 'ML Labs', location: 'San Jose, CA', type: 'Full-time', category: 'AI/ML', salary_min: 135000, salary_max: 185000, matchPercentage: 87, matchedSkills: ['Python', 'TensorFlow', 'ML'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-05') },
  { id: 12, title: 'Security Engineer', company: 'SecureNet', location: 'Washington, DC', type: 'Full-time', category: 'Cybersecurity', salary_min: 120000, salary_max: 165000, matchPercentage: 79, matchedSkills: ['Security', 'Networking'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-04') },
  { id: 13, title: 'iOS Developer', company: 'AppleDevs', location: 'Cupertino, CA', type: 'Full-time', category: 'Mobile', salary_min: 110000, salary_max: 150000, matchPercentage: 74, matchedSkills: ['Swift', 'iOS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-03') },
  { id: 14, title: 'Android Developer', company: 'DroidMakers', location: 'Mountain View, CA', type: 'Full-time', category: 'Mobile', salary_min: 105000, salary_max: 145000, matchPercentage: 71, matchedSkills: ['Kotlin', 'Android'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-02') },
  { id: 15, title: 'Database Administrator', company: 'DataSafe', location: 'Miami, FL', type: 'Full-time', category: 'Database', salary_min: 95000, salary_max: 135000, matchPercentage: 68, matchedSkills: ['SQL', 'PostgreSQL'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-12-01') },
  { id: 16, title: 'Systems Engineer', company: 'TechSystems', location: 'Dallas, TX', type: 'Full-time', category: 'Systems', salary_min: 100000, salary_max: 140000, matchPercentage: 63, matchedSkills: ['Linux', 'Systems'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-30') },
  { id: 17, title: 'Network Engineer', company: 'NetWorks', location: 'Phoenix, AZ', type: 'Full-time', category: 'Networking', salary_min: 90000, salary_max: 130000, matchPercentage: 58, matchedSkills: ['Networking', 'Cisco'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-29') },
  { id: 18, title: 'Blockchain Developer', company: 'CryptoTech', location: 'Remote', type: 'Full-time', category: 'Blockchain', salary_min: 130000, salary_max: 180000, matchPercentage: 53, matchedSkills: ['Solidity'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-28') },
  { id: 19, title: 'Game Developer', company: 'GameStudio', location: 'Los Angeles, CA', type: 'Full-time', category: 'Gaming', salary_min: 95000, salary_max: 135000, matchPercentage: 48, matchedSkills: ['Unity'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-27') },
  { id: 20, title: 'Technical Writer', company: 'DocuTech', location: 'Remote', type: 'Full-time', category: 'Documentation', salary_min: 70000, salary_max: 100000, matchPercentage: 45, matchedSkills: ['Documentation'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-26') },
  { id: 21, title: 'Python Backend Developer', company: 'PyTech Solutions', location: 'San Francisco, CA', type: 'Full-time', category: 'Backend', salary_min: 115000, salary_max: 155000, matchPercentage: 90, matchedSkills: ['Python', 'Django', 'PostgreSQL'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-25') },
  { id: 22, title: 'React Native Developer', company: 'MobileFirst', location: 'Remote', type: 'Full-time', category: 'Mobile', salary_min: 100000, salary_max: 140000, matchPercentage: 85, matchedSkills: ['React Native', 'JavaScript', 'Mobile'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-24') },
  { id: 23, title: 'Vue.js Developer', company: 'VueWorks', location: 'Austin, TX', type: 'Full-time', category: 'Frontend', salary_min: 95000, salary_max: 130000, matchPercentage: 80, matchedSkills: ['Vue.js', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-23') },
  { id: 24, title: 'Angular Developer', company: 'AngularPro', location: 'New York, NY', type: 'Full-time', category: 'Frontend', salary_min: 100000, salary_max: 135000, matchPercentage: 78, matchedSkills: ['Angular', 'TypeScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-22') },
  { id: 25, title: 'Ruby on Rails Developer', company: 'RailsCraft', location: 'Portland, OR', type: 'Full-time', category: 'Backend', salary_min: 105000, salary_max: 145000, matchPercentage: 72, matchedSkills: ['Ruby', 'Rails'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-21') },
  { id: 26, title: 'PHP Developer', company: 'PHPMasters', location: 'Chicago, IL', type: 'Full-time', category: 'Backend', salary_min: 85000, salary_max: 120000, matchPercentage: 67, matchedSkills: ['PHP', 'MySQL'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-20') },
  { id: 27, title: 'Java Enterprise Developer', company: 'EnterpriseJava', location: 'Boston, MA', type: 'Full-time', category: 'Enterprise', salary_min: 120000, salary_max: 160000, matchPercentage: 93, matchedSkills: ['Java', 'Spring Boot', 'Microservices'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-19') },
  { id: 28, title: 'Go Developer', company: 'GoLang Inc', location: 'Seattle, WA', type: 'Full-time', category: 'Backend', salary_min: 110000, salary_max: 150000, matchPercentage: 75, matchedSkills: ['Go', 'Microservices'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-18') },
  { id: 29, title: 'Rust Developer', company: 'RustTech', location: 'Remote', type: 'Full-time', category: 'Systems Programming', salary_min: 125000, salary_max: 170000, matchPercentage: 70, matchedSkills: ['Rust', 'Systems'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-17') },
  { id: 30, title: 'Swift Developer', company: 'iOSCraft', location: 'San Francisco, CA', type: 'Full-time', category: 'Mobile', salary_min: 105000, salary_max: 145000, matchPercentage: 73, matchedSkills: ['Swift', 'iOS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-16') },
  { id: 31, title: 'Kotlin Developer', company: 'AndroidExperts', location: 'Mountain View, CA', type: 'Full-time', category: 'Mobile', salary_min: 100000, salary_max: 140000, matchPercentage: 71, matchedSkills: ['Kotlin', 'Android'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-15') },
  { id: 32, title: 'C++ Developer', company: 'SystemsPro', location: 'Denver, CO', type: 'Full-time', category: 'Systems', salary_min: 115000, salary_max: 155000, matchPercentage: 68, matchedSkills: ['C++', 'Systems'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-14') },
  { id: 33, title: 'C# .NET Developer', company: 'DotNetWorks', location: 'Redmond, WA', type: 'Full-time', category: 'Backend', salary_min: 110000, salary_max: 150000, matchPercentage: 77, matchedSkills: ['C#', '.NET'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-13') },
  { id: 34, title: 'Scala Developer', company: 'ScalaSolutions', location: 'New York, NY', type: 'Full-time', category: 'Backend', salary_min: 120000, salary_max: 165000, matchPercentage: 69, matchedSkills: ['Scala', 'Functional Programming'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-12') },
  { id: 35, title: 'Elixir Developer', company: 'FunctionalTech', location: 'Remote', type: 'Full-time', category: 'Backend', salary_min: 115000, salary_max: 155000, matchPercentage: 64, matchedSkills: ['Elixir'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-11') },
  { id: 36, title: 'Clojure Developer', company: 'ClojureCraft', location: 'San Francisco, CA', type: 'Full-time', category: 'Backend', salary_min: 120000, salary_max: 160000, matchPercentage: 62, matchedSkills: ['Clojure'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-10') },
  { id: 37, title: 'Haskell Developer', company: 'FPMasters', location: 'Remote', type: 'Full-time', category: 'Functional Programming', salary_min: 125000, salary_max: 170000, matchPercentage: 60, matchedSkills: ['Haskell'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-09') },
  { id: 38, title: 'React Developer', company: 'ReactExperts', location: 'Los Angeles, CA', type: 'Full-time', category: 'Frontend', salary_min: 95000, salary_max: 135000, matchPercentage: 91, matchedSkills: ['React', 'JavaScript', 'CSS'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-08') },
  { id: 39, title: 'Next.js Developer', company: 'NextGen', location: 'Austin, TX', type: 'Full-time', category: 'Full Stack', salary_min: 105000, salary_max: 145000, matchPercentage: 88, matchedSkills: ['Next.js', 'React', 'Node.js'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-07') },
  { id: 40, title: 'GraphQL Developer', company: 'APIFirst', location: 'Remote', type: 'Full-time', category: 'API Development', salary_min: 110000, salary_max: 150000, matchPercentage: 84, matchedSkills: ['GraphQL', 'Node.js'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-06') },
  { id: 41, title: 'MongoDB Developer', company: 'NoSQLPro', location: 'Seattle, WA', type: 'Full-time', category: 'Database', salary_min: 100000, salary_max: 140000, matchPercentage: 81, matchedSkills: ['MongoDB', 'NoSQL'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-05') },
  { id: 42, title: 'Redis Specialist', company: 'CacheMasters', location: 'San Jose, CA', type: 'Full-time', category: 'Database', salary_min: 105000, salary_max: 145000, matchPercentage: 76, matchedSkills: ['Redis', 'Caching'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-04') },
  { id: 43, title: 'Elasticsearch Engineer', company: 'SearchTech', location: 'Boston, MA', type: 'Full-time', category: 'Search', salary_min: 110000, salary_max: 150000, matchPercentage: 74, matchedSkills: ['Elasticsearch', 'Search'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-03') },
  { id: 44, title: 'Kafka Engineer', company: 'StreamData', location: 'New York, NY', type: 'Full-time', category: 'Data Streaming', salary_min: 115000, salary_max: 155000, matchPercentage: 72, matchedSkills: ['Kafka', 'Streaming'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-02') },
  { id: 45, title: 'RabbitMQ Developer', company: 'MessageQueue', location: 'Remote', type: 'Full-time', category: 'Messaging', salary_min: 105000, salary_max: 145000, matchPercentage: 70, matchedSkills: ['RabbitMQ'], matchedCount: 1, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-11-01') },
  { id: 46, title: 'Terraform Engineer', company: 'InfraCo', location: 'Portland, OR', type: 'Full-time', category: 'Infrastructure', salary_min: 110000, salary_max: 150000, matchPercentage: 86, matchedSkills: ['Terraform', 'AWS', 'IaC'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-31') },
  { id: 47, title: 'Jenkins Engineer', company: 'CI/CD Masters', location: 'Chicago, IL', type: 'Full-time', category: 'DevOps', salary_min: 100000, salary_max: 140000, matchPercentage: 78, matchedSkills: ['Jenkins', 'CI/CD'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-30') },
  { id: 48, title: 'GitLab Administrator', company: 'CodeFlow', location: 'Denver, CO', type: 'Full-time', category: 'DevOps', salary_min: 95000, salary_max: 135000, matchPercentage: 73, matchedSkills: ['GitLab', 'Git'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-29') },
  { id: 49, title: 'Prometheus Expert', company: 'MonitorTech', location: 'Remote', type: 'Full-time', category: 'Monitoring', salary_min: 105000, salary_max: 145000, matchPercentage: 71, matchedSkills: ['Prometheus', 'Monitoring'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-28') },
  { id: 50, title: 'Grafana Developer', company: 'MetricsPro', location: 'San Francisco, CA', type: 'Full-time', category: 'Observability', salary_min: 100000, salary_max: 140000, matchPercentage: 69, matchedSkills: ['Grafana', 'Monitoring'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-27') },
  { id: 51, title: 'Selenium Automation Engineer', company: 'TestAutomation', location: 'Austin, TX', type: 'Full-time', category: 'QA', salary_min: 90000, salary_max: 130000, matchPercentage: 66, matchedSkills: ['Selenium', 'Automation'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-26') },
  { id: 52, title: 'Cypress Test Engineer', company: 'E2ETesting', location: 'Remote', type: 'Full-time', category: 'QA', salary_min: 85000, salary_max: 125000, matchPercentage: 64, matchedSkills: ['Cypress', 'Testing'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-25') },
  { id: 53, title: 'Jest Testing Specialist', company: 'UnitTestPro', location: 'Seattle, WA', type: 'Full-time', category: 'QA', salary_min: 80000, salary_max: 120000, matchPercentage: 62, matchedSkills: ['Jest', 'Testing'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-24') },
  { id: 54, title: 'Playwright Automation Dev', company: 'ModernTest', location: 'New York, NY', type: 'Full-time', category: 'QA', salary_min: 90000, salary_max: 130000, matchPercentage: 68, matchedSkills: ['Playwright', 'Automation'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-23') },
  { id: 55, title: 'AWS Solutions Architect', company: 'CloudExperts', location: 'Remote', type: 'Full-time', category: 'Cloud', salary_min: 135000, salary_max: 185000, matchPercentage: 94, matchedSkills: ['AWS', 'Cloud Architecture', 'Solutions'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-22') },
  { id: 56, title: 'Azure Cloud Engineer', company: 'MicrosoftPartners', location: 'Redmond, WA', type: 'Full-time', category: 'Cloud', salary_min: 130000, salary_max: 180000, matchPercentage: 89, matchedSkills: ['Azure', 'Cloud', 'DevOps'], matchedCount: 3, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-21') },
  { id: 57, title: 'GCP Developer', company: 'GoogleCloud', location: 'Mountain View, CA', type: 'Full-time', category: 'Cloud', salary_min: 125000, salary_max: 175000, matchPercentage: 87, matchedSkills: ['GCP', 'Cloud'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-20') },
  { id: 58, title: 'Firebase Developer', company: 'RealTimeApps', location: 'Remote', type: 'Full-time', category: 'Backend', salary_min: 95000, salary_max: 135000, matchPercentage: 80, matchedSkills: ['Firebase', 'NoSQL'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-19') },
  { id: 59, title: 'Supabase Developer', company: 'OpenSourceDB', location: 'Remote', type: 'Full-time', category: 'Backend', salary_min: 90000, salary_max: 130000, matchPercentage: 76, matchedSkills: ['Supabase', 'PostgreSQL'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-18') },
  { id: 60, title: 'Vercel Platform Engineer', company: 'EdgeComputing', location: 'Remote', type: 'Full-time', category: 'Platform', salary_min: 105000, salary_max: 145000, matchPercentage: 82, matchedSkills: ['Vercel', 'Next.js'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-17') },
  { id: 61, title: 'Netlify Developer', company: 'JAMstackPro', location: 'Remote', type: 'Full-time', category: 'Frontend', salary_min: 90000, salary_max: 130000, matchPercentage: 78, matchedSkills: ['Netlify', 'JAMstack'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-16') },
  { id: 62, title: 'Heroku Developer', company: 'PaaSMasters', location: 'San Francisco, CA', type: 'Full-time', category: 'Platform', salary_min: 95000, salary_max: 135000, matchPercentage: 74, matchedSkills: ['Heroku', 'Cloud'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-15') },
  { id: 63, title: 'Digital Ocean Engineer', company: 'CloudInfra', location: 'Remote', type: 'Full-time', category: 'Infrastructure', salary_min: 100000, salary_max: 140000, matchPercentage: 72, matchedSkills: ['DigitalOcean', 'Linux'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-14') },
  { id: 64, title: 'Tailwind CSS Expert', company: 'ModernUI', location: 'Remote', type: 'Full-time', category: 'Frontend', salary_min: 85000, salary_max: 125000, matchPercentage: 83, matchedSkills: ['Tailwind CSS', 'CSS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-13') },
  { id: 65, title: 'Material-UI Developer', company: 'ComponentLib', location: 'New York, NY', type: 'Full-time', category: 'Frontend', salary_min: 90000, salary_max: 130000, matchPercentage: 79, matchedSkills: ['Material-UI', 'React'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-12') },
  { id: 66, title: 'Chakra UI Specialist', company: 'AccessibleUI', location: 'Remote', type: 'Full-time', category: 'Frontend', salary_min: 85000, salary_max: 125000, matchPercentage: 77, matchedSkills: ['Chakra UI', 'React'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-11') },
  { id: 67, title: 'Ant Design Developer', company: 'EnterpriseUI', location: 'Boston, MA', type: 'Full-time', category: 'Frontend', salary_min: 90000, salary_max: 130000, matchPercentage: 75, matchedSkills: ['Ant Design', 'React'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-10') },
  { id: 68, title: 'Bootstrap Developer', company: 'ResponsiveWeb', location: 'Chicago, IL', type: 'Full-time', category: 'Frontend', salary_min: 75000, salary_max: 115000, matchPercentage: 70, matchedSkills: ['Bootstrap', 'CSS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-09') },
  { id: 69, title: 'SASS/SCSS Developer', company: 'StyleMasters', location: 'Remote', type: 'Full-time', category: 'Frontend', salary_min: 80000, salary_max: 120000, matchPercentage: 73, matchedSkills: ['SASS', 'CSS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-08') },
  { id: 70, title: 'Webpack Engineer', company: 'BuildTools', location: 'Seattle, WA', type: 'Full-time', category: 'Build Tools', salary_min: 95000, salary_max: 135000, matchPercentage: 71, matchedSkills: ['Webpack', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-07') },
  { id: 71, title: 'Vite Developer', company: 'FastBuild', location: 'Remote', type: 'Full-time', category: 'Build Tools', salary_min: 90000, salary_max: 130000, matchPercentage: 80, matchedSkills: ['Vite', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-06') },
  { id: 72, title: 'Rollup.js Expert', company: 'ModuleBundlers', location: 'San Francisco, CA', type: 'Full-time', category: 'Build Tools', salary_min: 95000, salary_max: 135000, matchPercentage: 68, matchedSkills: ['Rollup', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-05') },
  { id: 73, title: 'Babel Developer', company: 'TranspileJS', location: 'Remote', type: 'Full-time', category: 'Tooling', salary_min: 90000, salary_max: 130000, matchPercentage: 66, matchedSkills: ['Babel', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-04') },
  { id: 74, title: 'ESLint Configuration Expert', company: 'CodeQuality', location: 'Remote', type: 'Full-time', category: 'Tooling', salary_min: 85000, salary_max: 125000, matchPercentage: 64, matchedSkills: ['ESLint', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-03') },
  { id: 75, title: 'Prettier Specialist', company: 'FormatCode', location: 'Remote', type: 'Full-time', category: 'Tooling', salary_min: 80000, salary_max: 120000, matchPercentage: 62, matchedSkills: ['Prettier', 'Code Style'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-02') },
  { id: 76, title: 'Storybook Developer', company: 'ComponentDoc', location: 'New York, NY', type: 'Full-time', category: 'Frontend', salary_min: 90000, salary_max: 130000, matchPercentage: 81, matchedSkills: ['Storybook', 'React'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-10-01') },
  { id: 77, title: 'Figma to Code Specialist', company: 'DesignToDev', location: 'Remote', type: 'Full-time', category: 'Design', salary_min: 85000, salary_max: 125000, matchPercentage: 76, matchedSkills: ['Figma', 'CSS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-30') },
  { id: 78, title: 'Adobe XD Developer', company: 'UXtoUI', location: 'Los Angeles, CA', type: 'Full-time', category: 'Design', salary_min: 80000, salary_max: 120000, matchPercentage: 72, matchedSkills: ['Adobe XD', 'UI'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-29') },
  { id: 79, title: 'Sketch Plugin Developer', company: 'DesignTools', location: 'San Francisco, CA', type: 'Full-time', category: 'Design', salary_min: 85000, salary_max: 125000, matchPercentage: 68, matchedSkills: ['Sketch', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-28') },
  { id: 80, title: 'Framer Motion Expert', company: 'AnimationPro', location: 'Remote', type: 'Full-time', category: 'Frontend', salary_min: 90000, salary_max: 130000, matchPercentage: 84, matchedSkills: ['Framer Motion', 'React'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-27') },
  { id: 81, title: 'Three.js Developer', company: '3DWebApps', location: 'Remote', type: 'Full-time', category: '3D Graphics', salary_min: 105000, salary_max: 145000, matchPercentage: 79, matchedSkills: ['Three.js', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-26') },
  { id: 82, title: 'WebGL Engineer', company: 'GraphicsWeb', location: 'San Jose, CA', type: 'Full-time', category: 'Graphics', salary_min: 110000, salary_max: 150000, matchPercentage: 74, matchedSkills: ['WebGL', 'Graphics'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-25') },
  { id: 83, title: 'Canvas API Expert', company: '2DGraphics', location: 'Remote', type: 'Full-time', category: 'Graphics', salary_min: 90000, salary_max: 130000, matchPercentage: 70, matchedSkills: ['Canvas', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-24') },
  { id: 84, title: 'D3.js Visualization Dev', company: 'DataViz', location: 'Boston, MA', type: 'Full-time', category: 'Data Visualization', salary_min: 100000, salary_max: 140000, matchPercentage: 82, matchedSkills: ['D3.js', 'Visualization'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-23') },
  { id: 85, title: 'Chart.js Developer', company: 'ChartMasters', location: 'Remote', type: 'Full-time', category: 'Data Visualization', salary_min: 85000, salary_max: 125000, matchPercentage: 77, matchedSkills: ['Chart.js', 'JavaScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-22') },
  { id: 86, title: 'Recharts Specialist', company: 'ReactCharts', location: 'Remote', type: 'Full-time', category: 'Data Visualization', salary_min: 90000, salary_max: 130000, matchPercentage: 80, matchedSkills: ['Recharts', 'React'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-21') },
  { id: 87, title: 'Plotly Developer', company: 'InteractiveData', location: 'New York, NY', type: 'Full-time', category: 'Data Visualization', salary_min: 95000, salary_max: 135000, matchPercentage: 75, matchedSkills: ['Plotly', 'Python'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-20') },
  { id: 88, title: 'Socket.io Developer', company: 'RealtimeApps', location: 'Remote', type: 'Full-time', category: 'Real-time', salary_min: 100000, salary_max: 140000, matchPercentage: 86, matchedSkills: ['Socket.io', 'Node.js'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-19') },
  { id: 89, title: 'WebSocket Engineer', company: 'LiveData', location: 'San Francisco, CA', type: 'Full-time', category: 'Real-time', salary_min: 105000, salary_max: 145000, matchPercentage: 83, matchedSkills: ['WebSocket', 'Real-time'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-18') },
  { id: 90, title: 'WebRTC Developer', company: 'VideoCalls', location: 'Remote', type: 'Full-time', category: 'Communications', salary_min: 110000, salary_max: 150000, matchPercentage: 78, matchedSkills: ['WebRTC', 'Video'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-17') },
  { id: 91, title: 'Stripe Integration Dev', company: 'PaymentGateway', location: 'Remote', type: 'Full-time', category: 'Payments', salary_min: 95000, salary_max: 135000, matchPercentage: 85, matchedSkills: ['Stripe', 'Payments'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-16') },
  { id: 92, title: 'PayPal Developer', company: 'E-commerce', location: 'San Jose, CA', type: 'Full-time', category: 'Payments', salary_min: 90000, salary_max: 130000, matchPercentage: 80, matchedSkills: ['PayPal', 'API'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-15') },
  { id: 93, title: 'Twilio Developer', company: 'CommsPlatform', location: 'Remote', type: 'Full-time', category: 'Communications', salary_min: 100000, salary_max: 140000, matchPercentage: 82, matchedSkills: ['Twilio', 'API'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-14') },
  { id: 94, title: 'SendGrid Integration', company: 'EmailServices', location: 'Remote', type: 'Full-time', category: 'Email', salary_min: 85000, salary_max: 125000, matchPercentage: 76, matchedSkills: ['SendGrid', 'Email'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-13') },
  { id: 95, title: 'Auth0 Developer', company: 'IdentityPro', location: 'Seattle, WA', type: 'Full-time', category: 'Authentication', salary_min: 105000, salary_max: 145000, matchPercentage: 88, matchedSkills: ['Auth0', 'Security'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-12') },
  { id: 96, title: 'Okta Engineer', company: 'EnterpriseAuth', location: 'Boston, MA', type: 'Full-time', category: 'IAM', salary_min: 110000, salary_max: 150000, matchPercentage: 84, matchedSkills: ['Okta', 'IAM'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-11') },
  { id: 97, title: 'Cognito Developer', company: 'AWSAuth', location: 'Remote', type: 'Full-time', category: 'Authentication', salary_min: 100000, salary_max: 140000, matchPercentage: 87, matchedSkills: ['AWS Cognito', 'AWS'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-10') },
  { id: 98, title: 'Firebase Auth Specialist', company: 'MobileAuth', location: 'Remote', type: 'Full-time', category: 'Authentication', salary_min: 90000, salary_max: 130000, matchPercentage: 81, matchedSkills: ['Firebase', 'Auth'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-09') },
  { id: 99, title: 'Prisma ORM Developer', company: 'DatabaseTools', location: 'San Francisco, CA', type: 'Full-time', category: 'Database', salary_min: 95000, salary_max: 135000, matchPercentage: 83, matchedSkills: ['Prisma', 'ORM'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-08') },
  { id: 100, title: 'TypeORM Developer', company: 'TypeScriptDB', location: 'Remote', type: 'Full-time', category: 'Database', salary_min: 90000, salary_max: 130000, matchPercentage: 79, matchedSkills: ['TypeORM', 'TypeScript'], matchedCount: 2, totalUserSkills: 5, applyLink: '#', postedDate: new Date('2024-09-07') },
];

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      // ==========================================
      // TODO: IMPLEMENTASI API CALL DI SINI
      // ==========================================
      // Uncomment kode di bawah untuk call API:
      // 
      // const response = await api.get('/jobs/recommendations');
      // const data = response.data;
      // 
      // if (data.success && data.jobs && Array.isArray(data.jobs)) {
      //   setJobs(data.jobs);
      // } else {
      //   toast.error('Invalid response from server');
      //   setJobs([]);
      // }
      // ==========================================
      
      // TEMPORARY: Menggunakan dummy data
      setJobs(DUMMY_JOBS);
      
    } catch (error) {
      console.error('❌ Failed to fetch jobs:', error);
      toast.error('Failed to load jobs');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-game-purple"></div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
          Job Recommendations
        </h1>
        <p className="text-gray-400">Find opportunities that match your skills ({jobs.length} jobs available)</p>
      </motion.div>

      <div className="space-y-4">
        {jobs.map((job, index) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="game-card p-5 rounded-xl hover:scale-[1.005] transition-all">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Left Side - Job Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      {/* Match Score Circle */}
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-game-purple to-game-pink flex items-center justify-center flex-shrink-0">
                        <span className="text-lg font-bold">{job.matchPercentage}%</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold mb-1 truncate">{job.title}</h3>
                        <p className="text-gray-300 mb-2">{job.company}</p>
                        
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400 mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            <span>{job.type}</span>
                          </div>
                          {job.category && (
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" />
                              <span>{job.category}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(job.postedDate).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {/* Matched Skills */}
                        {job.matchedSkills && job.matchedSkills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {job.matchedSkills.slice(0, 5).map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400"
                              >
                                ✓ {skill}
                              </span>
                            ))}
                            {job.matchedSkills.length > 5 && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400">
                                +{job.matchedSkills.length - 5} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* Salary Info */}
                        {(job.salary_min || job.salary_max) && (
                          <div className="text-sm font-semibold text-game-gold">
                            ${Math.round(job.salary_min).toLocaleString()} - ${Math.round(job.salary_max).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Side - Actions */}
                  <div className="flex flex-col justify-center gap-3 lg:w-48 lg:border-l lg:border-white/10 lg:pl-4">
                    {/* Match Info */}
                    <div className="text-xs text-gray-400">
                      <div className="mb-1">
                        Matched: {job.matchedCount}/{job.totalUserSkills} skills
                      </div>
                      {job.matchedSkills && job.matchedSkills.length > 0 && (
                        <div className="text-green-400">
                          ✓ {job.matchedCount} matches
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2">
                      <a
                        href={job.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-4 py-2 bg-gradient-to-r from-game-purple to-game-pink rounded-lg text-sm font-semibold text-center hover:shadow-lg hover:shadow-game-purple/50 transition-all flex items-center justify-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Apply Now
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
          </motion.div>
        ))}
      </div>

      {jobs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No job recommendations available</p>
          <p className="text-gray-500 mt-2">Complete more skills to get better recommendations</p>
        </div>
      )}
    </div>
  );
};

export default Jobs;
