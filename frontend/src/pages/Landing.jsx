import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sword, Target, Briefcase, Trophy, ChevronRight } from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: Sword,
      title: 'Learn Skills',
      description: 'Master new skills through interactive missions and challenges',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Target,
      title: 'Battle Monsters',
      description: 'Defeat monsters by completing quests and earning XP',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      icon: Trophy,
      title: 'Earn Achievements',
      description: 'Unlock achievements and level up your character',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Briefcase,
      title: 'Find Jobs',
      description: 'Get job recommendations based on your skills',
      color: 'from-green-500 to-teal-500'
    }
  ];

  return (
    <div className="min-h-screen bg-game-darker overflow-hidden relative">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-game-purple/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-game-pink/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-game-cyan/20 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      {/* Floating Particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-white/30 rounded-full"
          initial={{
            x: Math.random() * window.innerWidth,
            y: window.innerHeight + 100
          }}
          animate={{
            y: -100,
            x: Math.random() * window.innerWidth
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            delay: Math.random() * 5
          }}
        />
      ))}

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Hero Section */}
        <div className="flex-1 flex items-center justify-center px-6 py-12 pt-24 lg:pt-12">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center lg:text-left order-2 lg:order-1"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="inline-block px-4 py-2 bg-game-purple/20 border border-game-purple/30 rounded-full text-sm text-game-purple mb-6"
              >
                ⚔️ The Ultimate Learning Adventure
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-5xl lg:text-7xl font-bold mb-6"
              >
                <span className="bg-gradient-to-r from-game-purple via-game-pink to-game-cyan bg-clip-text text-transparent">
                  Skill Quest
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-xl text-gray-300 mb-8 leading-relaxed"
              >
                Embark on an epic journey to master new skills! Battle monsters, 
                complete quests, earn XP, and level up your career. Transform 
                learning into an adventure.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap gap-4 justify-center lg:justify-start"
              >
                <Link
                  to="/signup"
                  className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-game-purple to-game-pink rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-game-purple/50 transition-all hover:scale-105"
                >
                  Start Your Quest
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-8 py-4 bg-white/10 border border-white/20 rounded-xl font-bold text-lg hover:bg-white/20 transition-all"
                >
                  Continue Journey
                </Link>
              </motion.div>
            </motion.div>

            {/* Right - Animated Mascot */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
              className="relative flex items-center justify-center order-1 lg:order-2"
            >
              {/* Glow Effect */}
              <motion.div
                className="absolute w-80 h-80 bg-gradient-to-r from-game-purple to-game-pink rounded-full blur-3xl opacity-50"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              {/* Main Mascot Container */}
              <motion.div
                className="relative w-72 h-72 lg:w-96 lg:h-96"
                animate={{
                  y: [0, -20, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                {/* Mascot Body */}
                <motion.div
                  className="w-full h-full bg-gradient-to-br from-game-purple/40 to-game-pink/40 rounded-full flex items-center justify-center border-4 border-game-purple/50 backdrop-blur-sm shadow-2xl"
                  animate={{
                    rotate: [-2, 2, -2],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {/* Face */}
                  <div className="text-center">
                    {/* Eyes */}
                    <div className="flex justify-center gap-8 mb-4">
                      <motion.div
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <motion.div
                          className="w-6 h-6 bg-game-darker rounded-full"
                          animate={{ x: [-2, 2, -2] }}
                          transition={{ duration: 3, repeat: Infinity }}
                        />
                      </motion.div>
                      <motion.div
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.1 }}
                      >
                        <motion.div
                          className="w-6 h-6 bg-game-darker rounded-full"
                          animate={{ x: [-2, 2, -2] }}
                          transition={{ duration: 3, repeat: Infinity }}
                        />
                      </motion.div>
                    </div>
                    
                    {/* Mouth */}
                    <motion.div
                      className="w-16 h-8 bg-game-pink/80 rounded-b-full mx-auto"
                      animate={{ scaleY: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />

                    {/* Sword Icon */}
                    <motion.div
                      className="mt-4"
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Sword className="w-16 h-16 text-game-gold mx-auto" />
                    </motion.div>
                  </div>
                </motion.div>

                {/* Floating Elements */}
                <motion.div
                  className="absolute -top-4 -right-4 text-4xl"
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, 20, 0]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  ⭐
                </motion.div>
                <motion.div
                  className="absolute -bottom-4 -left-4 text-4xl"
                  animate={{
                    y: [0, 10, 0],
                    rotate: [0, -20, 0]
                  }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                >
                  ✨
                </motion.div>
                <motion.div
                  className="absolute top-1/2 -right-8 text-3xl"
                  animate={{
                    x: [0, 10, 0],
                    opacity: [1, 0.5, 1]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  💫
                </motion.div>
                <motion.div
                  className="absolute top-1/4 -left-8 text-3xl"
                  animate={{
                    x: [0, -10, 0],
                    opacity: [1, 0.5, 1]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                >
                  🔥
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="px-6 py-16 bg-gradient-to-t from-game-dark/80 to-transparent"
        >
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">
              <span className="bg-gradient-to-r from-game-purple to-game-pink bg-clip-text text-transparent">
                Your Adventure Awaits
              </span>
            </h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:border-game-purple/50 transition-all"
                >
                  <div className={`w-14 h-14 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Footer CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="px-6 py-8 text-center border-t border-white/10"
        >
          <p className="text-gray-400 mb-4">Ready to begin your quest?</p>
          <div className="flex justify-center gap-4">
            <Link
              to="/signup"
              className="px-6 py-3 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 bg-white/10 border border-white/20 rounded-lg font-semibold hover:bg-white/20 transition-all"
            >
              Sign In
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Landing;
