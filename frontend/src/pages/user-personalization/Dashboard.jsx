import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Heart, TrendingUp, Target } from 'lucide-react';
import { useAuthStore } from '../../store/user-personalization/authStore';
import { dashboardService } from '../../services';
import { cacheManager } from '../../lib/cache';
import { Link } from 'react-router-dom';
import { InlineMascot } from '../../components/user-personalization/Mascot';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const user = useAuthStore((state) => state.user);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      // Try cached data first
      const cached = cacheManager.get('dashboard');
      if (cached) {
        setDashboard(cached);
        setLoading(false);
        
        // Update in background
        const data = await dashboardService.getDashboard();
        setDashboard(data);
        cacheManager.set('dashboard', data);
      } else {
        const data = await dashboardService.getDashboard();
        setDashboard(data);
        cacheManager.set('dashboard', data);
        setLoading(false);
      }
    } catch (error) {
      toast.error('Failed to load dashboard');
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-gray-400">Continue your learning journey</p>
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <InlineMascot type="fox" message="Let's go! 🚀" size="sm" />
            <InlineMascot type="dragon" message="Fight! ⚔️" size="sm" />
            <InlineMascot type="wizard" message="Learn! 📚" size="sm" />
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-game-purple/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-game-purple" />
            </div>
            <span className="text-2xl font-bold text-game-purple">Lv.{dashboard?.level || 0}</span>
          </div>
          <h3 className="text-gray-400 text-sm mb-2">Current Level</h3>
          <div className="w-full bg-white/10 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-game-purple to-game-pink h-2 rounded-full transition-all"
              style={{ width: `${dashboard?.xpProgress || 0}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-400">
            {dashboard?.xp || 0} / {dashboard?.xpForNextLevel || 0} XP
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-game-gold/20 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-game-gold" />
            </div>
            <span className="text-2xl font-bold text-game-gold">{dashboard?.totalXP || 0}</span>
          </div>
          <h3 className="text-gray-400 text-sm">Total XP Earned</h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <span className="text-2xl font-bold text-orange-500">{dashboard?.streak || 0}</span>
          </div>
          <h3 className="text-gray-400 text-sm">Day Streak</h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <Heart className="w-6 h-6 text-red-500" />
            </div>
            <span className="text-2xl font-bold text-red-500">
              {dashboard?.darah || 0}/{dashboard?.maxDarah || 0}
            </span>
          </div>
          <h3 className="text-gray-400 text-sm">Health Points</h3>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <Target className="w-6 h-6 text-game-cyan" />
            <h2 className="text-xl font-bold">Active Skills</h2>
          </div>
          {dashboard?.activeSkills?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.activeSkills.map((skill) => (
                <Link
                  key={skill._id}
                  to={`/dashboard/skills/${skill._id}`}
                  className="block p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/10"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{skill.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold">{skill.title}</h3>
                      <p className="text-sm text-gray-400">{skill.category}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4">No active skills yet</p>
              <Link
                to="/dashboard/skills"
                className="inline-block px-6 py-2 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all"
              >
                Browse Skills
              </Link>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <Trophy className="w-6 h-6 text-game-gold" />
            <h2 className="text-xl font-bold">Recent Achievements</h2>
          </div>
          {dashboard?.recentAchievements?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.recentAchievements.map((achievement) => (
                <div
                  key={achievement._id}
                  className="p-4 bg-white/5 rounded-lg border border-game-gold/30"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{achievement.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold">{achievement.title}</h3>
                      <p className="text-sm text-gray-400">{achievement.description}</p>
                    </div>
                    <span className="text-game-gold font-semibold">+{achievement.xpReward} XP</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">No achievements yet</p>
              <p className="text-sm text-gray-500 mt-2">Complete missions to earn achievements!</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
