import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Heart, TrendingUp, Target, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../../store/user-personalization/authStore';
import { dashboardService } from '../../services';
import { cacheManager } from '../../lib/cache';
import { Link } from 'react-router-dom';
import { InlineMascot } from '../../components/user-personalization/Mascot';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const user = useAuthStore((state) => state.user);
  const cachedDashboardRef = useRef(cacheManager.get('dashboard'));
  const [dashboard, setDashboard] = useState(cachedDashboardRef.current);
  const [loading, setLoading] = useState(!cachedDashboardRef.current);
  const [skillsPage, setSkillsPage] = useState(0);
  const [achievementsPage, setAchievementsPage] = useState(0);

  useEffect(() => {
    if (!cachedDashboardRef.current) {
      fetchDashboard({ showLoader: true });
    }
  }, []);

  const fetchDashboard = async ({ showLoader = true } = {}) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const data = await dashboardService.getDashboard();
      setDashboard(data);
      cacheManager.set('dashboard', data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Pagination for active skills
  const ITEMS_PER_PAGE = 3;
  const activeSkills = dashboard?.activeSkills || [];
  const totalSkillsPages = Math.max(1, Math.ceil(activeSkills.length / ITEMS_PER_PAGE));
  const paginatedSkills = activeSkills.slice(
    skillsPage * ITEMS_PER_PAGE,
    (skillsPage + 1) * ITEMS_PER_PAGE
  );

  // Pagination for achievements
  const achievements = dashboard?.recentAchievements || [];
  const totalAchievementsPages = Math.max(1, Math.ceil(achievements.length / ITEMS_PER_PAGE));
  const paginatedAchievements = achievements.slice(
    achievementsPage * ITEMS_PER_PAGE,
    (achievementsPage + 1) * ITEMS_PER_PAGE
  );

  const handleSkillsNext = () => {
    if (skillsPage < totalSkillsPages - 1) {
      setSkillsPage(skillsPage + 1);
    }
  };

  const handleSkillsPrev = () => {
    if (skillsPage > 0) {
      setSkillsPage(skillsPage - 1);
    }
  };

  const handleAchievementsNext = () => {
    if (achievementsPage < totalAchievementsPages - 1) {
      setAchievementsPage(achievementsPage + 1);
    }
  };

  const handleAchievementsPrev = () => {
    if (achievementsPage > 0) {
      setAchievementsPage(achievementsPage - 1);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Motivational Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg px-4 py-3 shadow-lg">
          <p className="text-white text-center font-medium">
            💡 <span className="font-semibold">"Success is the sum of small efforts repeated day in and day out."</span> - Keep pushing forward!
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-slate-900 via-teal-600 to-sky-600 bg-clip-text text-transparent">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-slate-600">Continue your learning journey</p>
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex flex-col items-center gap-2">
              <InlineMascot type="fox" size="sm" />
              <div className="flex items-center gap-1 text-rose-600 font-semibold">
                <span>Let's go!</span>
                <span className="text-xl">🚀</span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <InlineMascot type="dragon" size="sm" />
              <div className="flex items-center gap-1 text-amber-600 font-semibold">
                <span>Fight!</span>
                <span className="text-xl">⚔️</span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <InlineMascot type="wizard" size="sm" />
              <div className="flex items-center gap-1 text-blue-600 font-semibold">
                <span>Learn!</span>
                <span className="text-xl">📚</span>
              </div>
            </div>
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
            <div className="w-12 h-12 bg-teal-500/15 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-teal-600" />
            </div>
            <span className="text-2xl font-bold text-teal-600">Lv.{dashboard?.level || 0}</span>
          </div>
          <h3 className="text-slate-600 text-sm mb-2">Current Level</h3>
          <div className="w-full bg-white/10 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-teal-500 to-sky-500 h-2 rounded-full transition-all"
              style={{ width: `${dashboard?.xpProgress || 0}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-500">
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
          <h3 className="text-slate-600 text-sm">Total XP Earned</h3>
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
          <h3 className="text-slate-600 text-sm">Day Streak</h3>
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
          <h3 className="text-slate-600 text-sm">Health Points</h3>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Target className="w-6 h-6 text-sky-500" />
              <h2 className="text-xl font-bold">Active Skills</h2>
            </div>
            {activeSkills.length > ITEMS_PER_PAGE && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSkillsPrev}
                  disabled={skillsPage === 0}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm text-slate-500">
                  {skillsPage + 1}/{totalSkillsPages}
                </span>
                <button
                  onClick={handleSkillsNext}
                  disabled={skillsPage >= totalSkillsPages - 1}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
          <div className="min-h-[240px]">
            {paginatedSkills.length > 0 ? (
              <motion.div
                key={skillsPage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
                {paginatedSkills.map((skill) => (
                  <Link key={skill._id} to={`/skills/${skill._id}`} className="block">
                    <div className="p-4 bg-white/70 rounded-lg border border-slate-200 transition-all hover:bg-white hover:-translate-y-0.5 hover:shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{skill.icon}</span>
                        <div className="flex-1">
                          <h3 className="font-semibold">{skill.title}</h3>
                          <p className="text-sm text-slate-500">{skill.category}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </motion.div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">No active skills yet</p>
                <Link
                  to="/skills"
                  className="inline-block px-6 py-2 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/60 transition-all"
                >
                  Browse Skills
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="game-card p-6 rounded-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-amber-500" />
              <h2 className="text-xl font-bold">Recent Achievements</h2>
            </div>
            {achievements.length > ITEMS_PER_PAGE && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAchievementsPrev}
                  disabled={achievementsPage === 0}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm text-slate-500">
                  {achievementsPage + 1}/{totalAchievementsPages}
                </span>
                <button
                  onClick={handleAchievementsNext}
                  disabled={achievementsPage >= totalAchievementsPages - 1}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
          <div className="min-h-[240px]">
            {paginatedAchievements.length > 0 ? (
              <div className="space-y-3">
                {paginatedAchievements.map((achievement) => (
                  <div
                    key={achievement._id}
                    className="p-4 bg-white/70 rounded-lg border border-amber-200"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{achievement.icon}</span>
                      <div className="flex-1">
                        <h3 className="font-semibold">{achievement.title}</h3>
                        <p className="text-sm text-slate-500">{achievement.description}</p>
                      </div>
                      <span className="text-amber-600 font-semibold">+{achievement.xpReward} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600">No achievements yet</p>
                <p className="text-sm text-slate-500 mt-2">Complete missions to earn achievements!</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
