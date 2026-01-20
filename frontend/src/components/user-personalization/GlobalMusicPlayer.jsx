import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Music, Play, Pause, ChevronUp } from 'lucide-react';
import { useMusic } from '../../context/user-personalization/MusicContext';

const GlobalMusicPlayer = () => {
  const { isPlaying, isMuted, volume, toggle, toggleMute, changeVolume, changeTrack, currentTrack } = useMusic();
  const [showPlayer, setShowPlayer] = useState(false);

  const tracks = [
    { name: 'Swordland (Epic)', src: '/music/swordland.mp3' },
    { name: 'Adventure Theme', src: '/music/adventure.mp3' },
    { name: 'Battle Music', src: '/music/battle.mp3' },
    { name: 'Victory Fanfare', src: '/music/victory.mp3' },
  ];

  const currentTrackName = tracks.find(t => t.src === currentTrack)?.name || 'Unknown Track';

  return (
    <>
      {/* Floating Music Button */}
      <motion.button
        onClick={() => setShowPlayer(!showPlayer)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-blue-500 to-sky-400 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/50 hover:scale-110 transition-transform"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <Music className="w-6 h-6 text-white" />
        {isPlaying && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-white/50"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
      </motion.button>

      {/* Music Player Panel */}
      <AnimatePresence>
        {showPlayer && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-80 bg-white/95 backdrop-blur-lg border border-sky-200/70 rounded-xl p-4 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 bg-sky-50 border border-sky-200/70 rounded-lg px-3 py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-sky-400 rounded-lg flex items-center justify-center">
                  <Music className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 truncate max-w-[180px]">
                    {currentTrackName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isPlaying ? '♪ Now Playing' : 'Paused'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPlayer(false)}
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <ChevronUp className="w-5 h-5 rotate-180" />
              </button>
            </div>

            {/* Play/Pause Button */}
            <div className="flex justify-center mb-4">
              <motion.button
                onClick={toggle}
                className="w-16 h-16 bg-gradient-to-r from-blue-500 to-sky-400 rounded-full flex items-center justify-center hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 text-white" />
                ) : (
                  <Play className="w-7 h-7 text-white ml-1" />
                )}
              </motion.button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-3 mb-4 bg-white border border-slate-200 rounded-lg px-3 py-2">
              <button
                onClick={toggleMute}
                className="p-2 text-slate-500 hover:text-slate-800 transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => changeVolume(parseFloat(e.target.value))}
                className="flex-1 h-2 bg-slate-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-blue-500 [&::-webkit-slider-thumb]:to-sky-400 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <span className="text-xs text-slate-500 w-8">{Math.round(volume * 100)}%</span>
            </div>

            {/* Track List */}
            <div className="border-t border-white/10 pt-4">
              <p className="text-xs text-slate-500 mb-2">Select Track</p>
              <div className="space-y-1 max-h-40 overflow-y-auto bg-slate-50 border border-slate-200 rounded-lg p-2">
                {tracks.map((track) => (
                  <button
                    key={track.src}
                    onClick={() => changeTrack(track.src)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                      currentTrack === track.src
                        ? 'bg-sky-100 text-slate-800 border border-sky-300'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    {currentTrack === track.src && isPlaying && (
                      <span className="text-sky-500">♪</span>
                    )}
                    <span className={currentTrack === track.src ? 'ml-0' : 'ml-5'}>
                      {track.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tip */}
            <p className="text-xs text-slate-400 mt-3 text-center">
              Music plays automatically on interaction
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GlobalMusicPlayer;
