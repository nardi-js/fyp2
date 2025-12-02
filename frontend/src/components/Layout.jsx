import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Home, Sword, Briefcase, User, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';
import api from '../lib/api';
import MusicPlayer from './MusicPlayer';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const [userStats, setUserStats] = useState(null);

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/skills', icon: Sword, label: 'Skills' },
    { path: '/jobs', icon: Briefcase, label: 'Jobs' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  // Fetch latest user stats to keep sidebar in sync
  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const { data } = await api.get('/user/dashboard');
        setUserStats(data);
        // Update the auth store with latest data
        updateUser({
          level: data.level,
          xp: data.xp,
          totalXP: data.totalXP
        });
      } catch (error) {
        console.error('Error fetching user stats:', error);
      }
    };

    fetchUserStats();
    
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchUserStats, 30000);
    return () => clearInterval(interval);
  }, [location.pathname]); // Refresh when navigating

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Use synced stats from API, fallback to user store
  const displayLevel = userStats?.level || user?.level || 1;
  const displayXP = userStats?.totalXP || user?.totalXP || 0;

  return (
    <div className="flex h-screen bg-game-darker overflow-hidden">
      <motion.aside 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-20 lg:w-64 bg-gradient-to-b from-game-dark to-game-darker border-r border-game-purple/30 flex flex-col"
      >
        {/* User Profile Section - No more Skill Quest logo */}
        {user && (
          <div className="p-4 lg:p-6 border-b border-game-purple/30">
            <div className="flex lg:flex-row flex-col items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-game-cyan to-game-purple rounded-full flex items-center justify-center text-xl font-bold">
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:block flex-1">
                <p className="font-semibold text-white">{user.username}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-game-gold">Level {displayLevel}</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-game-cyan">{displayXP} XP</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-game-purple to-game-pink text-white shadow-lg shadow-game-purple/50'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="hidden lg:block font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-game-purple/30">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden lg:block font-medium">Logout</span>
          </button>
        </div>
      </motion.aside>

      <main className="flex-1 overflow-y-auto bg-game-darker">
        <div className="min-h-full">
          <Outlet />
        </div>
      </main>

      {/* Music Player */}
      <MusicPlayer />
    </div>
  );
};

export default Layout;
