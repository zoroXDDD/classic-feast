// 使用瀏覽器原生 Web Audio API 合成國風遊戲簡易音效
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// 輕脆木魚／竹簡點擊聲
export function playClickSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.06);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.06);
}

// 蓋印章「啪！」的頓挫音效
export function playStampSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(160, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.12);
  gain.gain.setValueAtTime(0.35, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.12);
}

// 答對／完美出鍋（古風五聲音階上揚和弦）
export function playSuccessSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const startTime = ctx.currentTime + i * 0.08;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.18, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.45);
  });
}

// 失敗滑音
export function playFailSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(240, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.25);
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.25);
}

// --- 背景音樂（BGM）：古風五聲音階緩慢撥弦 ---
let bgmTimer: number | null = null;
let bgmStep = 0;

// C 宮調五聲音階頻率（低沉溫潤，模擬古琴/古箏）
const PENTATONIC_SCALE = [
  261.63, // C4 (宮)
  293.66, // D4 (商)
  329.63, // E4 (角)
  392.00, // G4 (徵)
  440.00, // A4 (羽)
  523.25, // C5 (高音宮)
];

// 預設的悠揚旋律序列（-1 代表留白休止符）
const MELODY_PATTERN = [
  0, -1, 2, 3, -1, 4, 3, -1,
  2, -1, 1, 0, -1, -1, 3, -1,
  4, -1, 5, 4, -1, 3, 2, -1,
  1, 2, 0, -1, -1, -1, -1, -1
];

function playPluckNote(freq: number, volume = 0.04) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // 使用正弦波混合輕微衰減，聽起來像溫潤的古琴餘韻
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.04); // 輕柔起音
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2); // 悠長尾音

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 2.3);
}

export function startBgm() {
  if (bgmTimer !== null) return; // 避免重複啟動
  getCtx(); // 喚醒 AudioContext

  bgmTimer = window.setInterval(() => {
    const noteIdx = MELODY_PATTERN[bgmStep % MELODY_PATTERN.length];
    if (noteIdx !== -1) {
      playPluckNote(PENTATONIC_SCALE[noteIdx], 0.045);
      // 偶爾疊加一個低八度的伴奏根音，讓空間感更厚實
      if (bgmStep % 8 === 0) {
        playPluckNote(PENTATONIC_SCALE[0] / 2, 0.03);
      }
    }
    bgmStep++;
  }, 650); // 每 0.65 秒一拍，節奏舒緩不搶戲
}

export function stopBgm() {
  if (bgmTimer !== null) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}