// Sound effects utility for gamification
// Using Web Audio API for lightweight, efficient sound effects

class SoundManager {
  constructor() {
    this.context = null;
    this.sounds = {};
    this.initialized = false;
    this.enabled = true;
  }

  // Initialize audio context on first user interaction
  init() {
    if (this.initialized) return;
    
    try {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
      
      // Generate sound effects
      this.generateSounds();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  // Generate simple sound effects using oscillators
  generateSounds() {
    // Navigation click - crispy mouse click sound (short & punchy)
    this.sounds.nav = () => {
      this.playTone(1200, 0.03, 'square', 0.25); // Sharp high click
      setTimeout(() => this.playTone(800, 0.02, 'square', 0.15), 15); // Quick low thud
    };
    
    // Primary button - satisfying claim/collect sound
    this.sounds.button = () => {
      this.playTone(880, 0.08, 'sine', 0.22); // A5
      setTimeout(() => this.playTone(1108.73, 0.1, 'sine', 0.2), 40); // C#6
      setTimeout(() => this.playTone(1318.51, 0.12, 'sine', 0.18), 70); // E6
    };
    
    // Secondary button - lighter click
    this.sounds.click = () => {
      this.playTone(1046.50, 0.06, 'sine', 0.18); // C6
      setTimeout(() => this.playTone(1318.51, 0.08, 'sine', 0.15), 30); // E6
    };
    
    // Settings/menu toggle - mechanical click
    this.sounds.toggle = () => {
      this.playTone(1500, 0.04, 'square', 0.2); // High click
      setTimeout(() => this.playTone(900, 0.06, 'square', 0.15), 20); // Low clack
    };
    
    // Logout/danger action - warning beep
    this.sounds.logout = () => {
      this.playTone(600, 0.08, 'triangle', 0.2); // Warning tone
      setTimeout(() => this.playTone(500, 0.1, 'triangle', 0.18), 60);
    };
    
    // Settings item - soft pop
    this.sounds.pop = () => {
      this.playTone(1100, 0.05, 'sine', 0.15);
      setTimeout(() => this.playTone(1400, 0.06, 'sine', 0.12), 25);
    };
    
    // Mobile menu - swoosh sound
    this.sounds.menu = () => {
      this.playTone(800, 0.05, 'sine', 0.18);
      setTimeout(() => this.playTone(1200, 0.08, 'sine', 0.16), 30);
      setTimeout(() => this.playTone(1500, 0.06, 'sine', 0.12), 60);
    };
    
    // Success sound - ascending victory tones
    this.sounds.success = () => {
      this.playTone(523.25, 0.1, 'sine', 0.2); // C5
      setTimeout(() => this.playTone(659.25, 0.1, 'sine', 0.2), 100); // E5
      setTimeout(() => this.playTone(783.99, 0.15, 'sine', 0.25), 200); // G5
    };
    
    // Error sound - descending alert
    this.sounds.error = () => {
      this.playTone(400, 0.1, 'square', 0.15);
      setTimeout(() => this.playTone(300, 0.15, 'square', 0.2), 100);
    };
  }

  // Play a tone with given frequency, duration, waveform, and volume
  playTone(frequency, duration, type = 'sine', volume = 0.15) {
    if (!this.initialized || !this.enabled || !this.context) return;
    
    try {
      const oscillator = this.context.createOscillator();
      const gainNode = this.context.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.context.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      // Create envelope for smoother sound
      gainNode.gain.setValueAtTime(0, this.context.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, this.context.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);
      
      oscillator.start(this.context.currentTime);
      oscillator.stop(this.context.currentTime + duration);
    } catch (e) {
      console.warn('Error playing sound:', e);
    }
  }

  // Play specific sound effect
  play(soundName) {
    if (!this.initialized) {
      this.init();
    }
    
    if (this.sounds[soundName] && this.enabled) {
      this.sounds[soundName]();
    }
  }

  // Toggle sound on/off
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // Set enabled state
  setEnabled(enabled) {
    this.enabled = enabled;
  }
}

// Export singleton instance
export const soundManager = new SoundManager();

// Hook for React components
export const useSoundEffect = () => {
  const playSound = (soundName) => {
    soundManager.play(soundName);
  };

  return { playSound, soundManager };
};
