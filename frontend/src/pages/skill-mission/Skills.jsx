import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Clock, Zap, Lock, CheckCircle, Play, Sword, Shield, Scroll, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { skillService } from '../../services';
import { cacheManager } from '../../lib/cache';
import { preloadManager } from '../../lib/preload';
import toast from 'react-hot-toast';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    // Debounce search to avoid fetching on every keystroke
    const timeoutId = setTimeout(() => {
      fetchSkills();
    }, 300); // Wait 300ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [search]);

  const fetchSkills = async () => {
    try {
      // Try to get cached data first for instant loading
      const cached = cacheManager.get('skills');
      if (cached && !search) {
        setSkills(cached);
        setLoading(false);
        
        // Fetch fresh data in background
        const data = await skillService.getAllSkills({ search });
        setSkills(data.skills);
        cacheManager.set('skills', data.skills);
      } else {
        // No cache or search query - fetch normally
        const data = await skillService.getAllSkills({ search });
        setSkills(data.skills);
        if (!search) {
          cacheManager.set('skills', data.skills);
        }
        setLoading(false);
      }
    } catch (error) {
      toast.error('Failed to load skills');
      setLoading(false);
    }
  };

  const filteredSkills = skills.filter(skill => {
    if (category === 'recommended') return !skill.isCompleted && !skill.isActive;
    if (category === 'active') return skill.isActive && !skill.isCompleted;
    if (category === 'completed') return skill.isCompleted;
    return true;
  });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner':
        return 'text-green-400 bg-green-400/20';
      case 'intermediate':
        return 'text-yellow-400 bg-yellow-400/20';
      case 'advanced':
        return 'text-red-400 bg-red-400/20';
      default:
        return 'text-gray-400 bg-gray-400/20';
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
        <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
          Skill Library
        </h1>
        <p className="text-sm md:text-base text-gray-600">Choose your path and master new skills</p>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-purple-200 rounded-lg focus:outline-none focus:border-purple-500 transition-colors text-gray-800 placeholder-gray-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          {[
            { id: 'all', label: 'All Missions', icon: Scroll },
            { id: 'recommended', label: 'Recommended', icon: Star },
            { id: 'active', label: 'Active', icon: Sword },
            { id: 'completed', label: 'Completed', icon: CheckCircle },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                category === cat.id
                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-300'
                  : 'bg-white/70 text-gray-600 hover:bg-white hover:text-gray-900 border border-purple-200'
              }`}
            >
              <cat.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSkills.map((skill, index) => (
          <motion.div
            key={skill._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="h-full"
          >
            <Link 
              to={`/dashboard/skills/${skill._id}`} 
              className="block h-full"
              onMouseEnter={() => preloadManager.preloadMissions(skill._id)}
            >
              <div className="game-card p-6 rounded-xl h-full min-h-[280px] flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 shadow-lg shadow-black/20"
                      style={{ backgroundColor: `${skill.color}20`, border: `1px solid ${skill.color}40` }}
                    >
                      {skill.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{skill.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded flex items-center gap-1 ${getDifficultyColor(skill.difficulty)}`}>
                          <Shield className="w-3 h-3" />
                          {skill.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>
                  {skill.isCompleted && (
                    <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                  )}
                  {skill.isActive && !skill.isCompleted && (
                    <Play className="w-6 h-6 text-game-cyan flex-shrink-0" />
                  )}
                </div>

                <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">
                  {skill.description}
                </p>

                {/* Progress section - fixed height */}
                <div className="h-12 mb-2">
                  {skill.progress > 0 ? (
                    <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>{Math.round(skill.progress)}%</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-game-purple to-game-pink h-2 rounded-full transition-all"
                          style={{ width: `${skill.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Stats section - always at bottom */}
                <div className="mt-auto">
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{skill.duration} min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="w-4 h-4 text-game-gold" />
                      <span>{skill.xpReward} XP</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>{skill.totalMissions} missions</span>
                    </div>
                  </div>

                  {/* Prerequisites section - fixed height */}
                  <div className="h-10 mt-2">
                    {skill.prerequisites?.length > 0 && (
                      <div className="pt-2 border-t border-white/10">
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <Lock className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">Requires: {skill.prerequisites.map(p => p.title).join(', ')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {skills.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No skills found</p>
        </div>
      )}
    </div>
  );
};

export default Skills;
