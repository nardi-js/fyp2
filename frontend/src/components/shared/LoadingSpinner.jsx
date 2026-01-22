import { Sparkles } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...', size = 'md' }) => {
  const ringSize =
    size === 'large' ? 'w-24 h-24 md:w-28 md:h-28' : 'w-20 h-20 md:w-24 md:h-24';
  const gemSize =
    size === 'large' ? 'w-10 h-10 md:w-12 md:h-12' : 'w-8 h-8 md:w-10 md:h-10';
  const iconSize =
    size === 'large' ? 'w-5 h-5 md:w-6 md:h-6' : 'w-4 h-4 md:w-5 md:h-5';

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50 flex items-center justify-center">
      <div className="text-center">
        <div className={`relative ${ringSize} mx-auto mb-4`}>
          <div className="absolute inset-0 rounded-full border-4 border-teal-200/70 border-t-teal-500 animate-spin" />
          <div
            className="absolute inset-2 rounded-full border-2 border-amber-200/70 border-b-amber-500 animate-spin"
            style={{ animationDuration: '1.6s' }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div
                className={`${gemSize} rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 rotate-45 shadow-lg animate-pulse`}
              />
              <Sparkles
                className={`absolute inset-0 m-auto text-white ${iconSize}`}
              />
            </div>
          </div>
          <div className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-teal-500 shadow-md animate-ping" />
          <div
            className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-amber-500 shadow-md animate-ping"
            style={{ animationDelay: '0.2s' }}
          />
        </div>
        <p className="text-slate-600 text-sm md:text-base font-medium">
          {message}
        </p>
        <p className="text-xs text-slate-500 mt-1">Forging your quest...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
