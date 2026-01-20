import { PenTool, CheckCircle } from 'lucide-react';

const WritingPrompt = ({ content, answer, onAnswerChange, onSubmit }) => {
  const wordCount = answer ? answer.trim().split(/\s+/).filter(w => w.length > 0).length : 0;
  const minWords = content.minWords || 50;
  const progress = Math.min((wordCount / minWords) * 100, 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <PenTool className="w-5 h-5 md:w-6 md:h-6 text-game-pink" />
        <h2 className="text-xl md:text-2xl font-bold">Writing Exercise</h2>
      </div>

      <div className="bg-white/5 p-4 md:p-6 rounded-lg border border-white/10">
        <h3 className="font-semibold mb-3 text-base md:text-lg">{content.prompt}</h3>
        {content.guidelines && (
          <div className="mt-4 p-3 md:p-4 bg-game-pink/10 rounded-lg border border-game-pink/30">
            <p className="text-xs md:text-sm text-game-pink font-semibold mb-2">📝 Guidelines:</p>
            <ul className="text-xs md:text-sm text-gray-400 space-y-1 list-disc list-inside">
              {content.guidelines.map((guideline, index) => (
                <li key={index}>{guideline}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-slate-600">
            Your Response
          </label>
          <div className="flex items-center gap-2">
            <span className={`text-xs md:text-sm font-semibold ${
              wordCount >= minWords ? 'text-green-400' : 'text-gray-400'
            }`}>
              {wordCount} / {minWords} words
            </span>
          </div>
        </div>
        
        <div className="w-full bg-white/10 rounded-full h-2 mb-3">
          <div
            className={`h-2 rounded-full transition-all ${
              progress >= 100 ? 'bg-green-500' : 'bg-gradient-to-r from-game-pink to-game-purple'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <textarea
          value={answer || ''}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder="Write your response here..."
          className="w-full h-48 md:h-64 p-3 md:p-4 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-game-pink focus:ring-2 focus:ring-game-pink/20 transition-colors text-xs md:text-sm text-slate-800 placeholder:text-slate-400 shadow-sm resize-none"
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={wordCount < minWords}
        className={`w-full px-4 md:px-6 py-3 md:py-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 text-sm md:text-base ${
          wordCount >= minWords
            ? 'bg-gradient-to-r from-game-pink to-game-purple hover:shadow-lg hover:shadow-game-pink/50'
            : 'bg-gray-700 cursor-not-allowed opacity-50'
        }`}
      >
        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
        {wordCount >= minWords ? 'Submit Response' : `Write ${minWords - wordCount} more words`}
      </button>
    </div>
  );
};

export default WritingPrompt;
