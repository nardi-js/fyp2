import { motion } from 'framer-motion';

const AnswerOption = ({ option, index, isSelected, isDisabled, onClick }) => {
  return (
    <motion.button
      key={index}
      whileHover={{ scale: isDisabled ? 1 : 1.02 }}
      whileTap={{ scale: isDisabled ? 1 : 0.98 }}
      onClick={() => !isDisabled && onClick(option)}
      disabled={isDisabled}
      className={`w-full p-3 md:p-4 rounded-lg text-left transition-all border-2 ${
        isSelected
          ? 'bg-game-purple/30 border-game-purple'
          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
      } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span className="text-sm md:text-base">{option}</span>
    </motion.button>
  );
};

export default AnswerOption;
