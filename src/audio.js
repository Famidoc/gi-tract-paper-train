// 陽光繪本玩具箱配樂與擬聲音效系統（即時網頁互動播放 ＋ OfflineAudioContext 離線無損輸出）
import {
  ToyboxMusicPlayer,
  renderToyboxScoreOffline,
  scheduleGlockenspiel,
  scheduleWoodPerc,
  midiToHz,
} from './toybox-music.js';
import { STATIONS } from './stations.js';

// C 大調 112 BPM 陽光玩具進行曲（8 小節循環，含微 Swing 搖擺感）
// C4=60, D4=62, E4=64, F4=65, G4=67, A4=69, B4=71, C5=72, D5=74, E5=76, F5=77, G5=79, A5=81
const C_CHORD = [60, 64, 67, 72];
const G_CHORD = [59, 62, 67, 71];
const AM_CHORD = [57, 60, 64, 69];
const F_CHORD = [53, 57, 60, 65];
const DM_CHORD = [50, 57, 60, 65];
const G7_CHORD = [55, 59, 62, 65];

const STD_PERC = [
  [0, 'wood', 0.042],
  [0.5, 'shaker', 0.03],
  [1, 'shaker', 0.036],
  [1.5, 'shaker', 0.026],
  [2, 'wood', 0.038],
  [2.5, 'shaker', 0.03],
  [3, 'shaker', 0.036],
  [3.5, 'shaker', 0.028],
];

const SCORE_BARS = [
  // Bar 1: C
  {
    beats: 4,
    bass: [[0, 48, 0.22], [1, 55, 0.16], [2, 48, 0.21], [3, 52, 0.17]],
    ukulele: [[0.5, C_CHORD, 0.08], [1.5, C_CHORD, 0.075], [2.5, C_CHORD, 0.08], [3.5, C_CHORD, 0.075]],
    marimba: [[0, 72, 0.25], [0.5, 76, 0.22], [1, 79, 0.26], [2, 76, 0.23], [2.5, 79, 0.24], [3, 84, 0.26]],
    glock: [[0, 84, 0.09], [2, 88, 0.08]],
    perc: STD_PERC,
  },
  // Bar 2: G/B
  {
    beats: 4,
    bass: [[0, 47, 0.21], [1, 55, 0.16], [2, 43, 0.20], [3, 47, 0.17]],
    ukulele: [[0.5, G_CHORD, 0.08], [1.5, G_CHORD, 0.075], [2.5, G_CHORD, 0.08], [3.5, G_CHORD, 0.075]],
    marimba: [[0, 83, 0.24], [1, 79, 0.23], [1.5, 74, 0.21], [2, 79, 0.24], [3, 74, 0.22], [3.5, 76, 0.21]],
    glock: [],
    perc: STD_PERC,
  },
  // Bar 3: Am
  {
    beats: 4,
    bass: [[0, 45, 0.22], [1, 52, 0.16], [2, 45, 0.21], [3, 48, 0.17]],
    ukulele: [[0.5, AM_CHORD, 0.08], [1.5, AM_CHORD, 0.075], [2.5, AM_CHORD, 0.08], [3.5, AM_CHORD, 0.075]],
    marimba: [[0, 76, 0.25], [0.5, 81, 0.23], [1, 84, 0.26], [2, 81, 0.23], [2.5, 79, 0.22], [3, 76, 0.24]],
    glock: [[1, 88, 0.09]],
    perc: STD_PERC,
  },
  // Bar 4: F
  {
    beats: 4,
    bass: [[0, 41, 0.22], [1, 48, 0.16], [2, 41, 0.21], [3, 45, 0.17]],
    ukulele: [[0.5, F_CHORD, 0.08], [1.5, F_CHORD, 0.075], [2.5, F_CHORD, 0.08], [3.5, F_CHORD, 0.075]],
    marimba: [[0, 77, 0.25], [1, 74, 0.22], [1.5, 72, 0.21], [2, 74, 0.24], [3, 79, 0.25]],
    glock: [[3, 84, 0.085]],
    perc: STD_PERC,
  },
  // Bar 5: C/E
  {
    beats: 4,
    bass: [[0, 40, 0.21], [1, 48, 0.16], [2, 43, 0.20], [3, 48, 0.17]],
    ukulele: [[0.5, C_CHORD, 0.08], [1.5, C_CHORD, 0.075], [2.5, C_CHORD, 0.08], [3.5, C_CHORD, 0.075]],
    marimba: [[0, 79, 0.25], [0.5, 76, 0.22], [1, 72, 0.24], [2, 76, 0.23], [2.5, 79, 0.24], [3, 84, 0.26]],
    glock: [[0, 91, 0.08], [3, 88, 0.09]],
    perc: STD_PERC,
  },
  // Bar 6: F
  {
    beats: 4,
    bass: [[0, 41, 0.22], [1, 48, 0.16], [2, 53, 0.20], [3, 48, 0.17]],
    ukulele: [[0.5, F_CHORD, 0.08], [1.5, F_CHORD, 0.075], [2.5, F_CHORD, 0.08], [3.5, F_CHORD, 0.075]],
    marimba: [[0, 81, 0.25], [0.5, 84, 0.23], [1, 86, 0.26], [2, 84, 0.24], [3, 81, 0.23], [3.5, 79, 0.22]],
    glock: [],
    perc: STD_PERC,
  },
  // Bar 7: Dm7
  {
    beats: 4,
    bass: [[0, 38, 0.22], [1, 45, 0.16], [2, 50, 0.20], [3, 45, 0.17]],
    ukulele: [[0.5, DM_CHORD, 0.08], [1.5, DM_CHORD, 0.075], [2.5, DM_CHORD, 0.08], [3.5, DM_CHORD, 0.075]],
    marimba: [[0, 77, 0.25], [0.5, 76, 0.22], [1, 74, 0.24], [2, 76, 0.23], [2.5, 77, 0.24], [3, 79, 0.25]],
    glock: [[2, 89, 0.085]],
    perc: STD_PERC,
  },
  // Bar 8: G7 -> 歡樂回到 C
  {
    beats: 4,
    bass: [[0, 43, 0.22], [1, 47, 0.17], [2, 50, 0.19], [3, 43, 0.21]],
    ukulele: [[0.5, G7_CHORD, 0.085], [1.5, G7_CHORD, 0.08], [2.5, G7_CHORD, 0.085], [3.5, G7_CHORD, 0.08]],
    marimba: [[0, 74, 0.25], [1, 79, 0.24], [2, 76, 0.23], [2.5, 74, 0.22], [3, 72, 0.26]],
    glock: [[3, 84, 0.10], [3.5, 88, 0.09]],
    perc: [[0, 'wood', 0.046], [1, 'shaker', 0.036], [2, 'wood', 0.044], [3, 'wood', 0.05], [3.5, 'shaker', 0.04]],
  },
];

