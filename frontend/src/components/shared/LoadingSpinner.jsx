import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 md:w-16 md:h-16 animate-spin text-game-purple mx-auto mb-4" />
        <p className="text-gray-400 text-sm md:text-base">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
