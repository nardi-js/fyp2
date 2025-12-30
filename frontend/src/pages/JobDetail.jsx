import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Briefcase, TrendingUp, ExternalLink, Lightbulb, Target } from 'lucide-react';
import toast from 'react-hot-toast';
// import api from '../lib/api'; // Uncomment when implementing API

// DUMMY JOB DETAIL DATA
const DUMMY_JOB_DETAIL = {
  id: '1',
  title: 'Senior Full Stack Developer',
  company: 'TechCorp Solutions',
  location: 'San Francisco, CA',
  type: 'Full-time',
  category: 'Software Development',
  description: 'We are looking for an experienced Full Stack Developer to join our team. You will work on cutting-edge projects using React, Node.js, and modern web technologies. This role offers great growth opportunities and competitive compensation.',
  requirements: [
    '5+ years of experience in web development',
    'Strong knowledge of React and Node.js',
    'Experience with MongoDB or similar NoSQL databases',
    'Familiarity with cloud platforms (AWS, Azure, or GCP)',
    'Excellent problem-solving skills'
  ],
  responsibilities: [
    'Design and develop scalable web applications',
    'Collaborate with cross-functional teams',
    'Write clean, maintainable code',
    'Participate in code reviews',
    'Mentor junior developers'
  ],
  salary_min: 120000,
  salary_max: 160000,
  matchPercentage: 95,
  matchedSkills: ['React', 'Node.js', 'MongoDB', 'JavaScript'],
  missingSkills: ['AWS'],
  matchedCount: 4,
  totalUserSkills: 5,
  applyLink: 'https://example.com/apply',
  postedDate: new Date('2024-12-15')
};

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [roadmap, setRoadmap] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);

  useEffect(() => {
    fetchJobDetail();
  }, [id]);

  const fetchJobDetail = async () => {
    try {
      // ==========================================
      // TODO: IMPLEMENTASI API CALL DI SINI
      // ==========================================
      // Uncomment kode di bawah untuk call API:
      // 
      // const { data } = await api.get(`/jobs/${id}`);
      // setJob(data.job);
      // ==========================================
      
      // TEMPORARY: Menggunakan dummy data
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      setJob(DUMMY_JOB_DETAIL);
      
    } catch (error) {
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const generateRoadmap = async () => {
    if (!job?.missingSkills || job.missingSkills.length === 0) {
      toast.error('No missing skills to create a roadmap');
      return;
    }

    setGeneratingRoadmap(true);
    try {
      // ==========================================
      // TODO: IMPLEMENTASI API CALL DI SINI
      // ==========================================
      // Uncomment kode di bawah untuk call API:
      // 
      // const { data } = await api.post(`/jobs/${id}/roadmap`, {
      //   missingSkills: job.missingSkills
      // });
      // setRoadmap(data.roadmap);
      // ==========================================
      
      // TEMPORARY: Generate dummy roadmap
      await new Promise(resolve => setTimeout(resolve, 1000));
      const dummyRoadmap = job.missingSkills.map((skill, index) => ({
        id: index + 1,
        skill: skill,
        estimatedTime: '2-4 weeks',
        resources: [
          { type: 'Course', name: `Learn ${skill}`, url: '#' },
          { type: 'Documentation', name: `${skill} Official Docs`, url: '#' },
          { type: 'Practice', name: `${skill} Exercises`, url: '#' }
        ]
      }));
      setRoadmap(dummyRoadmap);
      
      toast.success('Learning roadmap generated!');
    } catch (error) {
      toast.error('Failed to generate roadmap');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-game-purple"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">Job not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <button
        onClick={() => navigate('/jobs')}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Jobs
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="game-card p-8 rounded-xl mb-6"
      >
        <h1 className="text-4xl font-bold mb-3">{job.title}</h1>
        <p className="text-2xl text-gray-300 mb-4">{job.company}</p>

        <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-6">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>{job.type}</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            <span>{job.level}</span>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">Salary</h2>
          <p className="text-game-gold text-lg">{job.salary}</p>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">Description</h2>
          <div className="text-gray-300 whitespace-pre-line">
            {job.fullDescription || job.description}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">Required Skills</h2>
          <div className="flex flex-wrap gap-2">
            {job.requiredSkills.map((skill, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-game-purple/20 border border-game-purple/30 rounded-lg"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {job.niceToHave && job.niceToHave.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3">Nice to Have</h2>
            <div className="flex flex-wrap gap-2">
              {job.niceToHave.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-400"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <a
            href={job.applyLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all flex items-center gap-2"
          >
            Apply Now
            <ExternalLink className="w-5 h-5" />
          </a>
        </div>
      </motion.div>

      {job.missingSkills && job.missingSkills.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="game-card p-6 rounded-xl mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-bold">Skills You Need</h2>
          </div>
          <p className="text-gray-400 mb-4">
            You're missing {job.missingSkills.length} skill(s) for this position. Generate a learning roadmap to prepare!
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {job.missingSkills.map((skill, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400"
              >
                {skill}
              </span>
            ))}
          </div>
          <button
            onClick={generateRoadmap}
            disabled={generatingRoadmap}
            className="px-6 py-3 bg-gradient-to-r from-game-cyan to-game-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-game-cyan/50 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Target className="w-5 h-5" />
            {generatingRoadmap ? 'Generating...' : 'Prepare Roadmap'}
          </button>
        </motion.div>
      )}

      {roadmap.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="game-card p-6 rounded-xl"
        >
          <h2 className="text-xl font-bold mb-4">Your Learning Roadmap</h2>
          <p className="text-gray-400 mb-6">
            Follow this path to acquire the skills needed for this job
          </p>
          <div className="space-y-4">
            {roadmap.map((item, idx) => (
              <div
                key={idx}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold">{item.skill}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs ${
                    item.difficulty === 'beginner' ? 'bg-green-500/20 text-green-400' :
                    item.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {item.difficulty}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mb-3">{item.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span>⏱️ {item.duration} min</span>
                  <span>⚡ {item.xpReward} XP</span>
                  <span>🎯 {item.missions} missions</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Link
              to="/skills"
              className="inline-block px-6 py-3 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all"
            >
              Start Learning
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default JobDetail;
