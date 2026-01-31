import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { useAuthStore } from "./store/user-personalization/authStore";
import { MusicProvider, useMusic } from "./context/user-personalization/MusicContext";
import { preloadManager } from "./lib/preload";
import GlobalMusicPlayer from "./components/user-personalization/GlobalMusicPlayer";
import HelpAssistant from "./components/user-personalization/HelpAssistant";
import Layout from "./components/user-personalization/Layout";
import Landing from "./pages/user-personalization/Landing";
import Login from "./pages/user-personalization/Login";
import Signup from "./pages/user-personalization/Signup";
import Onboarding from "./pages/user-personalization/Onboarding";
import Dashboard from "./pages/user-personalization/Dashboard";
import LeaderboardPage from "./pages/user-personalization/LeaderboardPage";
import Skills from "./pages/skill-mission/Skills";
import SkillDetail from "./pages/skill-mission/SkillDetail";
import Missions from "./pages/skill-mission/Missions";
import MissionPlay from "./pages/skill-mission/MissionPlay";
import Profile from "./pages/user-personalization/Profile";
import Jobs from "./pages/job-recommendation/Jobs";
import Settings from "./pages/user-personalization/Settings";
import AdminLogin from "./pages/user-personalization/AdminLogin";
import AdminDashboard from "./pages/user-personalization/AdminDashboard";
import AdminSkills from "./pages/user-personalization/AdminSkills";
import AdminMissions from "./pages/user-personalization/AdminMissions";
import AdminUsers from "./pages/user-personalization/AdminUsers";

function PrivateRoute({ children }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/welcome" />;
  }

  // Check if user needs to complete onboarding
  if (user && !user.hasCompletedOnboarding) {
    return <Navigate to="/onboarding" />;
  }

  return children;
}

function PublicRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/" /> : children;
}

function OnboardingRoute({ children }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/welcome" />;
  }

  // If onboarding is already completed, redirect to dashboard
  if (user && user.hasCompletedOnboarding) {
    return <Navigate to="/" />;
  }

  return children;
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
              background: "#1e293b",
              color: "#fff",
              border: "1px solid rgba(99, 102, 241, 0.3)",
            },
          }}
        />
        <MusicRouteGuard />
        <MusicPlayerGate />
        <HelpAssistantGate />
        <Routes>
          {/* Public Routes */}
          <Route
            path="/welcome"
            element={
              <PublicRoute>
                <Landing />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />

          {/* Onboarding Route */}
          <Route
            path="/onboarding"
            element={
              <OnboardingRoute>
                <Onboarding />
              </OnboardingRoute>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/skills" element={<AdminSkills />} />
          <Route path="/admin/missions" element={<AdminMissions />} />
          <Route path="/admin/users" element={<AdminUsers />} />

          {/* User Routes */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="skills" element={<Skills />} />
            <Route path="skills/:id" element={<SkillDetail />} />
            <Route path="missions/:skillId" element={<Missions />} />
            <Route path="leaderboard" element={<LeaderboardPage />} />
            <Route path="profile" element={<Profile />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Mission Play - Full screen without sidebar */}
          <Route
            path="/mission/:id"
            element={
              <PrivateRoute>
                <MissionPlay />
              </PrivateRoute>
            }
          />

          {/* Legacy dashboard routes */}
          <Route path="/dashboard/*" element={<LegacyDashboardRedirect />} />
          <Route path="*" element={<Navigate to="/welcome" />} />
        </Routes>
      </Router>
    </MusicProvider>
  );
}

function MusicRouteGuard() {
  const location = useLocation();
  const { setSuppressed } = useMusic();

  useEffect(() => {
    const isAdminRoute = location.pathname.startsWith("/admin");
    setSuppressed(isAdminRoute);
  }, [location.pathname, setSuppressed]);

  return null;
}

function MusicPlayerGate() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  return isAdminRoute ? null : <GlobalMusicPlayer />;
}

function HelpAssistantGate() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdminRoute = location.pathname.startsWith("/admin");
  if (!isAuthenticated || isAdminRoute) {
    return null;
  }
  return <HelpAssistant />;
}

function LegacyDashboardRedirect() {
  const location = useLocation();
  const nextPath = location.pathname.replace(/^\/dashboard/, "") || "/";
  return (
    <Navigate
      to={`${nextPath}${location.search}${location.hash}`}
      replace
    />
  );
}

export default App;
