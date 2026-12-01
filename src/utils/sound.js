// Lightweight WebAudio sound controller (zero lag, starts only on user interaction)
let audioCtx = null;
let masterGain = null;
let loopTimer = null;
let soundEnabled = false;
let chordStep = 0;

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

const CHORDS = [
  [53, 57, 60, 64], // Fmaj7
  [55, 59, 62, 67], // G
  [52, 55, 59, 64], // Em7
  [57, 60, 64, 67]  // Am7
];

function ensureAudio() {
  if (audioCtx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(audioCtx.destination);
  return true;
}

function playSoftNote(freq, start, vol = 0.04, duration = 1.8) {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function scheduleSoftChord() {
  if (!audioCtx || !soundEnabled || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime + 0.05;
  const chord = CHORDS[chordStep++ % CHORDS.length];
  chord.forEach((midi, idx) => {
    playSoftNote(mtof(midi + 12), now + idx * 0.45, 0.025, 2.2);
  });
}

export function setSoundEnabled(on) {
  soundEnabled = on;
  if (on) {
    if (!ensureAudio()) {
      soundEnabled = false;
      return false;
    }
    audioCtx.resume();
    masterGain.gain.setTargetAtTime(0.5, audioCtx.currentTime, 0.4);
    if (!loopTimer) {
      scheduleSoftChord();
      loopTimer = setInterval(scheduleSoftChord, 3800);
    }
  } else if (audioCtx) {
    masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
  }
  return soundEnabled;
}

export function playChime(notes = [72, 76, 79, 84]) {
  if (!audioCtx || !soundEnabled || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime;
  notes.forEach((m, i) => {
    playSoftNote(mtof(m), now + i * 0.075, 0.055, 1.5);
  });
}
