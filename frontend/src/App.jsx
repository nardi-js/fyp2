import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { MusicProvider } from './context/MusicContext';
import { preloadManager } from './lib/preload';
import GlobalMusicPlayer from './components/GlobalMusicPlayer';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Skills from './pages/Skills';
import SkillDetail from './pages/SkillDetail';
import Missions from './pages/Missions';
import MissionPlay from './pages/MissionPlay';
import Profile from './pages/Profile';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Settings from './pages/Settings';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminSkills from './pages/AdminSkills';
import AdminMissions from './pages/AdminMissions';
import AdminUsers from './pages/AdminUsers';

function PrivateRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/welcome" />;
}

function PublicRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
}

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Preload common data when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      // Preload in background for instant navigation
      preloadManager.preloadAll();
    }
  }, [isAuthenticated]);

  return (
    <MusicProvider>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid rgba(99, 102, 241, 0.3)',
            },
          }}
        />
        <GlobalMusicPlayer />
        <Routes>
        {/* Public Routes */}
        <Route path="/welcome" element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/skills" element={<AdminSkills />} />
        <Route path="/admin/missions" element={<AdminMissions />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        
        {/* User Routes */}
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="skills" element={<Skills />} />
          <Route path="skills/:id" element={<SkillDetail />} />
          <Route path="missions/:skillId" element={<Missions />} />
          <Route path="profile" element={<Profile />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        
        {/* Mission Play - Full screen without sidebar */}
        <Route path="/dashboard/mission/:id" element={
          <PrivateRoute>
            <MissionPlay />
          </PrivateRoute>
        } />
        
        {/* Redirect root to welcome or dashboard based on auth */}
        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<Navigate to="/welcome" />} />
        </Routes>
      </Router>
    </MusicProvider>
  );
}

function RootRedirect() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/welcome" />;
}

export default App;
