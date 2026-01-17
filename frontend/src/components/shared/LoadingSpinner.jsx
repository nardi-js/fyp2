import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 md:w-16 md:h-16 animate-spin text-teal-500 mx-auto mb-4" />
        <p className="text-slate-500 text-sm md:text-base">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
