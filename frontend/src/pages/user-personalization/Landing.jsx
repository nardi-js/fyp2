import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Sword,
  Target,
  Briefcase,
  Trophy,
  Sparkles,
  Zap,
  Star,
  Shield,
} from "lucide-react";
import { useSoundEffect } from "../../utils/sounds";
import { useState, useEffect } from "react";

const Landing = () => {
  const { playSound } = useSoundEffect();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const stats = [
    { icon: Sword, label: "Interactive Missions", value: "100+" },
    { icon: Trophy, label: "Achievements", value: "50+" },
    { icon: Target, label: "Skills to Master", value: "30+" },
    { icon: Briefcase, label: "Job Opportunities", value: "500+" },
  ];

  return (
    <div className="h-screen w-full bg-game-darker overflow-hidden relative flex items-center justify-center">
      {/* Animated Background Layers */}
      <div className="absolute inset-0">
        {/* Background Image dengan animasi */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url(/picture/Background1.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            willChange: "transform",
          }}
          animate={{
            scale: [1, 1.05, 1],
            x: [0, -10, 0],
            y: [0, -10, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Overlay gelap agar konten tetap terbaca */}
        <div className="absolute inset-0 bg-game-darker/60 z-[1]" />

        {/* Base gradient - layer di atas image */}
        <div className="absolute inset-0 bg-gradient-to-br from-game-darker/80 via-purple-900/40 to-game-darker/80 z-[2]" />

        {/* Animated orbs - optimized */}
        {!isMobile && (
          <>
            <motion.div
              className="absolute top-20 left-20 w-72 h-72 md:w-96 md:h-96 bg-game-purple/30 rounded-full blur-3xl z-[3]"
              style={{ willChange: "transform, opacity" }}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-20 right-20 w-72 h-72 md:w-96 md:h-96 bg-game-pink/30 rounded-full blur-3xl z-[3]"
              style={{ willChange: "transform, opacity" }}
              animate={{
                scale: [1.2, 1, 1.2],
                opacity: [0.5, 0.3, 0.5],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }}
            />
          </>
        )}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[600px] md:h-[600px] bg-game-cyan/20 rounded-full blur-3xl z-[3]"
          style={{ willChange: "transform, opacity" }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />

        {/* Floating particles - reduced for performance */}
        {!isMobile &&
          [...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white/40 rounded-full z-[3]"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                willChange: "transform, opacity",
              }}
              animate={{
                y: [-20, 20, -20],
                opacity: [0.2, 0.8, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
      </div>

      {/* Main Content Container - Single Screen */}
      <div className="relative z-10 w-full h-full flex items-center px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
          {/* Left Side - Hero Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6 text-center lg:text-left"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-game-purple/20 to-game-pink/20 border border-game-purple/40 rounded-full backdrop-blur-sm"
            >
              <Sparkles className="w-4 h-4 text-game-purple" />
              <span className="text-sm font-semibold bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
                Transform Learning into Adventure
              </span>
            </motion.div>

            {/* Main Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black mb-3 md:mb-4 leading-none">
                <span className="bg-gradient-to-r from-game-purple via-game-pink to-game-cyan bg-clip-text text-transparent">
                  Skill Quest
                </span>
              </h1>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 font-medium">
                <Zap className="w-6 h-6 text-game-gold" />
                <span>Level Up Your Career</span>
              </div>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-base sm:text-lg lg:text-xl text-gray-300 leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              Battle monsters, complete epic quests, and master new skills. Turn
              your learning journey into an unforgettable adventure!
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2"
            >
              <Link
                to="/signup"
                onClick={() => playSound("button")}
                className="group relative px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-game-purple to-game-pink rounded-xl font-bold text-base sm:text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-2xl hover:shadow-game-purple/50 active:scale-95"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Sword className="w-5 h-5" />
                  Start Your Quest
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-game-pink to-game-purple opacity-0 group-hover:opacity-100 transition-opacity"
                  initial={false}
                />
              </Link>

              <Link
                to="/login"
                onClick={() => playSound("click")}
                className="px-6 sm:px-8 py-3 sm:py-4 bg-white/5 backdrop-blur-sm border-2 border-white/20 rounded-xl font-bold text-base sm:text-lg hover:bg-white/10 hover:border-white/30 transition-all active:scale-95"
              >
                Continue Journey
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 pt-4 md:pt-8"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="text-center lg:text-left"
                >
                  <div className="flex items-center justify-center lg:justify-start gap-2 mb-1">
                    <stat.icon className="w-5 h-5 text-game-purple" />
                    <div className="text-2xl font-bold text-white">
                      {stat.value}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Side - Animated Mascot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
            className="relative flex items-center justify-center h-full mt-8 lg:mt-0"
          >
            {/* Multi-layered Glow Effect */}
            {!isMobile && (
              <motion.div
                className="absolute w-64 h-64 md:w-96 md:h-96 bg-gradient-to-r from-game-purple to-game-pink rounded-full blur-3xl opacity-50"
                style={{ willChange: "transform, opacity" }}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )}

            {/* Main Mascot Container */}
            <motion.div
              className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-[450px] lg:h-[450px] z-20"
              style={{ willChange: "transform" }}
              animate={{
                y: isMobile ? [0, -15, 0] : [0, -25, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Rotating rings */}
              <motion.div
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              >
                {/* Outer dashed ring */}
                <div className="absolute inset-0 rounded-full border-4 border-dashed border-game-purple/30" />

                {/* Middle solid ring with gradient */}
                <div className="absolute inset-[10%] rounded-full border-2 border-game-pink/20" />
              </motion.div>

              {/* Mascot Body - Bigger */}
              <motion.div
                className="absolute inset-[15%] bg-gradient-to-br from-game-purple to-game-pink rounded-full flex items-center justify-center border-2 sm:border-4 border-white/50 backdrop-blur-sm shadow-2xl"
                style={{ willChange: "transform" }}
                animate={{
                  rotate: isMobile ? [-2, 2, -2] : [-3, 3, -3],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                {/* Mascot glow */}
                {!isMobile && (
                  <motion.div
                    className="absolute inset-0 rounded-full bg-gradient-to-br from-game-purple/30 to-game-pink/30 blur-2xl"
                    style={{ willChange: "transform, opacity" }}
                    animate={{
                      scale: [1, 1.15, 1],
                      opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}

                {/* Shine effect */}
                {!isMobile && (
                  <motion.div
                    className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/20 to-transparent"
                    style={{ willChange: "opacity" }}
                    animate={{
                      opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}

                {/* Face */}
                <div className="relative text-center z-10">
                  {/* Eyes */}
                  <div className="flex justify-center gap-4 sm:gap-6 md:gap-8 lg:gap-10 mb-3 sm:mb-4 lg:mb-6">
                    <motion.div
                      className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 bg-white rounded-full flex items-center justify-center shadow-lg"
                      style={{ willChange: "transform" }}
                      animate={{ scaleY: [1, 0.1, 1] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        repeatDelay: 3,
                      }}
                    >
                      <motion.div
                        className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 bg-game-darker rounded-full"
                        style={{ willChange: "transform" }}
                        animate={{ x: isMobile ? [-1, 1, -1] : [-2, 2, -2] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      />
                    </motion.div>
                    <motion.div
                      className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 bg-white rounded-full flex items-center justify-center shadow-lg"
                      style={{ willChange: "transform" }}
                      animate={{ scaleY: [1, 0.1, 1] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        repeatDelay: 3,
                        delay: 0.1,
                      }}
                    >
                      <motion.div
                        className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 bg-game-darker rounded-full"
                        style={{ willChange: "transform" }}
                        animate={{ x: isMobile ? [-1, 1, -1] : [-2, 2, -2] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      />
                    </motion.div>
                  </div>

                  {/* Mouth */}
                  <motion.div
                    className="w-14 h-7 sm:w-16 sm:h-8 md:w-18 md:h-9 lg:w-20 lg:h-10 bg-gradient-to-b from-white to-game-pink/80 rounded-b-full mx-auto shadow-inner"
                    style={{ willChange: "transform" }}
                    animate={{ scaleY: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />

                  {/* Sword Icon */}
                  <motion.div
                    className="mt-3 sm:mt-4 lg:mt-6"
                    style={{ willChange: "transform" }}
                    animate={{
                      rotate: isMobile ? [-8, 8, -8] : [-12, 12, -12],
                      y: isMobile ? [0, -5, 0] : [0, -8, 0],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    {!isMobile ? (
                      <motion.div
                        style={{ willChange: "filter" }}
                        animate={{
                          filter: [
                            "drop-shadow(0 0 10px rgba(253, 224, 71, 0.8))",
                            "drop-shadow(0 0 20px rgba(253, 224, 71, 1))",
                            "drop-shadow(0 0 10px rgba(253, 224, 71, 0.8))",
                          ],
                        }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Sword className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 text-game-gold mx-auto" />
                      </motion.div>
                    ) : (
                      <Sword className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 text-game-gold mx-auto" />
                    )}
                  </motion.div>
                </div>
              </motion.div>

              {/* Floating Elements around mascot */}
              {!isMobile && (
                <>
                  <motion.div
                    className="absolute -top-6 -right-6 text-4xl md:text-5xl"
                    style={{ willChange: "transform" }}
                    animate={{
                      y: [0, -15, 0],
                      rotate: [0, 20, 0],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    ⭐
                  </motion.div>
                  <motion.div
                    className="absolute -bottom-6 -left-6 text-4xl md:text-5xl"
                    style={{ willChange: "transform" }}
                    animate={{
                      y: [0, 15, 0],
                      rotate: [0, -20, 0],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                  >
                    ✨
                  </motion.div>
                  <motion.div
                    className="absolute top-1/2 -right-10 text-3xl md:text-4xl"
                    style={{ willChange: "transform, opacity" }}
                    animate={{
                      x: [0, 15, 0],
                      opacity: [1, 0.5, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    💫
                  </motion.div>
                  <motion.div
                    className="absolute top-1/4 -left-10 text-3xl md:text-4xl"
                    style={{ willChange: "transform, opacity" }}
                    animate={{
                      x: [0, -15, 0],
                      opacity: [1, 0.5, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                  >
                    🔥
                  </motion.div>
                  <motion.div
                    className="absolute bottom-1/4 -right-8 text-2xl md:text-3xl"
                    style={{ willChange: "transform" }}
                    animate={{
                      y: [0, 10, 0],
                      rotate: [0, 360, 0],
                    }}
                    transition={{ duration: 3, repeat: Infinity, delay: 0.7 }}
                  >
                    ⚡
                  </motion.div>
                </>
              )}

              {/* Additional small sparkles */}
              {!isMobile &&
                [...Array(12)].map((_, i) => {
                  const angle = (i * 30 * Math.PI) / 180;
                  const radius = 55;
                  const x = 50 + radius * Math.cos(angle);
                  const y = 50 + radius * Math.sin(angle);

                  return (
                    <motion.div
                      key={`sparkle-${i}`}
                      className="absolute w-2 h-2 bg-white rounded-full"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        willChange: "transform, opacity",
                      }}
                      animate={{
                        scale: [0, 1.5, 0],
                        opacity: [0, 1, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                    />
                  );
                })}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-game-darker to-transparent pointer-events-none" />
    </div>
  );
};

export default Landing;