// 各站抵達時的閃亮鐘琴花彩（離線影片同步）
const STATION_FLOURISHES = STATIONS.map((s, idx) => ({
  t: Math.max(0.4, s.timeSec - 0.22),
  notes: idx === 6 ? [72, 76, 79, 84, 88, 96] : [72, 76, 79, 84],
  step: 0.06,
  vel: idx === 6 ? 0.14 : 0.11,
  pan: idx % 2 === 0 ? -0.18 : 0.18,
}));

const STATION_BELLS = [
  { t: 1.5, midi: 84, vel: 0.10, pan: -0.1, dur: 1.2 },
  { t: 36.1, midi: 88, vel: 0.11, pan: 0.1, dur: 1.3 },
  { t: 68.1, midi: 96, vel: 0.14, pan: 0, dur: 1.7 },
];

export const SCORE = {
  bpm: 112,
  gain: 0.62,
  dry: 0.88,
  wet: 0.24,
  reverbDuration: 1.25,
  swing: 0.04,
  seed: 2026,
  startOffset: 0.12,
  fadeIn: 0.35,
  fadeOut: 1.6,
  bars: SCORE_BARS,
  flourishes: STATION_FLOURISHES,
  bells: STATION_BELLS,
};

// 清亮可愛木質玩具火車雙音汽笛（C5 + G5 + 溫潤八度）
function scheduleToyWhistle(ctx, dest, when, { dur = 0.56, gain = 0.13, pan = -0.08 } = {}) {
  if (when < 0) return;
  const gOut = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1650, when);
  lp.Q.value = 0.8;

  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, when);
    lp.connect(p);
    p.connect(dest);
  } else {
    lp.connect(dest);
  }

  gOut.gain.setValueAtTime(0.0001, when);
  gOut.gain.linearRampToValueAtTime(gain, when + 0.045);
  gOut.gain.setValueAtTime(gain * 0.92, when + dur * 0.68);
  gOut.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  gOut.connect(lp);

  for (const [f, amp] of [[523.25, 0.68], [783.99, 0.44], [1046.5, 0.18]]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 0.97, when);
    osc.frequency.linearRampToValueAtTime(f, when + 0.05);
    osc.frequency.linearRampToValueAtTime(f * 1.005, when + dur * 0.8);
    const vg = ctx.createGain();
    vg.gain.value = amp;
    osc.connect(vg);
    vg.connect(gOut);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  }
}

