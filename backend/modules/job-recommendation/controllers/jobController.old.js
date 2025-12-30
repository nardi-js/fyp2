import { exec } from 'child_process';
import { promisify } from 'util';
import User from '../../user-personalization/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const execPromise = promisify(exec);

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
  console.error("❌ FATAL: Adzuna API credentials not found in .env file.");
  console.error("Please ensure ADZUNA_APP_ID and ADZUNA_APP_KEY are set.");
  process.exit(1);
}

const ADZUNA_BASE_URL = 'https://api.adzuna.com/v1/api/jobs';

/**
 * Calculate skill match percentage between user skills and job content
 */
const calculateSkillMatch = (userSkills, jobContent) => {
  if (!userSkills || userSkills.length === 0) {
    return { percentage: 0, matchedSkills: [], totalUserSkills: 0, matchedCount: 0 };
  }

  // Combine all job text fields into one searchable content
  const jobText = `
    ${jobContent.title || ''} 
    ${jobContent.description || ''} 
    ${jobContent.category?.label || ''} 
    ${jobContent.company?.display_name || ''}
  `.toLowerCase();

  const matchedSkillNames = [];

  // Check each user skill against job content
  userSkills.forEach(skill => {
    const skillName = skill.toLowerCase();
    // Check if skill is mentioned anywhere in job content
    if (jobText.includes(skillName)) {
      matchedSkillNames.push(skill);
    }
  });

  const percentage = Math.round((matchedSkillNames.length / userSkills.length) * 100);
  
  return {
    percentage,
    matchedSkills: matchedSkillNames,
    totalUserSkills: userSkills.length,
    matchedCount: matchedSkillNames.length
  };
};

/**
 * Fetch jobs from Adzuna API (Currently using dummy data)
 */
