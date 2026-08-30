/**
 * Web Audio API Sound Generator for WebRTC Calling
 * Creates instant, zero-latency WhatsApp-like audio effects
 */

let audioCtx = null;
let activeLoopInterval = null;
let activeGainNodes = [];

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a synthesized dual-tone burst
 */
function playTone(freq1, freq2, duration = 0.4, type = 'sine', volume = 0.15) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.exponentialRampToValueAtTime(volume, now + 0.05);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

  const osc1 = ctx.createOscillator();
  osc1.type = type;
  osc1.frequency.setValueAtTime(freq1, now);

  let osc2 = null;
  if (freq2) {
    osc2 = ctx.createOscillator();
    osc2.type = type;
    osc2.frequency.setValueAtTime(freq2, now);
    osc2.connect(gainNode);
    osc2.start(now);
    osc2.stop(now + duration);
  }

  osc1.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc1.start(now);
  osc1.stop(now + duration);

  activeGainNodes.push(gainNode);
}

/**
 * Play WhatsApp-style outgoing ringback tone (dialing tone)
 */
export function playOutgoingRinging() {
  stopSoundEffects();
  const ctx = getAudioContext();
  if (!ctx) return;

  const playPulse = () => {
    // Standard ringback tone: 400Hz + 450Hz dual tone
    playTone(400, 450, 0.9, 'sine', 0.12);
  };

  playPulse();
  activeLoopInterval = setInterval(playPulse, 2800);
}

/**
 * Play WhatsApp-style melodic incoming ringtone
 */
export function playIncomingRingtone() {
  stopSoundEffects();
  const ctx = getAudioContext();
  if (!ctx) return;

  const playMelody = () => {
    const notes = [
      { f: 587.33, d: 0.18, delay: 0 },     // D5
      { f: 880.00, d: 0.22, delay: 0.18 },  // A5
      { f: 659.25, d: 0.20, delay: 0.40 },  // E5
      { f: 987.77, d: 0.35, delay: 0.60 },  // B5
      { f: 880.00, d: 0.25, delay: 1.00 },  // A5
      { f: 1174.66, d: 0.45, delay: 1.25 }, // D6
    ];

    notes.forEach((n) => {
      setTimeout(() => {
        playTone(n.f, null, n.d, 'sine', 0.22);
      }, n.delay * 1000);
    });
  };

  playMelody();
  activeLoopInterval = setInterval(playMelody, 2600);
}

/**
 * Play affirmative chime when call is connected
 */
export function playCallConnected() {
  stopSoundEffects();
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(523.25, 659.25, 0.25, 'sine', 0.18); // C5 + E5
  setTimeout(() => {
    playTone(783.99, 1046.50, 0.35, 'sine', 0.18); // G5 + C6
  }, 180);
}

/**
 * Play call ended tone
 */
export function playCallEnded() {
  stopSoundEffects();
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(440, null, 0.18, 'sine', 0.16);
  setTimeout(() => {
    playTone(330, null, 0.3, 'sine', 0.16);
  }, 160);
}

/**
 * Stop all active ringtones and clear intervals
 */
export function stopSoundEffects() {
  if (activeLoopInterval) {
    clearInterval(activeLoopInterval);
    activeLoopInterval = null;
  }

  activeGainNodes.forEach((gain) => {
    try {
      gain.gain.setValueAtTime(0, audioCtx?.currentTime || 0);
    } catch {}
  });
  activeGainNodes = [];
}
