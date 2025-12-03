import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { MusicProvider } from './context/MusicContext';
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

function PrivateRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/welcome" />;
}

function PublicRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
}

function App() {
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
        <Route path="/welcome" element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
        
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
