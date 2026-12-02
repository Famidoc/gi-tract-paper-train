// 配樂與環境音系統（同步支援即時網頁互動播放＋OfflineAudioContext 離線無損混音）
import { FeltPianoPlayer, renderScoreOffline, midiToHz } from '../lib/paper-music.js';
import { DURATION, STATIONS } from './stations.js';

// 繪本旅途風 F 大調溫暖旋律（76 BPM，8 小節循環）
const SCORE_BARS = [
  // Bar 1: Fmaj7
  { beats: 4, chord: [53, 57, 60, 64], bass: [[0, 41], [2, 48]], melody: [[0, 69, 0.25], [1, 72, 0.23], [2.5, 74, 0.24], [3.5, 72, 0.21]] },
  // Bar 2: C/E
  { beats: 4, chord: [52, 55, 60, 64], bass: [[0, 40], [2, 48]], melody: [[0, 72, 0.24], [1.5, 67, 0.21], [2.5, 69, 0.23], [3.5, 72, 0.22]] },
  // Bar 3: Dm7
  { beats: 4, chord: [50, 57, 60, 65], bass: [[0, 38], [2, 45]], melody: [[0, 74, 0.25], [1, 76, 0.24], [2, 77, 0.25], [3, 74, 0.22]] },
  // Bar 4: Bbmaj7 -> C7sus
  { beats: 4, chord: [46, 53, 58, 62], bass: [[0, 46], [2, 48]], melody: [[0, 72, 0.24], [1.5, 70, 0.21], [2.5, 69, 0.22], [3.5, 67, 0.20]] },
  // Bar 5: Bbmaj7
  { beats: 4, chord: [50, 53, 58, 65], bass: [[0, 46], [2, 53]], melody: [[0, 74, 0.24], [1, 72, 0.22], [2, 70, 0.23], [3, 69, 0.21]] },
  // Bar 6: Am7
  { beats: 4, chord: [52, 57, 60, 64], bass: [[0, 45], [2, 52]], melody: [[0, 69, 0.24], [1, 72, 0.23], [2, 76, 0.24], [3, 72, 0.21]] },
  // Bar 7: Gm7 -> C9
  { beats: 4, chord: [50, 55, 58, 62], bass: [[0, 43], [2, 48]], melody: [[0, 70, 0.23], [1, 72, 0.22], [2, 74, 0.24], [3, 72, 0.21]] },
  // Bar 8: F6 (溫暖落地)
  { beats: 4, chord: [53, 57, 60, 62], bass: [[0, 41], [2, 48]], melody: [[0, 69, 0.25], [2, 65, 0.22]] },
];

// 各站點抵達時的豎琴與溫潤鐘聲點綴（離線影片版）
const STATION_FLOURISHES = STATIONS.map((s, idx) => ({
  t: Math.max(0.4, s.timeSec - 0.3),
  notes: idx === 6 ? [65, 69, 72, 77, 81] : [65, 69, 72, 77],
  step: 0.085,
  vel: idx === 6 ? 0.13 : 0.095,
  pan: (idx % 2 === 0 ? -0.15 : 0.15),
}));

const STATION_BELLS = [
  { t: 1.5, midi: 77, vel: 0.085, pan: -0.1, dur: 2.4 },
  { t: 36.2, midi: 81, vel: 0.09, pan: 0.1, dur: 2.5 },
  { t: 68.2, midi: 89, vel: 0.11, pan: 0, dur: 3.0 },
];

export const SCORE = {
  bpm: 78,
  gain: 0.62,
  dry: 0.85,
  wet: 0.33,
  reverbDuration: 2.1,
  seed: 2026,
  startOffset: 0.15,
  fadeIn: 0.4,
  fadeOut: 1.8,
  bars: SCORE_BARS,
  flourishes: STATION_FLOURISHES,
  bells: STATION_BELLS,
};

// 柔和木笛雙音火車汽笛（100% 溫暖低頻 < 900 Hz）
function scheduleWarmWhistle(ctx, dest, when, { dur = 0.72, gain = 0.16, pan = -0.1 } = {}) {
  if (when < 0) return;
  const gOut = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(780, when);
  lp.Q.value = 0.7;

  const panNode = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  if (panNode) {
    panNode.pan.setValueAtTime(pan, when);
    lp.connect(panNode);
    panNode.connect(dest);
  } else {
    lp.connect(dest);
  }

  gOut.gain.setValueAtTime(0.0001, when);
  gOut.gain.linearRampToValueAtTime(gain, when + 0.08);
  gOut.gain.setValueAtTime(gain * 0.9, when + dur * 0.65);
  gOut.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  gOut.connect(lp);

  // 溫暖五度雙音 (F4 + C5 偏暖)
  for (const [f, amp] of [[349.23, 0.7], [523.25, 0.42], [261.63, 0.35]]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 0.985, when);
    osc.frequency.linearRampToValueAtTime(f, when + 0.07);
    osc.frequency.linearRampToValueAtTime(f * 0.992, when + dur);
    const vg = ctx.createGain();
    vg.gain.value = amp;
    osc.connect(vg);
    vg.connect(gOut);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }
}

// 輕柔低頻紙輪卡達聲（模擬紙箱火車在紙軌上滾動的節奏）
function scheduleWheelTick(ctx, dest, when, { gain = 0.045, pitch = 210, pan = 0 } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, when);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, when + 0.045);

  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(480, when);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gain, when + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);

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
  osc.stop(when + 0.07);
}

// 胃部暖泡聲（低頻滑音正弦，可愛療癒）
function scheduleBubblePop(ctx, dest, when, { baseHz = 180, gain = 0.06, pan = 0 } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseHz, when);
  osc.frequency.exponentialRampToValueAtTime(baseHz * 2.1, when + 0.09);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gain, when + 0.012);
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
  osc.stop(when + 0.13);
}

