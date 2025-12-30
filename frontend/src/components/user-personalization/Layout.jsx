import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { Home, Sword, Briefcase, User, LogOut, Settings, ChevronUp, Menu, X } from 'lucide-react';
import { useAuthStore } from '../../store/user-personalization/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import { userService } from '../../services';
import { useSoundEffect } from '../../utils/sounds';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const { playSound } = useSoundEffect();
  const [userStats, setUserStats] = useState(null);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const menuRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
        const data = await userService.getUserStats();
        setUserStats(data);
        // Update the auth store with latest data
        updateUser({
          level: data.level,
          xp: data.xp,
          totalXP: data.totalXP
        });
      } catch (error) {
        // Silently fail - stats will show default values
      }
    };

    fetchUserStats();
    
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchUserStats, 30000);
    return () => clearInterval(interval);
  }, [location.pathname]); // Refresh when navigating

  // Close mobile menu on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowSettingsMenu(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target) && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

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
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-gradient-to-r from-game-dark to-game-darker border-b border-game-purple/30 z-40 flex items-center justify-between px-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-game-purple to-game-pink rounded-lg flex items-center justify-center shadow-lg shadow-game-purple/20">
            <span className="text-white font-bold text-lg">SQ</span>
          </div>
          <span className="font-bold text-white text-lg tracking-wide">Skill Quest</span>
        </div>
        <button
          onClick={() => {
            playSound('menu');
            setIsMobileMenuOpen(!isMobileMenuOpen);
          }}
          className="p-2 text-gray-300 hover:text-white bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar (Mobile & Desktop) */}
      <motion.aside 
        ref={mobileMenuRef}
        initial={false}
        animate={isMobile ? { 
          x: isMobileMenuOpen ? 0 : -300,
          opacity: isMobileMenuOpen ? 1 : 0
        } : { 
          x: 0,
          opacity: 1
        }}
        transition={{ duration: 0.3 }}
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-game-dark to-game-darker border-r border-game-purple/30 flex flex-col ${
          isMobileMenuOpen ? 'shadow-2xl' : ''
        }`}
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
                onClick={() => playSound('nav')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-game-purple to-game-pink text-white shadow-lg shadow-game-purple/50'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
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
                  onClick={() => {
                    playSound('pop');
                    handleSettingsClick();
                  }}
                  className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 transition-all w-full"
                >
                  <Settings className="w-5 h-5" />
                  <span className="font-medium">Settings</span>
                </button>
                <button
                  onClick={() => {
                    playSound('logout');
                    handleLogout();
                  }}
                  className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all w-full border-t border-white/10"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Settings Gear Button */}
          <button
            onClick={() => {
              playSound('toggle');
              setShowSettingsMenu(!showSettingsMenu);
            }}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all w-full ${
              showSettingsMenu 
                ? 'bg-game-purple/20 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5" />
              <span className="font-medium">Settings</span>
            </div>
            <ChevronUp className={`w-4 h-4 transition-transform ${showSettingsMenu ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </motion.aside>

      <main className="flex-1 overflow-y-auto bg-game-darker pt-16 lg:pt-0">
        <div className="min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
