import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Heart, Shield, Sword, Crown, Award, Star, Target, Flame, Medal, Gem } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

// Badge definitions - Duolingo style
const allBadges = [
  { id: 'first_mission', name: 'First Steps', icon: '🎯', description: 'Complete your first mission', color: 'from-green-500 to-emerald-600', requirement: { type: 'missions', count: 1 } },
  { id: 'mission_master', name: 'Mission Master', icon: '⚔️', description: 'Complete 10 missions', color: 'from-blue-500 to-cyan-600', requirement: { type: 'missions', count: 10 } },
  { id: 'skill_starter', name: 'Skill Starter', icon: '📚', description: 'Start your first skill', color: 'from-purple-500 to-pink-600', requirement: { type: 'skills', count: 1 } },
  { id: 'skill_master', name: 'Skill Master', icon: '🏆', description: 'Complete a skill', color: 'from-yellow-500 to-orange-600', requirement: { type: 'completed_skills', count: 1 } },
  { id: 'xp_hunter', name: 'XP Hunter', icon: '⭐', description: 'Earn 500 XP', color: 'from-amber-500 to-yellow-600', requirement: { type: 'xp', count: 500 } },
  { id: 'xp_legend', name: 'XP Legend', icon: '💫', description: 'Earn 2000 XP', color: 'from-orange-500 to-red-600', requirement: { type: 'xp', count: 2000 } },
  { id: 'streak_starter', name: 'On Fire', icon: '🔥', description: '3 day streak', color: 'from-red-500 to-orange-600', requirement: { type: 'streak', count: 3 } },
  { id: 'streak_master', name: 'Unstoppable', icon: '💪', description: '7 day streak', color: 'from-pink-500 to-rose-600', requirement: { type: 'streak', count: 7 } },
  { id: 'level_5', name: 'Rising Hero', icon: '🌟', description: 'Reach level 5', color: 'from-indigo-500 to-purple-600', requirement: { type: 'level', count: 5 } },
  { id: 'level_10', name: 'Champion', icon: '👑', description: 'Reach level 10', color: 'from-yellow-400 to-amber-600', requirement: { type: 'level', count: 10 } },
  { id: 'monster_slayer', name: 'Monster Slayer', icon: '🐉', description: 'Defeat 5 monsters', color: 'from-emerald-500 to-teal-600', requirement: { type: 'monsters', count: 5 } },
  { id: 'perfectionist', name: 'Perfectionist', icon: '💎', description: 'Get 100% on a mission', color: 'from-cyan-400 to-blue-600', requirement: { type: 'perfect', count: 1 } },
];

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Check if a badge is earned based on profile stats
  const isBadgeEarned = (badge) => {
    if (!profile) return false;
    
    const { type, count } = badge.requirement;
    switch (type) {
      case 'missions':
        return (profile.completedMissions || 0) >= count;
      case 'skills':
        return (profile.activeSkills?.length || 0) >= count;
      case 'completed_skills':
        return (profile.completedSkills?.length || 0) >= count;
      case 'xp':
        return (profile.totalXP || 0) >= count;
      case 'streak':
        return (profile.streak || 0) >= count;
      case 'level':
        return (profile.level || 1) >= count;
      case 'monsters':
        return (profile.monstersDefeated || 0) >= count;
      case 'perfect':
        return (profile.perfectMissions || 0) >= count;
      default:
        return false;
    }
  };

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/user/profile');
      setProfile(data.user);
    } catch (error) {
      toast.error('Failed to load profile');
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
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
          Profile
        </h1>
        <p className="text-gray-400">View your stats and achievements</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 h-full"
        >
          <div className="game-card p-6 rounded-xl h-full flex flex-col">
            {/* Title Header with RPG Icons */}
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-game-cyan" />
              <h3 className="text-xl font-bold">Hero Profile</h3>
              <Sword className="w-5 h-5 text-game-pink" />
            </div>

            {/* Avatar Section */}
            <div className="text-center mb-6">
              <div className="relative inline-block">
                <div className="w-28 h-28 bg-gradient-to-br from-game-cyan to-game-purple rounded-full flex items-center justify-center text-4xl font-bold mx-auto">
                  {profile?.username?.charAt(0).toUpperCase()}
                </div>
                {/* Crown for high level */}
                {profile?.level >= 5 && (
                  <Crown className="w-6 h-6 text-game-gold absolute -top-2 left-1/2 -translate-x-1/2" />
                )}
              </div>
              <h2 className="text-xl font-bold mt-3 mb-1">{profile?.username}</h2>
              <p className="text-gray-400 text-sm">{profile?.email}</p>
            </div>
            
            {/* Stats */}
            <div className="space-y-3 flex-grow flex flex-col justify-end">
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⚔️</span>
                    <span className="text-gray-400">Level</span>
                  </div>
                  <span className="font-bold text-game-purple">{profile?.level}</span>
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⭐</span>
                    <span className="text-gray-400">Total XP</span>
                  </div>
                  <span className="font-bold text-game-gold">{profile?.totalXP}</span>
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🔥</span>
                    <span className="text-gray-400">Streak</span>
                  </div>
                  <span className="font-bold text-orange-500">{profile?.streak} days</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 h-full"
        >
          <div className="game-card p-6 rounded-xl h-full">
            {/* Title Header with RPG Icons */}
            <div className="flex items-center gap-2 mb-6">
              <Trophy className="w-5 h-5 text-game-gold" />
              <h3 className="text-xl font-bold">Statistics</h3>
              <Zap className="w-5 h-5 text-game-purple" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Trophy className="w-5 h-5 text-game-gold" />
                  <span className="text-gray-400">Achievements</span>
                </div>
                <p className="text-2xl font-bold">{profile?.achievements?.length || 0}</p>
              </div>
              <div className="p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="w-5 h-5 text-game-purple" />
                  <span className="text-gray-400">Active Skills</span>
                </div>
                <p className="text-2xl font-bold">{profile?.activeSkills?.length || 0}</p>
              </div>
              <div className="p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Trophy className="w-5 h-5 text-green-400" />
                  <span className="text-gray-400">Completed Skills</span>
                </div>
                <p className="text-2xl font-bold">{profile?.completedSkills?.length || 0}</p>
              </div>
              <div className="p-4 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Heart className="w-5 h-5 text-red-400" />
                  <span className="text-gray-400">Health</span>
                </div>
                <p className="text-2xl font-bold">{profile?.darah}/{profile?.maxDarah}</p>
              </div>
            </div>

            {/* Badges Section - Duolingo Style */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <Medal className="w-5 h-5 text-game-gold" />
                <h4 className="text-lg font-bold">Badges</h4>
                <span className="text-sm text-gray-400">
                  ({allBadges.filter(b => isBadgeEarned(b)).length}/{allBadges.length})
                </span>
              </div>
              
              <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                {allBadges.map((badge) => {
                  const earned = isBadgeEarned(badge);
                  return (
                    <motion.div
                      key={badge.id}
                      whileHover={{ scale: 1.1 }}
                      className="relative group"
                    >
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all ${
                          earned
                            ? `bg-gradient-to-br ${badge.color} shadow-lg`
                            : 'bg-white/5 grayscale opacity-40'
                        }`}
                      >
                        {badge.icon}
                      </div>
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-game-dark border border-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap">
                        <p className="text-sm font-semibold text-white">{badge.name}</p>
                        <p className="text-xs text-gray-400">{badge.description}</p>
                        {!earned && (
                          <p className="text-xs text-game-pink mt-1">🔒 Locked</p>
                        )}
                      </div>

                      {/* Earned indicator */}
                      {earned && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                        >
                          <span className="text-xs">✓</span>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
