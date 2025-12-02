import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Trophy, Zap, Flame, Heart, Edit2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    bio: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/user/profile');
      setProfile(data.user);
      setFormData({
        username: data.user.username,
        bio: data.user.bio || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const { data } = await api.put('/user/profile', formData);
      updateUser(data.user);
      setProfile({ ...profile, ...data.user });
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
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
        <p className="text-gray-400">Manage your account and view your stats</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="game-card p-6 rounded-xl text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-game-cyan to-game-purple rounded-full flex items-center justify-center text-5xl font-bold mx-auto mb-4">
              {profile?.username?.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-2xl font-bold mb-1">{profile?.username}</h2>
            <p className="text-gray-400 text-sm mb-4">{profile?.email}</p>
            
            <div className="space-y-3">
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Level</span>
                  <span className="font-bold text-game-purple">{profile?.level}</span>
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Total XP</span>
                  <span className="font-bold text-game-gold">{profile?.totalXP}</span>
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Streak</span>
                  <span className="font-bold text-orange-500">{profile?.streak} days</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          <div className="game-card p-6 rounded-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Personal Information</h3>
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-game-purple/20 hover:bg-game-purple/30 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
              ) : (
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-game-purple to-game-pink rounded-lg hover:shadow-lg transition-all"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!editing}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-game-purple transition-colors text-white disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={profile?.email}
                  disabled
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  disabled={!editing}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-game-purple transition-colors text-white disabled:opacity-50 resize-none"
                  rows="4"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>
          </div>

          <div className="game-card p-6 rounded-xl">
            <h3 className="text-xl font-bold mb-6">Statistics</h3>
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
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