// 輕快木頭玩具輪節奏
function scheduleToyWheel(ctx, dest, when, { gain = 0.036, pitch = 275, pan = 0 } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, when);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.58, when + 0.04);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(720, when);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gain, when + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.052);

  osc.connect(lp);
  lp.connect(g);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, when);
    g.connect(p);
    p.connect(dest);
  } else {
    g.connect(dest);
  }
  osc.start(when);
  osc.stop(when + 0.06);
}

// 活潑彈性泡泡聲（胃部冒泡 & 水滴交會）
function scheduleBubblePop(ctx, dest, when, { baseHz = 240, topRatio = 2.3, gain = 0.068, pan = 0 } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseHz, when);
  osc.frequency.exponentialRampToValueAtTime(baseHz * topRatio, when + 0.085);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gain, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);

  osc.connect(g);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, when);
    g.connect(p);
    p.connect(dest);
  } else {
    g.connect(dest);
  }
  osc.start(when);
  osc.stop(when + 0.125);
}

// 柔和食道滑音與大腸微風聲
function scheduleSoftBreeze(ctx, dest, when, { dur = 2.6, gain = 0.045, pan = 0, centerHz = 860 } = {}) {
  const sr = ctx.sampleRate;
  const len = Math.ceil(dur * sr);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let last = 0;
  let s = 2026;
  for (let i = 0; i < len; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const w = (s / 4294967296) * 2 - 1;
    last = (last + 0.06 * w) / 1.06;
    const u = i / len;
    const env = Math.sin(Math.PI * u);
    d[i] = last * 3.0 * env * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(centerHz, when);
  const g = ctx.createGain();
  g.gain.value = gain;

  src.connect(lp);
  lp.connect(g);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, when);
    g.connect(p);
    p.connect(dest);
  } else {
    g.connect(dest);
  }
  src.start(when);
}

// 益生菌可愛「啾啾」彈跳音
function scheduleProbioticChirp(ctx, dest, when, { baseHz = 520, gain = 0.055, pan = 0 } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseHz, when);
  osc.frequency.exponentialRampToValueAtTime(baseHz * 1.48, when + 0.06);
  osc.frequency.exponentialRampToValueAtTime(baseHz * 1.15, when + 0.11);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gain, when + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);

  osc.connect(g);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, when);
    g.connect(p);
    p.connect(dest);
  } else {
    g.connect(dest);
  }
  osc.start(when);
  osc.stop(when + 0.13);
}

// 終點站拉砲慶祝「砰！」＋彩紙灑落沙沙聲
function schedulePartyPopper(ctx, dest, when, { gain = 0.14, pan = 0 } = {}) {
  // 1. 彈性鼓點「砰！」
  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, when);
  osc.frequency.exponentialRampToValueAtTime(68, when + 0.14);
  og.gain.setValueAtTime(0.0001, when);
  og.gain.linearRampToValueAtTime(gain, when + 0.008);
  og.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
  osc.connect(og);
  og.connect(dest);
  osc.start(when);
  osc.stop(when + 0.2);

  // 2. 彩紙灑落輕脆沙沙聲
  const sr = ctx.sampleRate;
  const len = Math.ceil(0.65 * sr);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let s = 9001;
  for (let i = 0; i < len; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const u = i / len;
    const env = Math.pow(1 - u, 1.8);
    d[i] = ((s / 4294967296) * 2 - 1) * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2200, when);
  bp.Q.value = 0.9;
  const ng = ctx.createGain();
  ng.gain.value = gain * 0.42;
  src.connect(bp);
  bp.connect(ng);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, when);
    ng.connect(p);
    p.connect(dest);
  } else {
    ng.connect(dest);
  }
  src.start(when);
}

