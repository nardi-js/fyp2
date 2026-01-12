
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSoundEffect } from "../../utils/sounds";

const Landing = () => {
  const { playSound } = useSoundEffect();

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-200 via-purple-100 to-cyan-100 overflow-hidden relative flex items-center justify-center">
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
        className="absolute top-32 left-12 flex flex-col items-center gap-2 opacity-40 hover:opacity-100 transition-opacity duration-300"
        animate={{
          y: [-5, 5, -5],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="text-3xl sm:text-4xl lg:text-5xl">🎯</div>
        <div 
          className="text-[10px] sm:text-xs font-bold text-cyan-700 bg-white/90 px-2 py-1 rounded-lg border-2 border-cyan-500 shadow-md"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          Mission
        </div>
      </motion.div>

      {/* Job Recommendation Feature - Top Right */}
      <motion.div 
        className="absolute top-12 right-12 flex flex-col items-center gap-2 opacity-40 hover:opacity-100 transition-opacity duration-300"
        animate={{
          y: [-5, 5, -5],
        }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="text-3xl sm:text-4xl lg:text-5xl">💼</div>
        <div 
          className="text-[10px] sm:text-xs font-bold text-blue-700 bg-white/90 px-2 py-1 rounded-lg border-2 border-blue-500 shadow-md"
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
        className="absolute bottom-20 left-16 flex flex-col items-center gap-2 opacity-40 hover:opacity-100 transition-opacity duration-300"
        animate={{
          y: [-5, 5, -5],
        }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="text-3xl sm:text-4xl lg:text-5xl">⚔️</div>
        <div 
          className="text-[10px] sm:text-xs font-bold text-purple-700 bg-white/90 px-2 py-1 rounded-lg border-2 border-purple-500 shadow-md"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          Skills
        </div>
      </motion.div>

      {/* Coral - Left Bottom */}
      <div className="absolute bottom-1/3 left-16 text-4xl sm:text-5xl opacity-25">
        🪸
      </div>

      {/* Shell - Right */}
      <motion.div
        className="absolute top-1/2 right-12 text-5xl sm:text-6xl lg:text-7xl opacity-20"
        animate={{
          x: [10, -10, 10],
          rotate: [0, 15, 0],
        }}
        transition={{ duration: 5, repeat: Infinity }}
      >
        🐚
      </motion.div>

      {/* Jellyfish - Top Left */}
      <div className="absolute top-20 left-1/3 text-3xl sm:text-4xl opacity-30">
        🪼
      </div>

      {/* Star (Blue) - Bottom Right */}
      <div className="absolute bottom-1/3 right-1/4 text-4xl sm:text-5xl opacity-25" style={{ filter: 'hue-rotate(180deg) saturate(1.5)' }}>
        ⭐
      </div>
      {/* Music Logo - Bottom Right */}
      <div className="absolute bottom-8 right-8 text-3xl sm:text-4xl opacity-30">
        🎵
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 sm:px-6 max-w-3xl mx-auto text-center">
        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-4 sm:mb-6"
          style={{
            fontFamily: "'Press Start 2P', monospace",
            color: "#1E40AF",
            textShadow: "4px 4px 0px rgba(0,0,0,0.1)",
            letterSpacing: "0.15em",
          }}
        >
          LARVRA
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-base sm:text-lg md:text-xl text-gray-700 opacity-80 mb-6 sm:mb-8 max-w-xl mx-auto leading-relaxed"
          style={{
            fontFamily: "'Courier New', monospace",
          }}
        >
          The free, fun, and effective way
          <br />
          to master new skills
        </motion.p>

        {/* Gamification Preview */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex items-center gap-4 mb-10 sm:mb-12 bg-white/40 backdrop-blur-sm px-6 py-3 rounded-2xl border-2 border-blue-300/50 shadow-lg"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">🎯</span>
            <span 
              className="text-xs sm:text-sm font-bold text-blue-800"
              style={{ fontFamily: "'Press Start 2P', monospace" }}
            >
              Level 1 Learner
            </span>
          </div>
          <div className="h-4 w-px bg-blue-300"></div>
          <div className="flex items-center gap-2">
            <span className="text-xl">⭐</span>
            <span 
              className="text-xs sm:text-sm font-bold text-purple-700"
              style={{ fontFamily: "'Press Start 2P', monospace" }}
            >
              0 / 100 XP
            </span>
          </div>
        </motion.div>

        {/* Start Button - Primary CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mb-5"
        >
          <Link
            to="/signup"
            onClick={() => playSound("button")}
            className="group relative block"
          >
            <motion.div
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-20 sm:px-28 py-5 sm:py-6 bg-gradient-to-b from-blue-400 to-blue-500 rounded-xl overflow-hidden"
              style={{
                boxShadow: "0 6px 0 #1e40af, 0 10px 25px rgba(30, 64, 175, 0.4)",
                border: "4px solid #3b82f6",
                imageRendering: "pixelated",
              }}
            >
              <span
                className="text-2xl sm:text-3xl md:text-4xl font-bold text-white uppercase tracking-wider"
                style={{
                  fontFamily: "'Press Start 2P', monospace",
                  textShadow: "3px 3px 0px rgba(0,0,0,0.3)",
                }}
              >
                start
              </span>
            </motion.div>
          </Link>
        </motion.div>

        {/* Login Button - Secondary */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <Link
            to="/login"
            onClick={() => playSound("click")}
            className="group relative block"
          >
            <motion.div
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              className="relative px-12 sm:px-16 py-3 sm:py-4 bg-white/60 backdrop-blur-sm rounded-xl overflow-hidden border-3 border-blue-400 hover:bg-white/80 transition-all duration-200"
              style={{
                boxShadow: "0 4px 0 #93c5fd, 0 6px 15px rgba(59, 130, 246, 0.2)",
              }}
            >
              <span
                className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600 uppercase tracking-wider"
                style={{
                  fontFamily: "'Press Start 2P', monospace",
                  textShadow: "1px 1px 0px rgba(255,255,255,0.8)",
                }}
              >
                login
              </span>
            </motion.div>
          </Link>
        </motion.div>
      </div>

      {/* Wave Bottom */}
      <motion.div
        className="absolute bottom-8 left-1/4 text-6xl sm:text-7xl opacity-20"
        animate={{
          x: [-15, 15, -15],
        }}
        transition={{ duration: 7, repeat: Infinity }}
      >
        🌊
      </motion.div>
    </div>
  );
};

export default Landing;
