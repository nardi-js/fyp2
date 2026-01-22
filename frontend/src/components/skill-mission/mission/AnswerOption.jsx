import { motion } from 'framer-motion';

const AnswerOption = ({ option, index, isSelected, isDisabled, onClick }) => {
  const isActive = isSelected && !isDisabled;

  return (
    <motion.button
      key={index}
      whileHover={{ scale: isDisabled ? 1 : 1.02 }}
      whileTap={{ scale: isDisabled ? 1 : 0.98 }}
      onClick={() => !isDisabled && onClick(option)}
      disabled={isDisabled}
      className={`relative w-full p-3 md:p-4 pl-6 md:pl-7 rounded-xl text-left transition-all border-2 backdrop-blur-sm ${
        isActive
          ? 'bg-gradient-to-r from-teal-500/25 via-sky-500/20 to-cyan-400/20 border-teal-500 shadow-[0_0_0_1px_rgba(20,184,166,0.35)]'
          : 'bg-white/85 border-slate-200 hover:bg-white hover:border-teal-300'
      } ${isDisabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'} before:absolute before:inset-0 before:rounded-xl before:bg-[linear-gradient(135deg,rgba(45,212,191,0.22)_25%,transparent_25%,transparent_50%,rgba(56,189,248,0.22)_50%,rgba(56,189,248,0.22)_75%,transparent_75%,transparent)] before:bg-[length:14px_14px] before:opacity-55 before:pointer-events-none`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-3 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full ${
          isActive ? 'bg-teal-500' : 'bg-teal-300'
        }`}
      />
      <span className="text-sm md:text-base">{option}</span>
    </motion.button>
  );
};

export default AnswerOption;
