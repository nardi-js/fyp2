import { createContext, useContext, useRef, useState, useEffect } from 'react';

const MusicContext = createContext();

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within MusicProvider');
  }
  return context;
};

export const MusicProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Start muted to avoid autoplay warnings
  const [volume, setVolume] = useState(0.3);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [currentTrack, setCurrentTrack] = useState('/music/swordland.mp3');
  const [isSuppressed, setIsSuppressed] = useState(false);

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentTrack);
      audioRef.current.loop = true;
      audioRef.current.volume = volume;
      audioRef.current.muted = true; // Start muted to prevent autoplay warnings
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Update track when changed
  useEffect(() => {
    if (audioRef.current) {
      const wasPlaying = isPlaying;
      audioRef.current.pause();
      audioRef.current.src = currentTrack;
      audioRef.current.load();
      if (wasPlaying && hasInteracted) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentTrack]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Handle mute changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Suppress playback on restricted routes (e.g. admin)
  useEffect(() => {
    if (!audioRef.current) return;
    if (isSuppressed) {
      audioRef.current.pause();
      audioRef.current.muted = true;
      setIsMuted(true);
      setIsPlaying(false);
    }
  }, [isSuppressed]);

  // Auto-play on first user interaction
  useEffect(() => {
    const handleFirstInteraction = async () => {
      if (!hasInteracted && !isSuppressed) {
        setHasInteracted(true);
        if (audioRef.current) {
          try {
            // Unmute and play on first interaction
            audioRef.current.muted = false;
            setIsMuted(false);
            await audioRef.current.play();
            setIsPlaying(true);
          } catch (err) {
            // Silently handle autoplay failure - user can manually play later
            setIsPlaying(false);
          }
        }
      }
    };

    // Listen for specific user interactions that allow audio
    const events = ['click', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach(event => {
      document.addEventListener(event, handleFirstInteraction, { once: true, passive: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleFirstInteraction);
      });
    };
  }, [hasInteracted]);

  const play = async () => {
    if (audioRef.current && !isSuppressed) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        setHasInteracted(true);
      } catch (err) {
        // Silently handle play failure
        setIsPlaying(false);
      }
    }
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggle = () => {
    if (isSuppressed) return;
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const changeTrack = (trackSrc) => {
    setCurrentTrack(trackSrc);
  };

  const changeVolume = (newVolume) => {
    setVolume(newVolume);
  };

  return (
    <MusicContext.Provider value={{
      isPlaying,
      isMuted,
      volume,
      hasInteracted,
      currentTrack,
      isSuppressed,
      play,
      pause,
      toggle,
      toggleMute,
      changeTrack,
      changeVolume,
      setSuppressed: setIsSuppressed
    }}>
      {children}
    </MusicContext.Provider>
  );
};
