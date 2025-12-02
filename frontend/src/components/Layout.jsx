import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { Home, Sword, Briefcase, User, LogOut, Settings, ChevronUp } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/api';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const [userStats, setUserStats] = useState(null);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const menuRef = useRef(null);

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/dashboard/skills', icon: Sword, label: 'Skills' },
    { path: '/dashboard/jobs', icon: Briefcase, label: 'Jobs' },
    { path: '/dashboard/profile', icon: User, label: 'Profile' },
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

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowSettingsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  const handleSettingsClick = () => {
    setShowSettingsMenu(false);
    navigate('/dashboard/settings');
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

        <div className="p-4 border-t border-game-purple/30 relative" ref={menuRef}>
          {/* Settings Dropdown Menu */}
          <AnimatePresence>
            {showSettingsMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-full left-4 right-4 mb-2 bg-game-dark border border-game-purple/30 rounded-lg overflow-hidden shadow-xl"
              >
                <button
                  onClick={handleSettingsClick}
                  className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 transition-all w-full"
                >
                  <Settings className="w-5 h-5" />
                  <span className="hidden lg:block font-medium">Settings</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all w-full border-t border-white/10"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden lg:block font-medium">Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Settings Gear Button */}
          <button
            onClick={() => setShowSettingsMenu(!showSettingsMenu)}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all w-full ${
              showSettingsMenu 
                ? 'bg-game-purple/20 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5" />
              <span className="hidden lg:block font-medium">Settings</span>
            </div>
            <ChevronUp className={`w-4 h-4 hidden lg:block transition-transform ${showSettingsMenu ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </motion.aside>

      <main className="flex-1 overflow-y-auto bg-game-darker">
        <div className="min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