/** 離線合成整段歡樂玩具旅途音效軌 */
export async function renderAmbientOffline(durationSec, sampleRate = 48000, from = 0) {
  const start = Math.max(0, Number(from) || 0);
  const totalDur = start + Math.max(0.25, durationSec);
  const ctx = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = ctx.createGain();
  master.gain.value = 0.92;
  master.connect(ctx.destination);

  // 1. 起點與終點可愛木笛玩具汽笛（嘟—嘟！）
  scheduleToyWhistle(ctx, master, 1.32, { dur: 0.42, gain: 0.14, pan: -0.18 });
  scheduleToyWhistle(ctx, master, 1.88, { dur: 0.62, gain: 0.12, pan: -0.14 });
  scheduleToyWhistle(ctx, master, 67.5, { dur: 0.44, gain: 0.15, pan: 0.14 });
  scheduleToyWhistle(ctx, master, 68.1, { dur: 0.72, gain: 0.13, pan: 0.18 });

  // 2. 列車輕快木頭鐵道節奏（對齊 112 BPM = 0.5357 秒/拍）
  const beat = 60 / SCORE.bpm;
  for (let t = 2.1; t < Math.min(68.2, totalDur); t += beat) {
    scheduleToyWheel(ctx, master, t, { gain: 0.032, pitch: 270, pan: -0.05 });
    scheduleToyWheel(ctx, master, t + beat * 0.54, { gain: 0.022, pitch: 225, pan: 0.05 });
  }

  // 3. 口腔站：清脆木魚「喀擦喀擦」咀嚼聲
  for (const t of [4.1, 4.7, 5.35, 6.0, 6.65, 7.3, 7.95]) {
    if (t < totalDur) scheduleWoodPerc(ctx, master, 'wood', t, { gain: 0.075, vel: 0.075, pan: -0.1 });
  }

  // 4. 食道站：柔和滑順蠕動微風
  if (totalDur > 14) scheduleSoftBreeze(ctx, master, 14.5, { dur: 3.4, gain: 0.048, pan: 0, centerHz: 840 });

  // 5. 胃部站：活潑彈性咕嚕泡泡
  for (const [t, hz] of [[24.2, 210], [24.85, 265], [25.5, 235], [26.25, 310], [27.1, 250], [28.0, 290], [28.9, 330]]) {
    if (t < totalDur) scheduleBubblePop(ctx, master, t, { baseHz: hz, gain: 0.07, pan: 0.06 });
  }

  // 6. 十二指腸站：肝膽胰雙向匯入叮咚水滴聲
  for (const [t, midi, p] of [[35.4, 79, -0.2], [35.9, 84, 0.2], [36.6, 81, -0.18], [37.2, 88, 0.18]]) {
    if (t < totalDur) scheduleGlockenspiel(ctx, master, midi, t, { vel: 0.085, pan: p, dur: 0.7 });
  }

  // 7. 小腸站：營養星飛向絨毛的上升鐘琴音階（C6-E6-G6-C7）
  const starNotes = [84, 88, 91, 96, 88, 91, 96, 100];
  starNotes.forEach((m, i) => {
    const t = 45.6 + i * 0.55;
    if (t < totalDur) {
      scheduleGlockenspiel(ctx, master, m, t, { vel: 0.085, pan: (i % 2 ? 0.2 : -0.2), dur: 0.85 });
    }
  });

  // 8. 大腸站：水車清風 ＋ 益生菌歡呼啾啾聲
  if (totalDur > 55.5) scheduleSoftBreeze(ctx, master, 55.6, { dur: 4.0, gain: 0.05, pan: 0.1, centerHz: 940 });
  for (const [t, hz, p] of [[56.6, 510, -0.18], [57.2, 580, 0.14], [57.9, 540, -0.1], [58.6, 620, 0.18], [59.3, 660, 0]]) {
    if (t < totalDur) scheduleProbioticChirp(ctx, master, t, { baseHz: hz, gain: 0.06, pan: p });
  }

  // 9. 終點站：拉砲慶祝＋大三和弦歡呼鐘琴
  if (totalDur > 68.0) {
    schedulePartyPopper(ctx, master, 68.0, { gain: 0.14, pan: -0.12 });
    schedulePartyPopper(ctx, master, 68.55, { gain: 0.12, pan: 0.14 });
    [84, 88, 91, 96].forEach((m, i) => {
      scheduleGlockenspiel(ctx, master, m, 68.25 + i * 0.09, { vel: 0.11, pan: (i - 1.5) * 0.15, dur: 1.4 });
    });
  }

  const full = await ctx.startRendering();
  if (start <= 0) return full;

  const n0 = Math.min(full.length - 1, Math.round(start * sampleRate));
  const n = full.length - n0;
  const out = new AudioBuffer({ numberOfChannels: full.numberOfChannels, length: n, sampleRate });
  for (let ch = 0; ch < full.numberOfChannels; ch++) {
    out.getChannelData(ch).set(full.getChannelData(ch).subarray(n0));
  }
  return out;
}

