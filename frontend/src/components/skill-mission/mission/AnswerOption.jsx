import { motion } from 'framer-motion';

const AnswerOption = ({ option, index, isSelected, isDisabled, onClick }) => {
  return (
    <motion.button
      key={index}
      whileHover={{ scale: isDisabled ? 1 : 1.02 }}
      whileTap={{ scale: isDisabled ? 1 : 0.98 }}
      onClick={() => !isDisabled && onClick(option)}
      disabled={isDisabled}
      className={`relative w-full p-3 md:p-4 pl-6 md:pl-7 rounded-xl text-left transition-all border-2 backdrop-blur-sm ${
        isSelected
          ? 'bg-game-purple/30 border-game-purple shadow-[0_0_0_1px_rgba(139,92,246,0.35)]'
          : 'bg-white/10 border-white/30 hover:bg-white/15 hover:border-white/50'
      } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-3 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full ${
          isSelected ? 'bg-game-purple' : 'bg-white/40'
        }`}
      />
      <span className="text-sm md:text-base">{option}</span>
    </motion.button>
  );
};

export default AnswerOption;
