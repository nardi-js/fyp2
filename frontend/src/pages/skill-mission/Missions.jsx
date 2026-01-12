import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, CheckCircle, Play, Zap, Skull } from 'lucide-react';
import { missionService } from '../../services';
import { cacheManager } from '../../lib/cache';
import toast from 'react-hot-toast';

const Missions = () => {
  const { skillId } = useParams();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMissions();
  }, [skillId]);

  const fetchMissions = async () => {
    try {
      const cacheKey = `missions_${skillId}`;
      
      // Try cached data first
      const cached = cacheManager.get(cacheKey);
      if (cached) {
        setMissions(cached);
        setLoading(false);
        
        // Update in background
        const data = await missionService.getMissionsBySkillId(skillId);
        setMissions(data.missions);
        cacheManager.set(cacheKey, data.missions);
      } else {
        const data = await missionService.getMissionsBySkillId(skillId);
        setMissions(data.missions);
        cacheManager.set(cacheKey, data.missions);
        setLoading(false);
      }
    } catch (error) {
      toast.error('Failed to load missions');
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'border-green-500/50 bg-green-500/10';
      case 'available':
        return 'border-game-cyan/50 bg-game-cyan/10';
      case 'in_progress':
        return 'border-game-purple/50 bg-game-purple/10';
      case 'failed':
        return 'border-red-500/50 bg-red-500/10';
      default:
        return 'border-gray-500/50 bg-gray-500/10';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-400" />;
      case 'available':
      case 'in_progress':
        return <Play className="w-6 h-6 text-game-cyan" />;
      case 'locked':
        return <Lock className="w-6 h-6 text-gray-400" />;
      default:
        return <Play className="w-6 h-6 text-gray-400" />;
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
    <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
      <Link
        to={`/dashboard/skills/${skillId}`}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Skill
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
          Mission Map
        </h1>
        <p className="text-sm md:text-base text-gray-600">Complete missions to defeat monsters and earn XP</p>
      </motion.div>

      <div className="space-y-4">
        {missions.map((mission, index) => {
          const isLocked = mission.status === 'locked';
          const isCompleted = mission.status === 'completed';
          
          return (
            <motion.div
              key={mission._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to={isLocked ? '#' : `/dashboard/mission/${mission._id}`}
                className={`block ${isLocked ? 'cursor-not-allowed' : ''}`}
              >
                <div className={`game-card p-4 md:p-6 rounded-xl border-2 ${getStatusColor(mission.status)} ${isLocked ? 'opacity-50' : 'hover:scale-[1.02]'} transition-all`}>
                  <div className="flex items-start gap-3 md:gap-4">
                    <div className="flex-shrink-0">
                      {getStatusIcon(mission.status)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row items-start justify-between mb-2 gap-2">
                        <div>
                          <h3 className="text-lg md:text-xl font-bold mb-1">{mission.title}</h3>
                          <p className="text-gray-400 text-sm">{mission.description}</p>
                        </div>
                        {mission.monster && (
                          <div className="flex items-center gap-2 px-3 py-1 bg-red-500/20 rounded-lg border border-red-500/30 flex-shrink-0">
                            <Skull className="w-4 h-4 text-red-400" />
                            <span className="text-xs md:text-sm text-red-400">{mission.monster.name}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm">
                        <span className={`px-3 py-1 rounded-full ${
                          mission.type === 'mcq' ? 'bg-blue-500/20 text-blue-400' :
                          mission.type === 'writing' ? 'bg-purple-500/20 text-purple-400' :
                          mission.type === 'matching' ? 'bg-green-500/20 text-green-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {mission.type.toUpperCase()}
                        </span>
                        
                        <div className="flex items-center gap-1 text-game-gold">
                          <Zap className="w-4 h-4" />
                          <span>+{mission.xpReward} XP</span>
                        </div>

                        {mission.attempts > 0 && (
                          <span className="text-gray-400">
                            Attempts: {mission.attempts}
                          </span>
                        )}

                        {isCompleted && mission.score && (
                          <span className="text-green-400">
                            Score: {mission.score}%
                          </span>
                        )}
                      </div>

                      {mission.monsterDefeated && (
                        <div className="mt-3 flex items-center gap-2 text-green-400 text-sm">
                          <CheckCircle className="w-4 h-4" />
                          <span>Monster Defeated!</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {missions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No missions available</p>
        </div>
      )}
    </div>
  );
};

export default Missions;
