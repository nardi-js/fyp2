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

      <div className="space-y-4">
        {jobs.map((job, index) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={`/dashboard/jobs/${job.id}`}>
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
                        
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            <span>{job.type}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            <span>{job.level}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(job.postedDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side - Skills & Actions */}
                  <div className="lg:w-80 flex flex-col gap-3">
                    {/* Required Skills */}
                    <div>
                      <p className="text-xs text-gray-400 mb-1.5">Required Skills:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {job.requiredSkills.slice(0, 5).map((skill, idx) => {
                          const isMatching = job.matchingSkills.includes(skill);
                          return (
                            <span
                              key={idx}
                              className={`px-2 py-0.5 rounded-full text-xs ${
                                isMatching
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-red-500/20 text-red-400'
                              }`}
                            >
                              {skill}
                            </span>
                          );
                        })}
                        {job.requiredSkills.length > 5 && (
                          <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-gray-400">
                            +{job.requiredSkills.length - 5}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Missing Skills Warning */}
                    {job.missingSkills.length > 0 && (
                      <p className="text-xs text-yellow-400">
                        ⚠️ Missing: {job.missingSkills.slice(0, 3).join(', ')}
                        {job.missingSkills.length > 3 && ` +${job.missingSkills.length - 3} more`}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Link
                        to={`/dashboard/jobs/${job.id}`}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-game-purple to-game-pink rounded-lg text-sm font-semibold text-center hover:shadow-lg hover:shadow-game-purple/50 transition-all"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View Details
                      </Link>
                      <a
                        href={job.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-semibold hover:bg-white/10 transition-all flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Apply
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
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
