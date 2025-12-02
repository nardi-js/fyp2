import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Music, SkipForward, SkipBack, Play, Pause } from 'lucide-react';

const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.3);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [showPlayer, setShowPlayer] = useState(false);
  const audioRef = useRef(null);

  // Default game music tracks (you can add your own mp3 files to public/music/)
  const tracks = [
    { name: 'Adventure Theme', src: '/music/adventure.mp3' },
    { name: 'Battle Music', src: '/music/battle.mp3' },
    { name: 'Victory Fanfare', src: '/music/victory.mp3' },
  ];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          // Autoplay blocked, user needs to interact first
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % tracks.length);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={tracks[currentTrack]?.src}
        onEnded={handleTrackEnd}
        loop={tracks.length === 1}
      />
      
      {/* Floating Music Button */}
      <button
        onClick={() => setShowPlayer(!showPlayer)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-game-purple to-game-pink rounded-full flex items-center justify-center shadow-lg shadow-game-purple/50 hover:scale-110 transition-transform"
      >
        <Music className="w-6 h-6 text-white" />
      </button>

      {/* Music Player Panel */}
      {showPlayer && (
        <div className="fixed bottom-24 right-6 z-50 w-72 bg-game-dark/95 backdrop-blur-lg border border-game-purple/30 rounded-xl p-4 shadow-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-game-purple to-game-pink rounded-lg flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {tracks[currentTrack]?.name || 'No Track'}
              </p>
              <p className="text-xs text-gray-400">Game Music</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <button
              onClick={prevTrack}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={togglePlay}
              className="w-12 h-12 bg-gradient-to-r from-game-purple to-game-pink rounded-full flex items-center justify-center hover:shadow-lg hover:shadow-game-purple/50 transition-all"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>
            <button
              onClick={nextTrack}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleMute}
              className="p-1 text-gray-400 hover:text-white transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className="flex-1 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-game-purple [&::-webkit-slider-thumb]:rounded-full"
            />
          </div>

          {/* Track List */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-gray-400 mb-2">Tracks</p>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {tracks.map((track, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setCurrentTrack(index);
                    setIsPlaying(true);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    currentTrack === index
                      ? 'bg-game-purple/30 text-white'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {track.name}
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <p className="text-xs text-gray-500 mt-3 text-center">
            Add MP3 files to /public/music/
          </p>
        </div>
      )}
    </>
  );
};

export default MusicPlayer;
