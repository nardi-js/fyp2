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
        return 'text-emerald-700 bg-emerald-100';
      case 'intermediate':
        return 'text-amber-700 bg-amber-100';
      case 'advanced':
        return 'text-rose-700 bg-rose-100';
      default:
        return 'text-slate-600 bg-slate-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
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
        <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-slate-900 via-teal-600 to-sky-600 bg-clip-text text-transparent">
          Skill Library
        </h1>
        <p className="text-sm md:text-base text-slate-600">
          Choose your path and master new skills
        </p>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-colors text-slate-800 placeholder-slate-400"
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
                  ? 'bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-lg shadow-teal-200'
                  : 'bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200'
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
              <div className="game-card skill-card p-6 rounded-xl h-full min-h-[280px] flex flex-col relative overflow-hidden">
                <div className="skill-card__glow" aria-hidden="true" />
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 shadow-lg shadow-black/20 skill-card__icon"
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
                        {skill.category && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {skill.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {skill.isCompleted && (
                    <CheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                  )}
                  {skill.isActive && !skill.isCompleted && (
                    <Play className="w-6 h-6 text-sky-500 flex-shrink-0" />
                  )}
                </div>

                <p className="text-slate-600 text-sm mb-4 line-clamp-2 flex-grow">
                  {skill.description}
                </p>

                {/* Progress section - fixed height */}
                <div className="h-12 mb-2">
                  {skill.progress > 0 ? (
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Progress</span>
                        <span>{Math.round(skill.progress)}%</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-teal-500 to-sky-500 h-2 rounded-full transition-all"
                          style={{ width: `${skill.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Stats section - always at bottom */}
                <div className="mt-auto">
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{skill.duration} min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <span>{skill.xpReward} XP</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>{skill.totalMissions} missions</span>
                    </div>
                  </div>

                  {/* Prerequisites section - fixed height */}
                  <div className="h-10 mt-2">
                    {skill.prerequisites?.length > 0 && (
                      <div className="pt-2 border-t border-slate-200">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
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
          <p className="text-slate-600 text-lg">No skills found</p>
        </div>
      )}
    </div>
  );
};

export default Skills;
