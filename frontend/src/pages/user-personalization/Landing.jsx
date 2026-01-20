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
        signupData.password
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
    <div className="min-h-screen w-full overflow-hidden relative flex items-center justify-center text-slate-900">
      <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-amber-50 to-emerald-50" />
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 15%, rgba(14, 165, 233, 0.25), transparent 45%), radial-gradient(circle at 80% 10%, rgba(34, 197, 94, 0.18), transparent 45%), radial-gradient(circle at 20% 80%, rgba(251, 191, 36, 0.2), transparent 40%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(15, 23, 42, 0.08) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {/* Decorative floating icons removed to prevent overlap */}
      
      {/* Decorative Bushes - Bottom Center */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 hidden sm:flex gap-3 text-5xl z-0 opacity-80">
        🌳🌳🌳
      </div>
      
      {/* Brick Pattern - Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-20 sm:h-24 bg-gradient-to-t from-amber-500 to-amber-400 z-0" style={{
        backgroundImage: 'repeating-linear-gradient(90deg, #b45309 0px, #b45309 30px, #d97706 30px, #d97706 32px)',
        backgroundSize: '32px 100%'
      }}>
        <div className="h-full" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 12px, #92400e 12px, #92400e 14px)',
        }} />
      </div>
      
      {/* Sun Mascot - Top Right */}
      <div className="absolute -top-6 right-0 w-28 h-28 sm:w-36 sm:h-36 lg:w-52 lg:h-52 z-30 opacity-90 pointer-events-none">
        <img src="/picture/sun.png" alt="sun" className="w-full h-full object-contain drop-shadow-xl" />
      </div>
      
      {/* Content Container */}
      <div className="relative z-10 w-full h-full">
      {/* Main Content Container - Split View */}
      <div className="relative z-10 w-full h-full flex items-center px-4 sm:px-6 lg:px-12 py-10 sm:py-16">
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
              <div className="flex items-center justify-center lg:justify-start gap-2 mb-4">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold shadow-sm"
                  style={{ fontFamily: "var(--font-pixel)" }}
                >
                  <Sparkles className="w-4 h-4" />
                  Quest Mode Active
                </span>
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-4 md:mb-6 leading-none">
                <span
                  className="bg-gradient-to-r from-slate-900 via-sky-700 to-emerald-700 bg-clip-text text-transparent"
                  style={{
                    fontFamily: "var(--font-display)",
                    letterSpacing: "0.02em",
                    textShadow: "0 6px 24px rgba(15, 23, 42, 0.12)",
                  }}
                >
                  Larvra Learning
                </span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-slate-700">
                Level up your future skills in a fun way.
              </p>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-slate-700">
                Complete missions, collect abilities,
              </p>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-slate-700">
                and unlock your dream career!
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <button
                onClick={() => {
                  setAuthMode("signup");
                  setError("");
                  playSound("click");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-200/80 hover:-translate-y-0.5 transition-all"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Start Free Quest
              </button>
              <button
                onClick={() => {
                  setAuthMode("login");
                  setError("");
                  playSound("click");
                }}
                className="px-6 py-3 rounded-2xl bg-white/90 border border-slate-200 text-slate-700 font-bold shadow-sm hover:border-emerald-300 hover:text-emerald-700 transition-all"
              >
                Continue Journey
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              {[
                { icon: Star, label: "XP Boosts" },
                { icon: Shield, label: "Guild Support" },
                { icon: Zap, label: "Daily Quests" },
              ].map((perk) => {
                const PerkIcon = perk.icon;
                return (
                  <div
                    key={perk.label}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 border border-slate-200 text-slate-700 text-sm font-semibold shadow-sm"
                  >
                    <PerkIcon className="w-4 h-4 text-amber-500" />
                    {perk.label}
                  </div>
                );
              })}
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 pt-4"
            >
              {stats.map((stat, index) => {
                const StatIcon = stat.icon;
                return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="text-center lg:text-left game-card text-slate-700 px-4 py-4 rounded-2xl shadow-sm"
                >
                  <div className="flex items-center justify-center lg:justify-start gap-2 mb-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <StatIcon className="w-5 h-5" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900">
                      {stat.value}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    {stat.label}
                  </div>
                </motion.div>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Right Side - Auth Forms */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative w-full max-w-md mx-auto lg:mx-20"
          >
            <div className="relative bg-white/90 rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 min-h-[500px] sm:min-h-[520px]">
              <div
                className="absolute -top-6 left-6 px-4 py-2 rounded-full bg-amber-400 text-slate-900 font-bold shadow-md"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                Guild Portal
              </div>
              {/* Toggle Buttons */}
              <div className="flex gap-2 mb-6 mt-4 p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                    playSound("click");
                  }}
                  className={`flex-1 py-3 rounded-2xl font-bold transition-all ${
                    authMode === "login"
                      ? "bg-gradient-to-r from-emerald-500 to-sky-500 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  style={{ fontFamily: "var(--font-pixel)" }}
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
                      ? "bg-gradient-to-r from-emerald-500 to-sky-500 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  style={{ fontFamily: "var(--font-pixel)" }}
                >
                  sign up
                </button>
              </div>

              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-sky-500 rounded-2xl mb-4">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h2
                  className="text-2xl font-bold text-slate-900 mb-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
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

              <div className="min-h-[280px] sm:min-h-[300px]">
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
            </div>
          </motion.div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Landing;
