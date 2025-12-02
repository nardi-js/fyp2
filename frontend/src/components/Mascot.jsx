import { motion } from 'framer-motion';

// Animated mascot character
const Mascot = ({ type = 'default', message = '', size = 'md' }) => {
  const sizes = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-40 h-40'
  };

  const mascots = {
    default: '🤖',
    happy: '😄',
    excited: '🎉',
    thinking: '🤔',
    cool: '😎',
    wizard: '🧙‍♂️',
    ninja: '🥷',
    robot: '🤖',
    cat: '🐱',
    dragon: '🐲',
    fox: '🦊',
    owl: '🦉'
  };

  return (
    <div className="flex flex-col items-center">
      {/* Dancing Mascot */}
      <motion.div
        className={`${sizes[size]} relative`}
        animate={{
          y: [0, -10, 0],
          rotate: [-5, 5, -5],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-game-purple to-game-pink rounded-full blur-xl opacity-50"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Character container */}
        <motion.div
          className="relative w-full h-full bg-gradient-to-br from-game-purple/30 to-game-pink/30 rounded-full flex items-center justify-center border-2 border-game-purple/50 backdrop-blur-sm"
          whileHover={{ scale: 1.1 }}
        >
          <span className="text-4xl md:text-5xl">{mascots[type]}</span>
          
          {/* Sparkles */}
          <motion.div
            className="absolute -top-1 -right-1 text-lg"
            animate={{
              scale: [0, 1, 0],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: 0.5
            }}
          >
            ✨
          </motion.div>
          <motion.div
            className="absolute -bottom-1 -left-1 text-lg"
            animate={{
              scale: [0, 1, 0],
              rotate: [0, -180, -360]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: 1
            }}
          >
            ⭐
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Speech bubble */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 relative"
        >
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2 text-sm text-white max-w-xs text-center">
            {message}
          </div>
          {/* Arrow */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-transparent border-b-white/10" />
        </motion.div>
      )}
    </div>
  );
};

// Floating mascot that appears in corner
export const FloatingMascot = ({ type = 'wizard', message = '' }) => {
  return (
    <motion.div
      className="fixed bottom-24 left-6 z-40"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1 }}
    >
      <Mascot type={type} message={message} size="md" />
    </motion.div>
  );
};

// Inline mascot for pages
export const InlineMascot = ({ type = 'robot', message = '', size = 'lg' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", bounce: 0.5 }}
    >
      <Mascot type={type} message={message} size={size} />
    </motion.div>
  );
};

export default Mascot;
