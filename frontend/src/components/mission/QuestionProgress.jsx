import { motion } from 'framer-motion';

const QuestionProgress = ({ currentIndex, total, correctAnswers, answers }) => {
  return (
    <div className="mb-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-2">
        <div className="flex items-center gap-2 md:gap-4">
          <span className="text-xs md:text-sm text-gray-400">
            Question {currentIndex + 1} of {total}
          </span>
          <span className="text-xs md:text-sm text-green-400 font-semibold">
            Score: {correctAnswers}/{total}
          </span>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: total }).map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full ${
                idx === currentIndex
                  ? 'bg-game-purple'
                  : answers[idx]
                  ? 'bg-green-500'
                  : 'bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>
      <div className="w-full bg-white/10 rounded-full h-2">
        <div
          className="bg-gradient-to-r from-game-purple to-game-pink h-2 rounded-full transition-all"
          style={{ width: `${(Object.keys(answers).length / total) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default QuestionProgress;
