import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, Clock, TrendingUp, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../lib/api';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs/recommendations');
      setJobs(data.jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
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
        <p className="text-gray-400">Find opportunities that match your skills</p>
      </motion.div>

      <div className="space-y-6">
        {jobs.map((job, index) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={`/jobs/${job.id}`}>
              <div className="game-card p-6 rounded-xl hover:scale-[1.01] transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold mb-2">{job.title}</h3>
                    <p className="text-xl text-gray-300 mb-3">{job.company}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-4">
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
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(job.postedDate).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <p className="text-gray-400 mb-4">{job.description}</p>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-game-purple to-game-pink flex items-center justify-center">
                          <span className="text-2xl font-bold">{job.matchPercentage}%</span>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Match Score</p>
                          <p className="text-xs text-gray-500">Based on your skills</p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm text-gray-400 mb-2">Required Skills:</p>
                      <div className="flex flex-wrap gap-2">
                        {job.requiredSkills.map((skill, idx) => {
                          const isMatching = job.matchingSkills.includes(skill);
                          return (
                            <span
                              key={idx}
                              className={`px-3 py-1 rounded-full text-sm ${
                                isMatching
                                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
                              }`}
                            >
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {job.missingSkills.length > 0 && (
                      <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <p className="text-sm text-yellow-400">
                          Missing {job.missingSkills.length} skill(s): {job.missingSkills.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="px-6 py-2 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all"
                  >
                    View Details
                  </Link>
                  <a
                    href={job.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-2 bg-white/5 border border-white/10 rounded-lg font-semibold hover:bg-white/10 transition-all flex items-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Apply Now
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </Link>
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
