// Сигнали (WebAudio, тихі) і озвучення повідомлень голосом браузера (SpeechSynthesis, увімкнено за замовчуванням).
let ctx = null;
export const audioPrefs = { sounds: true, speak: true, toasts: false };

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* без звуку */ }
  primeSpeech();
}

// Браузери дозволяють голос лише після жесту користувача: «будимо» синтезатор першим дотиком.
let primed = false;
function primeSpeech() {
  if (primed || !('speechSynthesis' in window)) return;
  primed = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); } catch { /* ігноруємо */ }
}

function ukVoice() {
  const vs = window.speechSynthesis.getVoices();
  return vs.find(v => v.lang === 'uk-UA') || vs.find(v => v.lang && v.lang.startsWith('uk')) || null;
}

function tone(freq, start, dur, vol = 0.06, type = 'sine') {
  if (!ctx || ctx.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

export const SIGNALS = {
  success: { title: 'Успіх', play: () => { tone(660, 0, 0.18); tone(880, 0.14, 0.28); }, haptic: [30] },
  successQuiet: { title: 'Успіх (тихий)', play: () => tone(740, 0, 0.2, 0.03), haptic: null },
  problem: { title: 'Проблема', play: () => { tone(220, 0, 0.18, 0.07); tone(196, 0.22, 0.3, 0.07); }, haptic: [80, 60, 80] },
  finish: { title: 'Завершення', play: () => { tone(523, 0, 0.7, 0.04); tone(659, 0, 0.7, 0.04); tone(784, 0, 0.7, 0.04); }, haptic: [200] },
  vibrate: { title: 'Проблема (лише вібрація)', play: () => {}, haptic: [80, 60, 80] },
  pulse: { title: 'Пульс очікування', play: () => tone(520, 0, 0.12, 0.03), haptic: null },
};

/** speakerOnly=true — сеанс без навушників: у динамік нічого, лише вібрація. */
export function playSignal(name, speakerMuted, log) {
  const s = SIGNALS[name];
  const vib = () => { try { if (s.haptic && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(s.haptic); } catch { /* ігноруємо */ } };
  if (speakerMuted) {
    vib();
    if (s.haptic) log(`🔕 ${s.title} (без навушників — лише вібрація)`);
    return;
  }
  if (audioPrefs.sounds && name !== 'vibrate') s.play();
  vib();
  log(`🔔 ${s.title}`);
}

let pendingSpeech = 0;
/** Назва українського голосу або '' (для підказки в Налаштуваннях). */
export function voiceName() {
  try { return ukVoice()?.name || ''; } catch { return ''; }
}

export function speak(text, force = false) {
  if ((!audioPrefs.speak && !force) || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  const go = () => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'uk-UA';
      const v = ukVoice(); if (v) u.voice = v;
      u.rate = 1; u.volume = 1;
      u.onerror = (e) => { if (e.error && e.error !== 'canceled' && e.error !== 'interrupted') console.warn('Озвучення:', e.error); };
      synth.resume();
      synth.speak(u);
    } catch { /* ігноруємо */ }
  };
  try {
    // Chrome губить фразу, якщо speak() іде одразу після cancel(): даємо синтезатору мить.
    if (synth.speaking || synth.pending) synth.cancel();
    clearTimeout(pendingSpeech);
    if (!synth.getVoices().length) {
      // Голоси ще вантажаться (перший виклик): чекаємо їх, але не довше 600 мс.
      let done = false;
      const fire = () => { if (!done) { done = true; go(); } };
      synth.addEventListener('voiceschanged', fire, { once: true });
      pendingSpeech = setTimeout(fire, 600);
    } else {
      pendingSpeech = setTimeout(go, 80);
    }
  } catch { /* ігноруємо */ }
}
export function stopSpeech() { try { window.speechSynthesis?.cancel(); } catch { /* ігноруємо */ } }
