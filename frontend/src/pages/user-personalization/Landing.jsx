import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Sword,
  Target,
  Briefcase,
  Trophy,
  Sparkles,
  Zap,
  Star,
  Shield,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import { useSoundEffect } from "../../utils/sounds";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { authService } from "../../services";
import { useAuthStore } from "../../store/user-personalization/authStore";

const Landing = () => {
  const { playSound } = useSoundEffect();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isMobile, setIsMobile] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [signupData, setSignupData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authService.login(loginData.email, loginData.password);
      setAuth(data.user, data.token);
      toast.success("Welcome back!");

      if (!data.user.hasCompletedOnboarding) {
        navigate("/onboarding");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Invalid email or password!";
      setError(errorMessage);
      setLoginData({ ...loginData, password: "" });
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authService.register(
        signupData.email,
        signupData.password,
      );
      setAuth(data.user, data.token);
      toast.success("Account created successfully!");
      navigate("/onboarding");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Signup failed";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { icon: Sword, label: "Interactive Missions", value: "100+" },
    { icon: Trophy, label: "Achievements", value: "50+" },
    { icon: Target, label: "Skills to Master", value: "30+" },
    { icon: Briefcase, label: "Job Opportunities", value: "500+" },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-sky-100 via-slate-100 to-amber-100 overflow-hidden relative flex items-center justify-center">
      {/* Logo - Top Left Corner with Border */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 border-4 border-blue-600 bg-white p-2 sm:p-3 rounded-lg shadow-lg"
      >
        <img
          src="/picture/LARVRA-logo.png"
          alt="LARVRA Logo"
          className="h-12 sm:h-16 lg:h-20 w-auto object-contain"
        />
      </motion.div>

      {/* Mission Feature - Top Left */}
      <motion.div
        className="absolute top-28 left-8 sm:left-12 flex flex-col items-center gap-2"
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/80 border border-cyan-200 rounded-2xl shadow-lg flex items-center justify-center text-3xl">
          🎯
        </div>
        <div
          className="text-[10px] sm:text-xs font-bold text-cyan-700 bg-white/90 px-2 py-1 rounded-lg border border-cyan-200 shadow-sm"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          Mission
        </div>
      </motion.div>

      {/* Job Recommendation Feature - Top Right */}
      <motion.div
        className="absolute top-24 right-10 sm:right-16 flex flex-col items-center gap-2"
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/80 border border-sky-200 rounded-2xl shadow-lg flex items-center justify-center text-3xl">
          💼
        </div>
        <div
          className="text-[10px] sm:text-xs font-bold text-sky-700 bg-white/90 px-2 py-1 rounded-lg border border-sky-200 shadow-sm"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          Jobs
        </div>
      </motion.div>

      {/* Wave - Left */}
      <motion.div
        className="absolute top-1/3 left-12 text-5xl sm:text-6xl lg:text-7xl opacity-15"
        animate={{
          x: [-10, 10, -10],
        }}
        transition={{ duration: 6, repeat: Infinity }}
      >
        🌊
      </motion.div>

      {/* Skills Feature - Bottom Left */}
      <motion.div
        className="absolute bottom-28 left-10 sm:left-16 flex flex-col items-center gap-2"
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/80 border border-violet-200 rounded-2xl shadow-lg flex items-center justify-center text-3xl">
          ⚔️
        </div>
        <div
          className="text-[10px] sm:text-xs font-bold text-violet-700 bg-white/90 px-2 py-1 rounded-lg border border-violet-200 shadow-sm"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          Skills
        </div>
      </motion.div>

      {/* Coral - Left Bottom */}
      <div className="absolute bottom-1/3 left-16 text-4xl sm:text-5xl opacity-25">
        🪸
      </div>
      
      {/* Decorative Bushes - Bottom Center */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-3 text-5xl z-0 opacity-80">
        🌳🌳🌳
      </div>
      
      {/* Brick Pattern - Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-amber-500 to-amber-400 z-0" style={{
        backgroundImage: 'repeating-linear-gradient(90deg, #b45309 0px, #b45309 30px, #d97706 30px, #d97706 32px)',
        backgroundSize: '32px 100%'
      }}>
        <div className="h-full" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 12px, #92400e 12px, #92400e 14px)',
        }} />
      </div>
      
      {/* Sun Mascot - Top Right */}
      <div className="absolute -top-10 -right-8 w-44 h-44 sm:w-52 sm:h-52 z-30 opacity-90">
        <img src="/picture/sun.png" alt="sun" className="w-full h-full object-contain drop-shadow-xl" />
      </div>
      
      {/* Content Container */}
      <div className="relative z-10 w-full h-full">
      {/* Main Content Container - Split View */}
      <div className="relative z-10 w-full h-full flex items-center px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
          {/* Left Side - Hero Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6 text-center lg:text-left"
          >
            {/* Main Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-4 md:mb-6 leading-none">
                <span
                  className="bg-gradient-to-r from-slate-900 via-sky-800 to-teal-700 bg-clip-text text-transparent"
                  style={{
                    fontFamily:
                      "'Fredoka One', 'Rounded Mplus 1c', 'Arial Rounded MT Bold', sans-serif",
                    letterSpacing: '0.02em',
                  }}
                >
                  SKILL QUEST
                </span>
              </h1>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-base sm:text-lg md:text-xl lg:text-2xl font-bold">
                <span className="text-slate-700">
                  Level up your future skills in a fun way.
                </span>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-base sm:text-lg md:text-xl lg:text-2xl font-bold">
                <span className="text-slate-700">
                  Complete missions, develop abilities,
                </span>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-base sm:text-lg md:text-xl lg:text-2xl font-bold">
                <span className="text-slate-700">
                  and achieve your dream career!
                </span>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 pt-4"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="text-center lg:text-left bg-white/80 text-slate-700 px-4 py-3 rounded-2xl border border-slate-200 shadow-sm"
                >
                  <div className="flex items-center justify-center lg:justify-start gap-2 mb-1">
                    <div className="text-xl font-bold text-slate-900">
                      {stat.value}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Side - Auth Forms */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative w-full max-w-md mx-auto lg:mx-20"
          >
            <div className="bg-white/90 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200">
              {/* Toggle Buttons */}
              <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                    playSound("click");
                  }}
                  className={`flex-1 py-3 rounded-2xl font-bold transition-all ${
                    authMode === "login"
                      ? "bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  sign in
                </button>
                <button
                  onClick={() => {
                    setAuthMode("signup");
                    setError("");
                    playSound("click");
                  }}
                  className={`flex-1 py-3 rounded-2xl font-bold transition-all ${
                    authMode === "signup"
                      ? "bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  sign up
                </button>
              </div>

              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-teal-500 to-sky-500 rounded-2xl mb-4">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  {authMode === "login" ? "Welcome Back" : "Start Your Quest"}
                </h2>
                <p className="text-slate-600 text-sm">
                  {authMode === "login" ?
                    "Sign in to continue your quest"
                  : "Create an account to begin learning"}
                </p>
              </div>
              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{error}</p>
                </motion.div>
              )}

              {/* Login Form */}
              {authMode === "login" && (
                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={loginData.email}
                        onChange={(e) =>
                          setLoginData({ ...loginData, email: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all text-slate-700"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={loginData.password}
                        onChange={(e) =>
                          setLoginData({
                            ...loginData,
                            password: e.target.value,
                          })
                        }
                        className="w-full pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 transition-all text-slate-700"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-600 transition-colors"
                        tabIndex={-1}
                      >
                        {showPassword ?
                          <EyeOff className="w-5 h-5" />
                        : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    <div className="text-right mt-2">
                      <Link
                        to="/forgot-password"
                        className="text-sm text-slate-600 hover:text-slate-800 transition-colors"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    onClick={() => playSound("button")}
                    className="w-full py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/60 transition-all disabled:opacity-50"
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </button>
                </form>
              )}

              {/* Signup Form */}
              {authMode === "signup" && (
                <form onSubmit={handleSignup} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Username
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={signupData.username}
                        onChange={(e) =>
                          setSignupData({
                            ...signupData,
                            username: e.target.value,
                          })
                        }
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all text-slate-700"
                        placeholder="Choose a username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={signupData.email}
                        onChange={(e) =>
                          setSignupData({
                            ...signupData,
                            email: e.target.value,
                          })
                        }
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all text-slate-700"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={signupData.password}
                        onChange={(e) =>
                          setSignupData({
                            ...signupData,
                            password: e.target.value,
                          })
                        }
                        className="w-full pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all text-slate-700"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors"
                        tabIndex={-1}
                      >
                        {showPassword ?
                          <EyeOff className="w-5 h-5" />
                        : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Must be at least 6 characters
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    onClick={() => playSound("button")}
                    className="w-full py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/60 transition-all disabled:opacity-50"
                  >
                    {loading ? "Creating account..." : "Sign Up"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Landing;
