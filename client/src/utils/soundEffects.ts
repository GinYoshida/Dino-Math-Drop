// Web Audio API based sound effects - no external files needed

export const playSuccessSound = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const now = audioContext.currentTime;
  
  const osc1 = audioContext.createOscillator();
  const osc2 = audioContext.createOscillator();
  const gain = audioContext.createGain();
  
  osc1.frequency.setValueAtTime(523, now); // C5
  osc1.frequency.setValueAtTime(659, now + 0.1); // E5
  
  osc2.frequency.setValueAtTime(659, now); // E5
  osc2.frequency.setValueAtTime(784, now + 0.1); // G5
  
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
  
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioContext.destination);
  
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.2);
  osc2.stop(now + 0.2);
};

export const playErrorSound = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const now = audioContext.currentTime;
  
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  
  osc.frequency.setValueAtTime(440, now); // A4
  osc.frequency.setValueAtTime(330, now + 0.1); // E4
  
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
  
  osc.connect(gain);
  gain.connect(audioContext.destination);
  
  osc.start(now);
  osc.stop(now + 0.15);
};

export const playGainLifeSound = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const now = audioContext.currentTime;
  
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  
  osc.frequency.setValueAtTime(587, now); // D5
  
  gain.gain.setValueAtTime(0.25, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  
  osc.connect(gain);
  gain.connect(audioContext.destination);
  
  osc.start(now);
  osc.stop(now + 0.1);
};

export const playLoseLifeSound = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const now = audioContext.currentTime;
  
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  
  osc.frequency.setValueAtTime(293, now); // D4
  
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
  
  osc.connect(gain);
  gain.connect(audioContext.destination);
  
  osc.start(now);
  osc.stop(now + 0.12);
};
