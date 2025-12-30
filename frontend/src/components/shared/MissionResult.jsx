import { motion } from 'framer-motion';
import { Trophy, XCircle, Star } from 'lucide-react';

const MissionResult = ({ type, score, xpEarned, onContinue, skillName }) => {
  const isVictory = type === 'victory';
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className={`bg-gradient-to-br ${
          isVictory 
            ? 'from-purple-900/90 via-blue-900/90 to-purple-800/90' 
            : 'from-red-900/90 to-orange-900/90'
        } p-6 md:p-8 rounded-2xl border-2 ${
          isVictory ? 'border-purple-500/50' : 'border-red-500'
        } max-w-md w-full`}
      >
        <div className="text-center space-y-4 md:space-y-6">
          {isVictory ? (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{ type: 'spring', duration: 0.8 }}
              >
                <Trophy className="w-16 h-16 md:w-20 md:h-20 text-yellow-400 mx-auto" />
              </motion.div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Victory!</h2>
              <p className="text-base md:text-lg text-gray-200">
                Mission Complete! You've earned valuable experience.
              </p>
              <div className="space-y-3">
                <div className="bg-white/10 p-3 md:p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm md:text-base">Score</span>
                    <span className="text-xl md:text-2xl font-bold text-purple-300">{score}%</span>
                  </div>
                </div>
                <div className="bg-white/10 p-3 md:p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 flex items-center gap-2 text-sm md:text-base">
                      <Star className="w-4 h-4 md:w-5 md:h-5 text-yellow-400" />
                      XP Earned
                    </span>
                    <span className="text-xl md:text-2xl font-bold text-yellow-400">+{xpEarned}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.5 }}
              >
                <XCircle className="w-16 h-16 md:w-20 md:h-20 text-red-400 mx-auto" />
              </motion.div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Mission Failed</h2>
              <p className="text-base md:text-lg text-gray-200">
                Don't give up! Review the material and try again.
              </p>
              <div className="bg-white/10 p-3 md:p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300 text-sm md:text-base">Score</span>
                  <span className="text-xl md:text-2xl font-bold text-red-400">{score}%</span>
                </div>
              </div>
            </>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onContinue}
            className={`w-full px-4 md:px-6 py-3 md:py-4 ${
              isVictory 
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600' 
                : 'bg-gradient-to-r from-red-600 to-orange-600'
            } rounded-lg font-bold text-base md:text-lg hover:shadow-lg transition-all`}
          >
            {isVictory ? 'Continue' : 'Try Again'}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MissionResult;