// 柔和低頻微風／水車刷紙聲（僅 < 700 Hz 的溫暖棕噪包絡）
function scheduleSoftBreeze(ctx, dest, when, { dur = 2.6, gain = 0.045, pan = 0 } = {}) {
  const sr = ctx.sampleRate;
  const len = Math.ceil(dur * sr);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let last = 0;
  let s = 1337;
  for (let i = 0; i < len; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const w = (s / 4294967296) * 2 - 1;
    last = (last + 0.04 * w) / 1.04; // brown-ish warm noise
    const u = i / len;
    const env = Math.sin(Math.PI * u);
    d[i] = last * 3.2 * env * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(620, when);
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

/**
 * 離線合成整段旅行的環境音軌（混入 paperWav，與音樂並存且溫暖低頻 >=80% <1.5kHz）
 */
export async function renderAmbientOffline(durationSec, sampleRate = 48000, from = 0) {
  const start = Math.max(0, Number(from) || 0);
  const totalDur = start + Math.max(0.25, durationSec);
  const ctx = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);

  // 1. 起點與終點汽笛（雙聲呼應）
  scheduleWarmWhistle(ctx, master, 1.35, { dur: 0.55, gain: 0.16, pan: -0.2 });
  scheduleWarmWhistle(ctx, master, 2.05, { dur: 0.72, gain: 0.13, pan: -0.15 });
  scheduleWarmWhistle(ctx, master, 67.6, { dur: 0.60, gain: 0.17, pan: 0.18 });
  scheduleWarmWhistle(ctx, master, 68.35, { dur: 0.85, gain: 0.14, pan: 0.22 });

  // 2. 列車輕柔紙輪律動（每 0.42s 雙拍輕扣）
  for (let t = 2.3; t < Math.min(68.2, totalDur); t += 0.78) {
    scheduleWheelTick(ctx, master, t, { gain: 0.036, pitch: 195, pan: -0.05 });
    scheduleWheelTick(ctx, master, t + 0.19, { gain: 0.025, pitch: 165, pan: 0.05 });
  }

  // 3. 口腔站輕柔咬合木塊音
  for (const t of [4.2, 5.1, 6.0, 6.9, 7.8]) {
    if (t < totalDur) {
      scheduleWheelTick(ctx, master, t, { gain: 0.052, pitch: 260, pan: -0.12 });
    }
  }

  // 4. 胃部站暖泡咕嚕聲
  for (const [t, hz] of [[24.2, 160], [25.0, 210], [25.9, 175], [26.8, 240], [27.9, 190], [29.1, 225]]) {
    if (t < totalDur) scheduleBubblePop(ctx, master, t, { baseHz: hz, gain: 0.065, pan: 0.08 });
  }

  // 5. 食道蠕動與大腸水車微風聲
  if (totalDur > 14) scheduleSoftBreeze(ctx, master, 14.5, { dur: 3.4, gain: 0.05, pan: 0 });
  if (totalDur > 55) scheduleSoftBreeze(ctx, master, 55.8, { dur: 4.0, gain: 0.055, pan: 0.1 });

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

/**
 * 互動網頁版音訊控制器
 */
export function createLiveAudio(H) {
  const player = new FeltPianoPlayer(SCORE);
  let muted = false;
  let started = false;
  let wheelAcc = 0;
  let lastStationSoundId = -1;

  function unlockAndStart() {
    H.unlockSound();
    const ctx = player.unlock();
    if (!started) {
      started = true;
      player.start();
    }
    return ctx;
  }

  function setMuted(m) {
    muted = !!m;
    player.setMuted(muted);
    H.setSfxMuted(muted);
  }

  function playStationCue(station) {
    if (muted || !player.ctx || player.ctx.state !== 'running') return;
    if (station.id === lastStationSoundId) return;
    lastStationSoundId = station.id;
    const now = player.ctx.currentTime + 0.02;
    if (station.id === 1 || station.id === 7) {
      scheduleWarmWhistle(player.ctx, player.chain.bus, now, { dur: 0.65, gain: 0.14 });
    } else if (station.id === 3) {
      scheduleBubblePop(player.ctx, player.chain.bus, now, { baseHz: 185, gain: 0.08 });
      scheduleBubblePop(player.ctx, player.chain.bus, now + 0.22, { baseHz: 220, gain: 0.07 });
    } else {
      player.chime(station.id === 5 ? [69, 72, 77, 81] : [65, 69, 72, 77], { vel: 0.09, step: 0.07 });
    }
  }

  function stepLive(dt, moving, currentStation) {
    if (muted || !player.ctx || player.ctx.state !== 'running') return;
    if (moving) {
      wheelAcc += dt;
      if (wheelAcc >= 0.78) {
        wheelAcc = 0;
        const now = player.ctx.currentTime + 0.01;
        scheduleWheelTick(player.ctx, player.chain.bus, now, { gain: 0.032, pitch: 190, pan: -0.04 });
        scheduleWheelTick(player.ctx, player.chain.bus, now + 0.19, { gain: 0.022, pitch: 162, pan: 0.04 });
      }
    }
    if (currentStation) {
      playStationCue(currentStation);
    }
  }

  // 註冊給 capture.py --audio 離線出片
  H.setMusicRenderer((dur, sr, from) => renderScoreOffline(SCORE, dur, { sampleRate: sr, from }));
  H.setAmbientRenderer((dur, sr, from) => renderAmbientOffline(dur, sr, from));

  return {
    unlockAndStart,
    setMuted,
    isMuted: () => muted,
    playStationCue,
    stepLive,
    resetStationCue: () => { lastStationSoundId = -1; },
  };
}