export const getJobs = async (req, res) => {
  const logPrefix = `[Jobs API - ${new Date().toISOString()}]`;
  console.log(`${logPrefix} ========== GET JOBS CALLED ==========`);
  console.log(`${logPrefix} Received request to get jobs.`);

  try {
    const userId = req.userId;
    const page = parseInt(req.query.page) || 1;
    const resultsPerPage = parseInt(req.query.results_per_page) || 50;

    console.log(`${logPrefix} Fetching user ${userId}...`);
    // Get user and their skills
    const user = await User.findById(userId)
      .populate('completedSkills.skillId')
      .populate('activeSkills');

    if (!user) {
      console.error(`${logPrefix} ❌ User not found: ${userId}`);
      return res.status(404).json({ error: 'User not found' });
    }
    console.log(`${logPrefix} ✅ User found: ${user.username}`);

    // Collect all user skills (both completed and active)
    const userSkills = [
      ...user.completedSkills.map(cs => cs.skillId.title),
      ...user.activeSkills.map(s => s.title)
    ];
    console.log(`${logPrefix} User skills: [${userSkills.join(', ')}]`);

    // DUMMY DATA - 20 jobs with various tech stacks
    const dummyJobs = [
      {
        id: '1',
        title: 'Senior Full Stack Developer',
        company: 'TechCorp Solutions',
        location: 'San Francisco, CA',
        description: 'We are seeking an experienced Full Stack Developer with expertise in React, Node.js, and MongoDB. You will be responsible for building scalable web applications using modern JavaScript frameworks and working with cloud infrastructure.',
        category: 'Software Development',
        salary_min: 120000,
        salary_max: 160000,
        contract_type: 'Full-time',
        contract_time: 'Permanent',
        created: '2025-12-01T10:00:00Z',
        redirect_url: 'https://example.com/job/1'
      },
      {
        id: '2',
        title: 'Frontend React Developer',
        company: 'StartupHub Inc',
        location: 'New York, NY',
        description: 'Join our team as a Frontend Developer specializing in React and modern JavaScript. Experience with state management, hooks, and component architecture required.',
        category: 'Frontend Development',
        salary_min: 90000,
        salary_max: 130000,
        contract_type: 'Full-time',
        created: '2025-12-02T09:30:00Z',
        redirect_url: 'https://example.com/job/2'
      },
      {
        id: '3',
        title: 'Backend Node.js Engineer',
        company: 'Cloud Systems Ltd',
        location: 'Austin, TX',
        description: 'Looking for a Backend Engineer with strong Node.js and Express experience. You will design and implement RESTful APIs and microservices architecture.',
        category: 'Backend Development',
        salary_min: 100000,
        salary_max: 140000,
        contract_type: 'Full-time',
        created: '2025-12-01T14:20:00Z',
        redirect_url: 'https://example.com/job/3'
      },
      {
        id: '4',
        title: 'Python Data Engineer',
        company: 'DataFlow Analytics',
        location: 'Seattle, WA',
        description: 'Seeking a Data Engineer proficient in Python, SQL, and ETL processes. Experience with data pipelines and big data technologies is a plus.',
        category: 'Data Engineering',
        salary_min: 110000,
        salary_max: 150000,
        contract_type: 'Full-time',
        created: '2025-11-30T11:00:00Z',
        redirect_url: 'https://example.com/job/4'
      },
      {
        id: '5',
        title: 'JavaScript Developer',
        company: 'WebDev Pro',
        location: 'Remote',
        description: 'Remote JavaScript Developer position. Work with modern ES6+ JavaScript, async/await, and build interactive web applications.',
        category: 'Web Development',
        salary_min: 85000,
        salary_max: 120000,
        contract_type: 'Full-time',
        created: '2025-12-03T08:15:00Z',
        redirect_url: 'https://example.com/job/5'
      },
      {
        id: '6',
        title: 'MongoDB Database Administrator',
        company: 'Database Solutions Inc',
        location: 'Boston, MA',
        description: 'Database Administrator role focusing on MongoDB. Responsibilities include database design, optimization, backup strategies, and performance tuning.',
        category: 'Database Administration',
        salary_min: 95000,
        salary_max: 135000,
        contract_type: 'Full-time',
        created: '2025-11-29T13:45:00Z',
        redirect_url: 'https://example.com/job/6'
      },
      {
        id: '7',
        title: 'Full Stack JavaScript Developer',
        company: 'Innovation Labs',
        location: 'Los Angeles, CA',
        description: 'Full Stack role using JavaScript across the entire stack. Experience with React, Node.js, Express, and MongoDB required.',
        category: 'Software Development',
        salary_min: 105000,
        salary_max: 145000,
        contract_type: 'Full-time',
        created: '2025-12-02T16:30:00Z',
        redirect_url: 'https://example.com/job/7'
      },
      {
        id: '8',
        title: 'React Native Mobile Developer',
        company: 'MobileFirst Tech',
        location: 'Chicago, IL',
        description: 'Mobile developer position using React Native. Build cross-platform mobile applications with JavaScript and React.',
        category: 'Mobile Development',
        salary_min: 100000,
        salary_max: 140000,
        contract_type: 'Full-time',
        created: '2025-12-01T10:20:00Z',
        redirect_url: 'https://example.com/job/8'
      },
      {
        id: '9',
        title: 'Python Backend Developer',
        company: 'ServerSide Solutions',
        location: 'Denver, CO',
        description: 'Backend developer role with Python. Work on Django/Flask applications, REST APIs, and database integration.',
        category: 'Backend Development',
        salary_min: 95000,
        salary_max: 130000,
        contract_type: 'Full-time',
        created: '2025-11-28T09:00:00Z',
        redirect_url: 'https://example.com/job/9'
      },
      {
        id: '10',
        title: 'Node.js Microservices Developer',
        company: 'Microtech Industries',
        location: 'Portland, OR',
        description: 'Develop microservices using Node.js and Express. Experience with Docker, Kubernetes, and cloud platforms preferred.',
        category: 'Backend Development',
        salary_min: 110000,
        salary_max: 150000,
        contract_type: 'Full-time',
        created: '2025-12-03T11:30:00Z',
        redirect_url: 'https://example.com/job/10'
      },
      {
        id: '11',
        title: 'MERN Stack Developer',
        company: 'FullStack Ventures',
        location: 'Miami, FL',
        description: 'MERN Stack Developer needed. Build applications using MongoDB, Express, React, and Node.js. Full stack responsibilities.',
        category: 'Software Development',
        salary_min: 100000,
        salary_max: 140000,
        contract_type: 'Full-time',
        created: '2025-12-01T15:00:00Z',
        redirect_url: 'https://example.com/job/11'
      },
      {
        id: '12',
        title: 'JavaScript UI Developer',
        company: 'UserInterface Co',
        location: 'San Diego, CA',
        description: 'UI Developer specializing in JavaScript and modern frameworks. Create responsive and interactive user interfaces.',
        category: 'Frontend Development',
        salary_min: 85000,
        salary_max: 115000,
        contract_type: 'Full-time',
        created: '2025-11-30T14:15:00Z',
        redirect_url: 'https://example.com/job/12'
      },
      {
        id: '13',
        title: 'Python Machine Learning Engineer',
        company: 'AI Innovations',
        location: 'Palo Alto, CA',
        description: 'ML Engineer using Python. Work on machine learning models, data analysis, and AI solutions using Python libraries.',
        category: 'Machine Learning',
        salary_min: 130000,
        salary_max: 180000,
        contract_type: 'Full-time',
        created: '2025-12-02T10:45:00Z',
        redirect_url: 'https://example.com/job/13'
      },
      {
        id: '14',
        title: 'React Frontend Engineer',
        company: 'Frontend Masters',
        location: 'Atlanta, GA',
        description: 'Frontend Engineer position focusing on React development. Build modern web applications with emphasis on performance and user experience.',
        category: 'Frontend Development',
        salary_min: 90000,
        salary_max: 125000,
        contract_type: 'Full-time',
        created: '2025-12-01T12:00:00Z',
        redirect_url: 'https://example.com/job/14'
      },
      {
        id: '15',
        title: 'NoSQL Database Developer',
        company: 'DataBase Experts',
        location: 'Phoenix, AZ',
        description: 'Database developer with MongoDB and other NoSQL technologies. Design schemas, optimize queries, and manage database infrastructure.',
        category: 'Database Development',
        salary_min: 100000,
        salary_max: 135000,
        contract_type: 'Full-time',
        created: '2025-11-29T16:20:00Z',
        redirect_url: 'https://example.com/job/15'
      },
      {
        id: '16',
        title: 'Node.js API Developer',
        company: 'API Gateway Inc',
        location: 'Dallas, TX',
        description: 'API Developer using Node.js and Express. Design and implement RESTful APIs with focus on scalability and security.',
        category: 'Backend Development',
        salary_min: 95000,
        salary_max: 130000,
        contract_type: 'Full-time',
        created: '2025-12-03T09:30:00Z',
        redirect_url: 'https://example.com/job/16'
      },
      {
        id: '17',
        title: 'Python Web Developer',
        company: 'WebPython Solutions',
        location: 'Philadelphia, PA',
        description: 'Web Developer using Python frameworks. Build web applications, APIs, and integrate with various services.',
        category: 'Web Development',
        salary_min: 90000,
        salary_max: 125000,
        contract_type: 'Full-time',
        created: '2025-12-02T13:00:00Z',
        redirect_url: 'https://example.com/job/17'
      },
      {
        id: '18',
        title: 'JavaScript Full Stack Engineer',
        company: 'CodeCraft Studios',
        location: 'Nashville, TN',
        description: 'Full Stack Engineer with JavaScript expertise. Work on both frontend and backend using modern JavaScript technologies.',
        category: 'Software Development',
        salary_min: 100000,
        salary_max: 140000,
        contract_type: 'Full-time',
        created: '2025-11-30T10:30:00Z',
        redirect_url: 'https://example.com/job/18'
      },
      {
        id: '19',
        title: 'React + Node.js Developer',
        company: 'TechStack Inc',
        location: 'Charlotte, NC',
        description: 'Developer role combining React frontend with Node.js backend. Build end-to-end features for web applications.',
        category: 'Software Development',
        salary_min: 95000,
        salary_max: 135000,
        contract_type: 'Full-time',
        created: '2025-12-01T11:15:00Z',
        redirect_url: 'https://example.com/job/19'
      },
      {
        id: '20',
        title: 'MongoDB + Python Developer',
        company: 'DataStack Solutions',
        location: 'Columbus, OH',
        description: 'Developer combining MongoDB database expertise with Python programming. Work on data-intensive applications.',
        category: 'Backend Development',
        salary_min: 100000,
        salary_max: 140000,
        contract_type: 'Full-time',
        created: '2025-12-03T14:45:00Z',
        redirect_url: 'https://example.com/job/20'
      }
    ];

    console.log(`${logPrefix} Using dummy data with ${dummyJobs.length} jobs`);

    // Calculate skill match for each job
    const jobsWithMatch = dummyJobs.map(job => {
      const matchData = calculateSkillMatch(userSkills, job);
      
      return {
        ...job,
        salary_is_predicted: '0',
        latitude: 37.7749,
        longitude: -122.4194,
        // Match information
        matchPercentage: matchData.percentage,
        matchedSkills: matchData.matchedSkills,
        totalUserSkills: matchData.totalUserSkills,
        matchedCount: matchData.matchedCount
      };
    });

    // Sort by match percentage (highest first)
    jobsWithMatch.sort((a, b) => b.matchPercentage - a.matchPercentage);
    console.log(`${logPrefix} Sorted ${jobsWithMatch.length} jobs by match percentage.`);

    console.log(`${logPrefix} 🎉 Successfully processed jobs. Sending response.`);
    res.json({
      success: true,
      count: jobsWithMatch.length,
      userSkills: userSkills,
      jobs: jobsWithMatch,
      pagination: {
        currentPage: page,
        resultsPerPage: resultsPerPage,
        totalResults: jobsWithMatch.length
      }
    });

  } catch (error) {
    console.error(`${logPrefix} ❌ Unhandled error in getJobs:`, error.message);
    console.error('Full error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch jobs',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/**
 * Get job recommendations (same as getJobs but with different endpoint name for backward compatibility)
 */
export const getJobRecommendations = async (req, res) => {
  console.log(`[Jobs API] ========== RECOMMENDATIONS ENDPOINT CALLED ==========`);
  console.log(`[Jobs API] User ID: ${req.userId}`);
  console.log(`[Jobs API] Request received for recommendations, forwarding to getJobs.`);
  return getJobs(req, res);
};

/**
 * Search jobs with specific query
 */
export const searchJobs = async (req, res) => {
  const logPrefix = `[Jobs API - Search - ${new Date().toISOString()}]`;
  console.log(`${logPrefix} Received request to search jobs.`);

  try {
    const userId = req.userId;
    const { query, location } = req.query;
    const page = parseInt(req.query.page) || 1;
    const resultsPerPage = parseInt(req.query.results_per_page) || 50;
    const country = req.query.country || 'us';

    if (!query) {
      console.error(`${logPrefix} ❌ Search query is required.`);
      return res.status(400).json({ error: 'Search query is required' });
    }
    console.log(`${logPrefix} Search query: "${query}", Location: "${location || 'any'}"`);

    // Get user and their skills
    console.log(`${logPrefix} Fetching user ${userId}...`);
    const user = await User.findById(userId)
      .populate('completedSkills.skillId')
      .populate('activeSkills');

    if (!user) {
      console.error(`${logPrefix} ❌ User not found: ${userId}`);
      return res.status(404).json({ error: 'User not found' });
    }
    console.log(`${logPrefix} ✅ User found: ${user.username}`);

    // Collect all user skills
    const userSkills = [
      ...user.completedSkills.map(cs => cs.skillId.title),
      ...user.activeSkills.map(s => s.title)
    ];
    console.log(`${logPrefix} User skills: [${userSkills.join(', ')}]`);

    // Build search parameters
    let searchParams = `app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_APP_KEY}&results_per_page=${resultsPerPage}&what=${encodeURIComponent(query)}`;
    if (location) {
      searchParams += `&where=${encodeURIComponent(location)}`;
    }

    // Fetch jobs from Adzuna API with search query using curl
    const apiUrl = `${ADZUNA_BASE_URL}/${country}/search/${page}?${searchParams}`;
    const curlCommand = `curl -s "${apiUrl}"`;
    
    console.log(`${logPrefix} 🚀 Executing curl command: ${curlCommand}`);
    const { stdout, stderr } = await execPromise(curlCommand);
    
    if (stderr) {
      console.error(`${logPrefix} ❌ Curl stderr:`, stderr);
    }
    
    if (!stdout) {
      console.error(`${logPrefix} ❌ Curl stdout is empty.`);
      return res.status(500).json({ error: 'Failed to search jobs from Adzuna', details: 'Empty response from API' });
    }

    let adzunaData;
    try {
      adzunaData = JSON.parse(stdout);
    } catch (parseError) {
      console.error(`${logPrefix} ❌ Failed to parse JSON response:`, parseError.message);
      return res.status(500).json({ error: 'Failed to parse Adzuna API response', details: parseError.message });
    }

    const jobs = adzunaData.results || [];
    console.log(`${logPrefix} ✅ Parsed ${jobs.length} jobs.`);

    // Calculate skill match for each job
    const jobsWithMatch = jobs.map(job => {
      const matchData = calculateSkillMatch(userSkills, job);
      
      return {
        id: job.id,
        title: job.title,
        company: job.company?.display_name || 'Company not specified',
        location: job.location?.display_name || 'Location not specified',
        description: job.description,
        category: job.category?.label || 'General',
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        salary_is_predicted: job.salary_is_predicted,
        contract_type: job.contract_type,
        contract_time: job.contract_time,
        created: job.created,
        redirect_url: job.redirect_url,
        latitude: job.latitude,
        longitude: job.longitude,
        // Match information
        matchPercentage: matchData.percentage,
        matchedSkills: matchData.matchedSkills,
        totalUserSkills: matchData.totalUserSkills,
        matchedCount: matchData.matchedCount
      };
    });

    // Sort by match percentage (highest first)
    jobsWithMatch.sort((a, b) => b.matchPercentage - a.matchPercentage);
    console.log(`${logPrefix} Sorted jobs by match percentage.`);

    console.log(`${logPrefix} 🎉 Successfully processed search results. Sending response.`);
    res.json({
      success: true,
      count: jobsWithMatch.length,
      query: query,
      location: location,
      userSkills: userSkills,
      jobs: jobsWithMatch,
      pagination: {
        currentPage: page,
        resultsPerPage: resultsPerPage,
        totalResults: adzunaData.count || 0
      }
    });

  } catch (error) {
    console.error(`${logPrefix} ❌ Unhandled error in searchJobs:`, error.message);
    console.error('Full error:', error);
    res.status(500).json({ 
      error: 'Failed to search jobs',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};