/** 互動網頁版音訊控制器 */
export function createLiveAudio(H) {
  const player = new ToyboxMusicPlayer(H.flags?.INAPP ? { ...SCORE, lightweight: true } : SCORE);
  let muted = false;
  let started = false;
  let wheelAcc = 0;
  let lastStationSoundId = -1;

  function unlockAndStart() {
    try {
      H.unlockSound();
      const ctx = player.unlock();
      if (!started && ctx) {
        started = true;
        player.start();
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function setMuted(m) {
    muted = !!m;
    player.setMuted(muted);
    H.setSfxMuted(muted);
  }

  function playStationCue(station) {
    if (muted || !player.ctx || !player.chain || player.ctx.state !== 'running') return;
    if (station.id === lastStationSoundId) return;
    lastStationSoundId = station.id;
    const now = player.ctx.currentTime + 0.02;

    if (station.id === 1) {
      scheduleToyWhistle(player.ctx, player.chain.bus, now, { dur: 0.45, gain: 0.12 });
      scheduleWoodPerc(player.ctx, player.chain.bus, 'wood', now + 0.35, { vel: 0.07 });
    } else if (station.id === 3) {
      scheduleBubblePop(player.ctx, player.chain.bus, now, { baseHz: 225, gain: 0.075 });
      scheduleBubblePop(player.ctx, player.chain.bus, now + 0.2, { baseHz: 280, gain: 0.07 });
    } else if (station.id === 5) {
      player.chime([84, 88, 91, 96], { vel: 0.1, step: 0.065 });
    } else if (station.id === 6) {
      scheduleProbioticChirp(player.ctx, player.chain.bus, now, { baseHz: 540, gain: 0.065 });
      scheduleProbioticChirp(player.ctx, player.chain.bus, now + 0.18, { baseHz: 630, gain: 0.06 });
    } else if (station.id === 7) {
      scheduleToyWhistle(player.ctx, player.chain.bus, now, { dur: 0.55, gain: 0.13 });
      schedulePartyPopper(player.ctx, player.chain.bus, now + 0.2, { gain: 0.12 });
      player.chime([84, 88, 91, 96], { vel: 0.11, step: 0.06 });
    } else {
      player.chime([72, 76, 79, 84], { vel: 0.095, step: 0.065 });
    }
  }

  function stepLive(dt, moving, currentStation) {
    if (muted || !player.ctx || !player.chain || player.ctx.state !== 'running') return;
    const beat = 60 / SCORE.bpm;
    if (moving) {
      wheelAcc += dt;
      if (wheelAcc >= beat) {
        wheelAcc = 0;
        const now = player.ctx.currentTime + 0.01;
        scheduleToyWheel(player.ctx, player.chain.bus, now, { gain: 0.028, pitch: 265, pan: -0.04 });
        scheduleToyWheel(player.ctx, player.chain.bus, now + beat * 0.54, { gain: 0.02, pitch: 222, pan: 0.04 });
      }
    }
    if (currentStation) {
      playStationCue(currentStation);
    }
  }

  // 註冊給 capture.py --audio 離線出片
  H.setMusicRenderer((dur, sr, from) => renderToyboxScoreOffline(SCORE, dur, { sampleRate: sr, from }));
  H.setAmbientRenderer((dur, sr, from) => renderAmbientOffline(dur, sr, from));

  return {
    unlockAndStart,
    setMuted,
    isMuted: () => muted,
    setDucking: (active, level) => player.setDucking(active, level),
    playStationCue,
    stepLive,
    resetStationCue: () => { lastStationSoundId = -1; },
  };
}
