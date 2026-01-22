import { Code, CheckCircle, Play } from "lucide-react";

const CodingChallenge = ({
  content,
  answer,
  language,
  onLanguageChange,
  onAnswerChange,
  onRun,
  runResult,
  isRunning,
  canSubmit,
  onSubmit,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Code className="w-5 h-5 md:w-6 md:h-6 text-game-purple" />
        <h2 className="text-xl md:text-2xl font-bold">Coding Challenge</h2>
      </div>

      <div className="bg-white/90 p-4 md:p-6 rounded-lg border border-slate-200 border-l-4 border-l-game-cyan shadow-sm">
        <h3 className="font-semibold mb-3 text-base md:text-lg">Task:</h3>
        <p className="text-sm md:text-base text-slate-700">{content.prompt}</p>
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 rounded-xl opacity-70 group-hover:opacity-90 transition duration-700 group-hover:duration-200"></div>
        <div className="relative bg-slate-950/90 p-4 rounded-xl shadow-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-2 border-b border-white/10 pb-2">
            <span className="text-xs text-gray-500 font-mono">
              {language === "python" ? "Solution.py" : "Solution.jsx"}
            </span>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-slate-900 text-slate-200 text-xs border border-slate-700 rounded-md px-2 py-1"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
            </select>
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

      {runResult && (
        <div className="rounded-xl border border-slate-200 bg-white/80 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">
              Test Results
            </p>
            <span
              className={`text-xs font-bold uppercase ${
                runResult.passed ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {runResult.passed ? "All Passed" : "Some Failed"}
            </span>
          </div>
          <div className="mt-2 space-y-2">
            {runResult.results.map((item, idx) => (
              <div
                key={`${item.raw}-${idx}`}
                className="flex items-center justify-between text-xs text-slate-600"
              >
                <span>Case {idx + 1}</span>
                <span
                  className={`font-semibold ${
                    item.status === "passed"
                      ? "text-emerald-600"
                      : item.status === "skipped"
                      ? "text-slate-500"
                      : "text-rose-600"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className="w-full px-4 md:px-6 py-3 md:py-4 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 text-sm md:text-base disabled:opacity-60"
        >
          <Play className="w-4 h-4 md:w-5 md:h-5" />
          {isRunning ? "Running..." : "Run Tests"}
        </button>
        <button
          onClick={onSubmit}
          disabled={!canSubmit}
          className="w-full px-4 md:px-6 py-3 md:py-4 bg-gradient-to-r from-game-cyan to-game-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all flex items-center justify-center gap-2 text-sm md:text-base disabled:opacity-60 disabled:hover:shadow-none"
        >
          <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
          Submit
        </button>
      </div>
    </div>
  );
};

export default CodingChallenge;
