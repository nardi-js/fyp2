import { Code, CheckCircle, Lightbulb, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

const CodingChallenge = ({ content, answer, onAnswerChange, onSubmit }) => {
  const [showHints, setShowHints] = useState(false);
  const [revealedHints, setRevealedHints] = useState([]);

  const hints = content.hints || [
    "Think about the data structure you need",
    "Consider using array methods or loops",
    "Check your syntax and variable names",
  ];

  const toggleHint = (index) => {
    if (revealedHints.includes(index)) {
      setRevealedHints(revealedHints.filter((i) => i !== index));
    } else {
      setRevealedHints([...revealedHints, index]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Code className="w-5 h-5 md:w-6 md:h-6 text-game-purple" />
        <h2 className="text-xl md:text-2xl font-bold">Coding Challenge</h2>
      </div>

      <div className="bg-white/5 p-4 md:p-6 rounded-lg border border-white/10 border-l-4 border-l-game-cyan">
        <h3 className="font-semibold mb-3 text-base md:text-lg">Task:</h3>
        <p className="text-sm md:text-base text-gray-300">{content.prompt}</p>
      </div>

      {/* Hint Section */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg overflow-hidden">
        <button
          onClick={() => setShowHints(!showHints)}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-yellow-500/20 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            <span className="font-semibold text-yellow-300">Need a hint?</span>
          </div>
          <span className="text-xs text-yellow-400">
            {showHints ? "Hide hints" : `${hints.length} hints available`}
          </span>
        </button>

        {showHints && (
          <div className="px-4 pb-4 space-y-2">
            {hints.map((hint, index) => (
              <div
                key={index}
                className="bg-black/20 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => toggleHint(index)}
                  className="w-full px-3 py-2 flex items-center justify-between hover:bg-black/30 transition-colors"
                >
                  <span className="text-sm font-medium text-yellow-200">
                    Hint #{index + 1}
                  </span>
                  {revealedHints.includes(index) ? (
                    <EyeOff className="w-4 h-4 text-yellow-400" />
                  ) : (
                    <Eye className="w-4 h-4 text-yellow-400" />
                  )}
                </button>
                {revealedHints.includes(index) && (
                  <div className="px-3 pb-3">
                    <p className="text-sm text-yellow-100/80">{hint}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-game-cyan to-game-purple rounded-xl opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative bg-[#1e1e1e] p-4 rounded-xl shadow-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2 border-b border-white/10 pb-2">
            <span className="text-xs text-gray-500 font-mono">
              Solution.jsx
            </span>
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
            </div>
          </div>
          <textarea
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder="// Write your code here...\n// Use hints if you need help!"
            className="w-full h-48 md:h-64 p-3 md:p-4 bg-black/50 focus:outline-none text-green-400 font-mono text-xs md:text-sm resize-none leading-relaxed"
            spellCheck="false"
          />
        </div>
      </div>

      {content.testCases && content.testCases.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-bold text-xs md:text-sm text-gray-400 uppercase tracking-wider">
            Test Cases:
          </h4>
          <div className="space-y-2">
            {content.testCases.map((test, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-xs md:text-sm text-gray-400 bg-white/5 p-2 rounded"
              >
                <div className="w-4 h-4 rounded-full border-2 border-gray-600"></div>
                <code className="font-mono">{test}</code>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={onSubmit}
        className="w-full px-4 md:px-6 py-3 md:py-4 bg-gradient-to-r from-game-cyan to-game-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all flex items-center justify-center gap-2 text-sm md:text-base"
      >
        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
        Run Code & Submit
      </button>
    </div>
  );
};

export default CodingChallenge;
