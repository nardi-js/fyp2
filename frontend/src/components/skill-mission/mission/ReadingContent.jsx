import { BookOpen, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ReadingContent = ({ content, onComplete }) => {
  return (
    <div className="flex flex-col min-h-[420px] md:min-h-[520px]">
      <div className="flex items-center gap-3 mb-4">
        <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-game-cyan" />
        <h2 className="text-xl md:text-2xl font-bold">Reading Material</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="prose prose-slate prose-sm md:prose-base lg:prose-lg max-w-none text-slate-700 leading-relaxed">
        <ReactMarkdown
          components={{
            h1: ({node, ...props}) => <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4 mt-6" {...props} />,
            h2: ({node, ...props}) => <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 mt-5" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2 mt-4" {...props} />,
            p: ({node, ...props}) => <p className="mb-4 text-slate-700" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc list-inside mb-4 space-y-2 text-slate-700" {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-2 text-slate-700" {...props} />,
            li: ({node, ...props}) => <li className="text-slate-700" {...props} />,
            code: ({node, inline, ...props}) => 
              inline ? 
                <code className="bg-slate-100 px-2 py-1 rounded text-teal-700 text-sm" {...props} /> :
                <code className="block bg-slate-100 p-4 rounded-lg overflow-x-auto text-sm mb-4" {...props} />,
            blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-teal-300 pl-4 italic text-slate-500 my-4" {...props} />,
            strong: ({node, ...props}) => <strong className="font-bold text-slate-900" {...props} />,
            a: ({node, ...props}) => <a className="text-teal-600 hover:text-sky-600 transition-colors underline" {...props} />
          }}
        >
          {content}
        </ReactMarkdown>
        </div>
      </div>

      <button
        onClick={onComplete}
        className="w-full mt-6 px-4 md:px-6 py-3 md:py-4 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-teal-200/60 transition-all flex items-center justify-center gap-2 text-sm md:text-base text-white"
      >
        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
        I've Read This - Continue
      </button>
    </div>
  );
};

export default ReadingContent;
