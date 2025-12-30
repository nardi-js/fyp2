import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shuffle, CheckCircle } from 'lucide-react';

const MatchingQuestion = ({ pairs, onSubmit }) => {
  const [leftSelected, setLeftSelected] = useState(null);
  const [rightSelected, setRightSelected] = useState(null);
  const [matches, setMatches] = useState({});
  const [shuffledRight, setShuffledRight] = useState(() => 
    [...pairs.map(p => p.right)].sort(() => Math.random() - 0.5)
  );

  const handleLeftClick = (left) => {
    if (matches[left]) return; // Already matched
    setLeftSelected(left);
    if (rightSelected) {
      setMatches(prev => ({ ...prev, [left]: rightSelected }));
      setLeftSelected(null);
      setRightSelected(null);
    }
  };

  const handleRightClick = (right) => {
    if (Object.values(matches).includes(right)) return; // Already matched
    setRightSelected(right);
    if (leftSelected) {
      setMatches(prev => ({ ...prev, [leftSelected]: right }));
      setLeftSelected(null);
      setRightSelected(null);
    }
  };

  const handleReset = () => {
    setMatches({});
    setLeftSelected(null);
    setRightSelected(null);
    setShuffledRight([...pairs.map(p => p.right)].sort(() => Math.random() - 0.5));
  };

  const allMatched = Object.keys(matches).length === pairs.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl md:text-2xl font-bold">Match the Pairs</h2>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-xs md:text-sm"
        >
          <Shuffle className="w-4 h-4" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Left Column */}
        <div className="space-y-3">
          <h3 className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-wider">Terms</h3>
          {pairs.map((pair, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: matches[pair.left] ? 1 : 1.02 }}
              whileTap={{ scale: matches[pair.left] ? 1 : 0.98 }}
              onClick={() => handleLeftClick(pair.left)}
              disabled={matches[pair.left]}
              className={`w-full p-3 md:p-4 rounded-lg text-left transition-all border-2 ${
                matches[pair.left]
                  ? 'bg-green-500/20 border-green-500 cursor-default'
                  : leftSelected === pair.left
                  ? 'bg-game-purple/30 border-game-purple'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 cursor-pointer'
              }`}
            >
              <span className="text-sm md:text-base">{pair.left}</span>
              {matches[pair.left] && (
                <div className="mt-2 text-xs text-green-400">
                  ✓ Matched with: {matches[pair.left]}
                </div>
              )}
            </motion.button>
          ))}
        </div>

        {/* Right Column */}
        <div className="space-y-3">
          <h3 className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-wider">Definitions</h3>
          {shuffledRight.map((right, idx) => {
            const isMatched = Object.values(matches).includes(right);
            return (
              <motion.button
                key={idx}
                whileHover={{ scale: isMatched ? 1 : 1.02 }}
                whileTap={{ scale: isMatched ? 1 : 0.98 }}
                onClick={() => handleRightClick(right)}
                disabled={isMatched}
                className={`w-full p-3 md:p-4 rounded-lg text-left transition-all border-2 ${
                  isMatched
                    ? 'bg-green-500/20 border-green-500 cursor-default'
                    : rightSelected === right
                    ? 'bg-game-cyan/30 border-game-cyan'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 cursor-pointer'
                }`}
              >
                <span className="text-sm md:text-base">{right}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="text-center text-xs md:text-sm text-gray-400">
        {allMatched ? (
          <span className="text-green-400 font-semibold">✓ All pairs matched!</span>
        ) : (
          <span>Matched: {Object.keys(matches).length} / {pairs.length}</span>
        )}
      </div>

      <button
        onClick={() => onSubmit(matches)}
        disabled={!allMatched}
        className={`w-full px-4 md:px-6 py-3 md:py-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 text-sm md:text-base ${
          allMatched
            ? 'bg-gradient-to-r from-game-cyan to-game-purple hover:shadow-lg hover:shadow-game-cyan/50'
            : 'bg-gray-700 cursor-not-allowed opacity-50'
        }`}
      >
        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
        {allMatched ? 'Submit Matches' : 'Match all pairs to continue'}
      </button>
    </div>
  );
};

export default MatchingQuestion;
