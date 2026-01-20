import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Briefcase, TrendingUp, ExternalLink, Lightbulb, Target, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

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
      console.log('Fetching job detail for ID:', id);
      const { data } = await api.get(`/jobs/${id}`);
      
      console.log('Job detail response:', data);
      
      if (data.success && data.data?.job) {
        const jobData = data.data.job;
        
        // Calculate match percentage
        const matchPercentage = Math.round((jobData.skillMatch || 0) * 100);
        
        setJob({
          ...jobData,
          matchPercentage,
          matchedCount: jobData.matchedSkills?.length || 0,
          totalUserSkills: (jobData.matchedSkills?.length || 0) + (jobData.missingSkills?.length || 0)
        });
      } else {
        console.error('Invalid response structure:', data);
        toast.error('Job not found');
        navigate('/jobs');
      }
      
    } catch (error) {
      console.error('Failed to load job details:', error);
      console.error('Error response:', error.response);
      toast.error(error.response?.data?.message || 'Failed to load job details');
      navigate('/jobs');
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
      const { data } = await api.post(`/jobs/${id}/roadmap`, {
        missingSkills: job.missingSkills
      });
      
      if (data.success && data.data?.roadmap) {
        setRoadmap(data.data.roadmap);
        toast.success('Learning roadmap generated!');
      } else {
        toast.error('Failed to generate roadmap');
      }
      
    } catch (error) {
      console.error('Failed to generate roadmap:', error);
      toast.error(error.response?.data?.message || 'Failed to generate roadmap');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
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
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Jobs
      </button>

      {/* Match Score Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-teal-500 to-sky-500 rounded-xl p-6 mb-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-1">Match Score</h3>
            <p className="text-white/80 text-sm">Based on your skills and experience</p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold">{job.matchPercentage}%</div>
            <p className="text-white/80 text-sm mt-1">
              {job.matchedCount} of {job.totalUserSkills} skills matched
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="game-card p-8 rounded-xl mb-6"
      >
        <h1 className="text-4xl font-bold mb-3">{job.title}</h1>
        <p className="text-2xl text-gray-600 mb-4">{job.company}</p>

        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>{job.type || 'Full-time'}</span>
          </div>
          {job.source && (
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="capitalize">{job.source}</span>
            </div>
          )}
          {job.updated && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Posted {new Date(job.updated).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">Job Details</h2>
          <div className="grid gap-3 sm:grid-cols-2 text-sm text-gray-700">
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Job ID</span>
              <span className="text-slate-900">{job.id || 'Not provided'}</span>
            </div>
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Source</span>
              <span className="capitalize text-slate-900">{job.source || 'Not provided'}</span>
            </div>
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Type</span>
              <span className="text-slate-900">{job.type || 'Not provided'}</span>
            </div>
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Location</span>
              <span className="text-slate-900">{job.location || 'Not provided'}</span>
            </div>
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Updated</span>
              <span className="text-slate-900">
                {job.updated ? new Date(job.updated).toLocaleString() : 'Not provided'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Salary</span>
              <span className="text-teal-700 font-semibold">{job.salary || 'Not provided'}</span>
            </div>
            <div className="sm:col-span-2 flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="font-medium text-slate-600">Link</span>
              {job.applyUrl || job.link || job.redirect_url ? (
                <a
                  href={job.applyUrl || job.link || job.redirect_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 font-medium hover:underline break-all text-right"
                >
                  {job.applyUrl || job.link || job.redirect_url}
                </a>
              ) : (
                <span className="text-slate-900">Not provided</span>
              )}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">Description</h2>
          <div className="text-gray-700 whitespace-pre-line leading-relaxed">
            {job.snippet || job.fullDescription || (
              <div className="text-gray-500 italic">
                No detailed description available. Click "Apply Now" below to view the full job posting on the employer's website.
              </div>
            )}
          </div>
        </div>

        {job.matchedSkills && job.matchedSkills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3">Your Matched Skills ({job.matchedSkills.length})</h2>
            <div className="flex flex-wrap gap-2">
              {job.matchedSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 bg-emerald-100 border border-emerald-300 rounded-lg text-emerald-700 font-medium"
                >
                  ✓ {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <a
            href={job.applyUrl || job.link || job.redirect_url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/50 transition-all flex items-center gap-2"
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
          transition={{ delay: 0.2 }}
          className="game-card p-6 rounded-xl mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-bold">Skills to Improve ({job.missingSkills.length})</h2>
          </div>
          <p className="text-gray-600 mb-4">
            Learn these {job.missingSkills.length} skill(s) to increase your match score!
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {job.missingSkills.map((skill, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-amber-100 border border-amber-300 rounded-lg text-amber-700 font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
          {job.suggestedSkills && job.suggestedSkills.length > 0 && (
            <button
              onClick={generateRoadmap}
              disabled={generatingRoadmap}
              className="px-6 py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/50 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Target className="w-5 h-5" />
              {generatingRoadmap ? 'Generating...' : 'Generate Learning Roadmap'}
            </button>
          )}
        </motion.div>
      )}

      {roadmap.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="game-card p-6 rounded-xl"
        >
          <h2 className="text-xl font-bold mb-4">Your Learning Roadmap</h2>
          <p className="text-gray-600 mb-6">
            Follow this path to acquire the skills needed for this job
          </p>
          <div className="space-y-4">
            {roadmap.map((item, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-slate-900">{item.skill}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    item.difficulty === 'beginner' ? 'bg-emerald-100 text-emerald-700' :
                    item.difficulty === 'intermediate' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {item.difficulty}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>⏱️ {item.duration} min</span>
                  <span>⚡ {item.xpReward} XP</span>
                  <span>🎯 {item.missionsCount} missions</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Link
              to="/skills"
              className="inline-block px-6 py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/50 transition-all"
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
