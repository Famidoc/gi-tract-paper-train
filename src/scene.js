/*
PAPER SPEC — 食物進入腸胃道的小火車（v3.0 張醫師專屬：陽光繪本玩具箱風格）
BRIEF      台灣醫學科普立體書長卷；明亮清朗的日系和紙與馬卡龍玩具箱美學，一鏡到底呈現食物穿越消化道 7 大關卡的歡樂旅程。
SUBJECT    糖果積木蒸汽火車載著微笑食物，由品牌 IP「張醫師紙偶車長」領航，穿越口腔、食道、胃、十二指腸、小腸、大腸到健康終點。
STOCK      陽光暖白棉紙底板 + 圓點/條紋/手縫虛線/和紙膠帶卡紙（1.5-3% 厚度），保持極致霧面與細緻紙纖維。
PALETTE    ground #fdf5e6, ink #35283d, shadowTint #8b93c9, haze #edf4fc + 七大分區糖果馬卡龍色票。
LIGHT      清朗晨間工作室日光（方位 ~50°、仰角 ~46°）＋ 柔和天空補光 ＋ 清透薰衣草藍陰影。
LENS       FOV 25°、俯角 46°、距離 53（進站核心互動微推近至 ~47.8）；中央銳利焦段、上下緣柔和移軸模糊。
FORMAT     1920x1080 (16:9) 互動網頁版 + 24fps 帶音軌 MP4 影片（全版本右下/正下方皆含 @2026 by Famidoc Chang & Antigravity footer）。
GROUND     蜿蜒 S 型雙軌紙鐵道 + 7 區馬卡龍撕紙色塊 + 交界斜貼和紙膠帶 + 鐵道手縫虛線邊飾。
LAYOUT     列車行進中下焦點線，張醫師紙偶車長揮手領航，擬人化器官地標與立體站牌座落中景銳利帶。
MOTION     列車沿 glideSchedule 72 秒平滑推進；前方地標依距離 hinge 春彈立起；含咀嚼、蠕動、齒輪、風車與揮手動畫。
LIFE       白紙蒸氣雲、彩色糖果微光粉塵、繽紛和紙花瓣飄落。
TYPES      crossCard、boxFold、prismFold、layeredCard、holes 拱門與高解析印刷立體站牌。
SOUND      112 BPM C 大調陽光玩具交響樂（馬林巴木琴＋烏克麗麗＋撥弦低音＋鐘琴）搭配活潑木質玩具擬聲音效。
*/

import * as THREE from 'three';
import * as P2 from '../lib/paperkit-2d.js';
import { createLife } from '../lib/paper-life.js';
import { glideSchedule, polarCameraPos, checkContinuity } from '../lib/paper-motion.js';
import { createHarness } from '../lib/harness.js';
import {
  DURATION,
  PALETTE,
  STATIONS,
  TRAIN_X_START,
  TRAIN_X_END,
  trackZ,
  trackAngle,
  stationForX,
} from './stations.js';
import {
  makeRng,
  makePopRegistrar,
  createDigestiveTrain,
  buildAllStations,
  createOrganInteractions,
} from './pieces.js';
import { createLiveAudio } from './audio.js';

const Q = new URLSearchParams(location.search);
const IS_CAPTURE = Q.has('capture');

// ---- 1. 初始化 Harness（陽光繪本玩具箱：清朗晨光與通透色彩） ----
const H = createHarness({
  bounds: { x0: -146, x1: 146, z0: -68, z1: 42 },
  ground: PALETTE.ground,
  stock: '#faf4e6',
  autoOpen: false,
  roam: true,
  crossTurn: 26,
  view: { pitch: 46, dist: 53, fov: 25, target: [TRAIN_X_START, 1.5, trackZ(TRAIN_X_START) - 5.2] },
  light: {
    key: '#fff4e4',
    keyIntensity: 2.55,
    keyDir: [-0.72, 0.92, 0.56],
    fill: '#ddeaff',
    fillIntensity: 0.92,
    sky: '#eef6ff',
    ground: '#e6cdb8',
    leak: PALETTE.shadowTint,
    shadowExtent: 56,
    distance: 112,
    mapSize: 4096,
    softness: 0.28,
    maxPenumbra: 1.35,
  },
  lens: {
    haze: PALETTE.haze,
    hazeStart: 38,
    hazeEnd: 102,
    hazeAmount: 0.22,
    focusBand: 0.34,
    ramp: 0.28,
    maxBlur: 15,
    saturation: 1.18,
    exposure: 0.73,
    contrast: 1.14,
    vignette: 0.03,
  },
});

// ---- 2. 印製和紙拼貼 ＋ 彩色和紙膠帶 ＋ 手縫虛線 S 型紙雕底板 ----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line }) => {
  washes([PALETTE.groundWarm, PALETTE.groundCool, '#fff5dc']);

  // 各站馬卡龍撕紙背景色塊
  const zoneRanges = [
    [-112, -70, -24, 18, STATIONS[0].zoneTint],
    [-72, -42, -22, 16, STATIONS[1].zoneTint],
    [-44, -14, -24, 17, STATIONS[2].zoneTint],
    [-16, 14, -24, 17, STATIONS[3].zoneTint],
    [12, 44, -25, 18, STATIONS[4].zoneTint],
    [42, 72, -24, 17, STATIONS[5].zoneTint],
    [70, 118, -24, 18, STATIONS[6].zoneTint],
  ];
  for (const [x0, x1, zOff0, zOff1, col] of zoneRanges) {
    const midZ = trackZ((x0 + x1) * 0.5);
    torn(
      [
        [x0, midZ + zOff0],
        [x1, midZ + zOff0 + 1.5],
        [x1 - 1.2, midZ + zOff1],
        [x0 + 1.2, midZ + zOff1 - 1.5],
      ],
      P2.rgba(col, 0.78),
    );
  }

  // 相鄰分區交界處斜貼半透明彩色和紙膠帶 (Washi Tape)
  const boundaryXs = [-71, -43, -15, 13, 43, 71];
  boundaryXs.forEach((bx, idx) => {
    const bz = trackZ(bx) - 4.2 + (idx % 2) * 2.2;
    const tapeCol = PALETTE.washiColors[idx % PALETTE.washiColors.length];
    g.save();
    g.translate(X(bx), Z(bz));
    g.rotate((idx % 2 === 0 ? -1 : 1) * 0.34);
    const tw = 9.5 * ppu;
    const th = 2.0 * ppu;
    g.fillStyle = P2.rgba(tapeCol, 0.42);
    g.fillRect(-tw * 0.5, -th * 0.5, tw, th);
    // 膠帶斜紋裝飾
    g.strokeStyle = P2.rgba('#ffffff', 0.45);
    g.lineWidth = Math.max(2, 0.16 * ppu);
    for (let sx = -tw * 0.45; sx < tw * 0.45; sx += 0.9 * ppu) {
      g.beginPath();
      g.moveTo(sx, -th * 0.45);
      g.lineTo(sx + 0.55 * ppu, th * 0.45);
      g.stroke();
    }
    g.restore();
  });

  // 胃部半月形檸檬金胃液紙池
  const stZ = trackZ(-28);
  const poolPts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    poolPts.push([-28 + Math.cos(a) * 6.8, stZ - 5.6 + Math.sin(a) * 2.4]);
  }
  torn(poolPts, P2.rgba(PALETTE.acidGold, 0.52), 'rgba(255,253,245,0.85)');

  // 小腸微血管紅藍糖果細紙帶紋理
  for (const [col, dz] of [['#ff758f', -3.6], ['#54b4eb', -4.3]]) {
    const capPts = [];
    for (let x = 16; x <= 40; x += 1.5) {
      capPts.push([x, trackZ(x) + dz + Math.sin(x * 0.5) * 0.8]);
    }
    line(capPts, 0.25, P2.rgba(col, 0.55));
  }

  // 沿著 S 曲線鋪設雲朵白和紙鐵道路基
  const railCenterPts = [];
  for (let x = -142; x <= 142; x += 2.0) {
    railCenterPts.push([x, trackZ(x)]);
  }
  torn(bandOf(railCenterPts, 2.4), '#fff9ec', 'rgba(255,255,255,0.9)');
  line(railCenterPts, 2.2, P2.rgba('#ffe4c4', 0.45));

  // 鐵道路基兩側可愛手縫虛線 (Stitching)
  for (const edgeOff of [-2.05, 2.05]) {
    g.save();
    g.strokeStyle = P2.rgba('#8b93c9', 0.55);
    g.lineWidth = Math.max(1.5, 0.14 * ppu);
    g.setLineDash([0.75 * ppu, 0.5 * ppu]);
    g.beginPath();
    for (let x = -140; x <= 140; x += 1.5) {
      const z = trackZ(x);
      const ang = trackAngle(x);
      const px = X(x + Math.sin(ang) * edgeOff);
      const pz = Z(z + Math.cos(ang) * edgeOff);
      if (x === -140) g.moveTo(px, pz);
      else g.lineTo(px, pz);
    }
    g.stroke();
    g.restore();
  }

  // 暖木玩具積木枕木
  for (let x = -140; x <= 140; x += 1.15) {
    const z = trackZ(x);
    const ang = trackAngle(x);
    const nx = Math.sin(ang);
    const nz = Math.cos(ang);
    line(
      [
        [x - nx * 1.45, z - nz * 1.45],
        [x + nx * 1.45, z + nz * 1.45],
      ],
      0.34,
      PALETTE.railTie,
    );
  }

  // 左右雙條晴藍灰鐵軌線
  for (const offset of [-0.92, 0.92]) {
    const railPts = [];
    for (let x = -142; x <= 142; x += 1.5) {
      const z = trackZ(x);
      const ang = trackAngle(x);
      railPts.push([x + Math.sin(ang) * offset, z + Math.cos(ang) * offset]);
    }
    line(railPts, 0.22, PALETTE.railSteel);
  }

  // 地面撒上繽紛馬卡龍紙點點
  for (let i = 0; i < 650; i++) {
    const x = -138 + rnd() * 276;
    const z = -42 + rnd() * 72;
    const rad = (0.06 + rnd() * 0.1) * ppu;
    const dotCol = PALETTE.washiColors[Math.floor(rnd() * PALETTE.washiColors.length)];
    g.fillStyle = rnd() < 0.45 ? 'rgba(255,255,255,0.68)' : P2.rgba(dotCol, 0.24);
    g.beginPath();
    g.arc(X(x), Z(z), rad, 0, Math.PI * 2);
    g.fill();
  }
});

// ---- 3. 組裝主角列車、張醫師紙偶、7 大站點與 Pop-up 觸發清單 ----
const popList = [];
const registerPopup = makePopRegistrar(H, popList);
const train = createDigestiveTrain(H);
H.scene.add(train.group);

const anim = buildAllStations(H, registerPopup);
const interactions = createOrganInteractions(H, anim.anchors);

const progressCurve = glideSchedule({
  duration: DURATION,
  fps: 60,
  holdStart: 1.8,
  easeIn: 2.2,
  easeOut: 2.2,
  holdEnd: 2.0,
  dips: [
    { at: 0.06, amount: 0.12, width: 0.05 },
    { at: 0.21, amount: 0.12, width: 0.05 },
    { at: 0.36, amount: 0.14, width: 0.05 },
    { at: 0.50, amount: 0.12, width: 0.05 },
    { at: 0.65, amount: 0.14, width: 0.05 },
    { at: 0.80, amount: 0.12, width: 0.05 },
    { at: 0.94, amount: 0.12, width: 0.05 },
  ],
});

// ---- 4. 環境微生命（白紙蒸氣 ＋ 糖果粉塵 ＋ 彩色和紙花瓣） ----
const life = createLife({
  scene: H.scene,
  camera: H.camera,
  heroHeight: 3.2,
  seed: 2026,
  wind: [0.65, -0.35],
  box: { w: 24, d: 18, h: 6.5 },
});

const steamSource = { object: train.loco, offset: [1.75, 3.45, 0] };
life.puffs({ at: [steamSource], rate: 1.65, rise: 0.58, life: 3.4, size: [0.22, 0.42], color: '#ffffff' });
life.motes({
  count: 34,
  colors: ['#ffd166', '#ff8fa3', '#54b4eb', '#4fd1a5'],
  cut: 'disc',
  size: [0.055, 0.095],
  speed: [0.16, 0.38],
  height: [0.4, 2.8],
  rise: 0.14,
});
life.fallers({
  count: 26,
  colors: ['#fffdf8', '#ffb3c6', '#a5f3d0', '#bae6fd', '#fde68a'],
  cut: 'petal',
  size: [0.14, 0.22],
  fall: [0.45, 0.8],
  sway: 0.48,
  land: 5.5,
});

// ---- 5. WebGL 正交 HUD：左上角「旅遊集章護照明信片」＋ 底部「@2026 by Famidoc Chang & Antigravity」Footer ----
function roundRectPath(c, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

function createWebGLStationHUD() {
  const cw = 780;
  const ch = 264;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const hudScene = new THREE.Scene();
  const hudCam = new THREE.OrthographicCamera(0, 1920, 1080, 0, -10, 10);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  hudScene.add(plane);

  // 底部全版本共用 Footer：@2026 by Famidoc Chang & Antigravity
  const fw = 860;
  const fh = 72;
  const fCanvas = document.createElement('canvas');
  fCanvas.width = fw;
  fCanvas.height = fh;
  const fCtx = fCanvas.getContext('2d');
  const fTex = new THREE.CanvasTexture(fCanvas);
  fTex.colorSpace = THREE.SRGBColorSpace;
  fTex.minFilter = THREE.LinearFilter;
  fTex.magFilter = THREE.LinearFilter;
  const fMat = new THREE.MeshBasicMaterial({ map: fTex, transparent: true, depthTest: false, depthWrite: false });
  const footerPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fMat);
  hudScene.add(footerPlane);

  (function drawFooter() {
    fCtx.clearRect(0, 0, fw, fh);
    const x = 14;
    const y = 10;
    const w = fw - 28;
    const h = fh - 22;
    const r = h * 0.5;

    fCtx.save();
    fCtx.shadowColor = 'rgba(53, 40, 61, 0.22)';
    fCtx.shadowBlur = 10;
    fCtx.shadowOffsetY = 3;
    fCtx.fillStyle = 'rgba(255, 253, 248, 0.92)';
    roundRectPath(fCtx, x, y, w, h, r);
    fCtx.fill();
    fCtx.restore();

    // 細手縫虛線邊框
    fCtx.save();
    fCtx.strokeStyle = 'rgba(139, 147, 201, 0.72)';
    fCtx.lineWidth = 2;
    fCtx.setLineDash([7, 5]);
    roundRectPath(fCtx, x + 4, y + 4, w - 8, h - 8, r - 4);
    fCtx.stroke();
    fCtx.restore();

    // 兩側馬卡龍小點綴
    fCtx.fillStyle = PALETTE.locoBody;
    fCtx.beginPath();
    fCtx.arc(x + 28, y + h * 0.5, 5.5, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = PALETTE.locoSky;
    fCtx.beginPath();
    fCtx.arc(x + w - 28, y + h * 0.5, 5.5, 0, Math.PI * 2);
    fCtx.fill();

    fCtx.fillStyle = PALETTE.ink;
    fCtx.font = '700 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    fCtx.textAlign = 'center';
    fCtx.textBaseline = 'middle';
    fCtx.fillText('@2026 by Famidoc Chang & Antigravity', fw * 0.5, y + h * 0.5 + 1);
    fTex.needsUpdate = true;
  })();

  let renderedStationId = -1;
  let lastAnimBucket = -1;
  let stationEnteredAt = 0;
  let lastTime = -1;

  function drawStampIcon(cx, cy, icon, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (icon === 'tooth') {
      ctx.beginPath();
      ctx.moveTo(-14, -10);
      ctx.quadraticCurveTo(-16, -20, -6, -18);
      ctx.quadraticCurveTo(0, -14, 6, -18);
      ctx.quadraticCurveTo(16, -20, 14, -10);
      ctx.lineTo(10, 12);
      ctx.quadraticCurveTo(5, 16, 2, 4);
      ctx.quadraticCurveTo(0, 1, -2, 4);
      ctx.quadraticCurveTo(-5, 16, -10, 12);
      ctx.closePath();
      ctx.stroke();
    } else if (icon === 'wave') {
      for (const oy of [-8, 2, 12]) {
        ctx.beginPath();
        ctx.moveTo(-16, oy);
        ctx.bezierCurveTo(-8, oy - 7, 0, oy + 7, 16, oy);
        ctx.stroke();
      }
    } else if (icon === 'boiler') {
      roundRectPath(ctx, -14, -12, 28, 24, 9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-5, -1, 2.4, 0, Math.PI * 2);
      ctx.arc(5, -1, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (icon === 'drops') {
      for (const [dx, dy] of [[-9, 2], [9, 2], [0, -10]]) {
        ctx.beginPath();
        ctx.moveTo(dx, dy - 9);
        ctx.quadraticCurveTo(dx + 8, dy + 2, dx, dy + 8);
        ctx.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 9);
        ctx.stroke();
      }
    } else if (icon === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? 17 : 8;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (icon === 'microbe') {
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-5, -3, 2.2, 0, Math.PI * 2);
      ctx.arc(5, -3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 2, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      // trophy
      ctx.beginPath();
      ctx.moveTo(-12, -13);
      ctx.lineTo(12, -13);
      ctx.lineTo(9, 2);
      ctx.quadraticCurveTo(0, 9, -9, 2);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 14);
      ctx.moveTo(-9, 14);
      ctx.lineTo(9, 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCard(st, progressPct, stampAge) {
    ctx.clearRect(0, 0, cw, ch);

    const x = 16;
    const y = 16;
    const w = cw - 36;
    const h = ch - 36;

    // 郵票齒孔波浪外框路徑
    const traceStampCard = () => {
      roundRectPath(ctx, x, y, w, h, 18);
    };

    // 陰影 ＋ 雲朵白明信片底板
    ctx.save();
    ctx.shadowColor = 'rgba(53, 40, 61, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#fffdf8';
    traceStampCard();
    ctx.fill();
    ctx.restore();

    // 郵票齒孔邊緣點綴（四邊等距小半圓）
    ctx.save();
    ctx.fillStyle = P2.rgba(st.accent, 0.22);
    for (let px = x + 22; px < x + w - 18; px += 20) {
      ctx.beginPath();
      ctx.arc(px, y + 3, 3.2, 0, Math.PI * 2);
      ctx.arc(px, y + h - 3, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 裁切明信片內部
    ctx.save();
    traceStampCard();
    ctx.clip();

    // 細緻紙紋微點
    const rng = makeRng(st.id * 97);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(139, 147, 201, 0.06)' : 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(x + rng() * w, y + rng() * h, 2.2, 2.2);
    }

    // 頂部糖果色標籤帶
    ctx.fillStyle = st.accent;
    ctx.fillRect(x, y, w, 48);

    // 標籤帶裝飾小圓點
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let dx = 28; dx < w - 20; dx += 36) {
      ctx.beginPath();
      ctx.arc(x + dx, y + 24, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 左側垂直色條
    ctx.fillStyle = st.accent;
    ctx.fillRect(x, y, 14, h);

    // 底部 7 站集章進度點
    const dotY = y + h - 22;
    const dotStartX = x + 36;
    const dotStep = 38;
    STATIONS.forEach((s, idx) => {
      const dx = dotStartX + idx * dotStep;
      const reached = s.id <= st.id;
      const isCurrent = s.id === st.id;
      ctx.beginPath();
      ctx.arc(dx, dotY, isCurrent ? 10 : 7.5, 0, Math.PI * 2);
      if (reached) {
        ctx.fillStyle = s.accent;
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dx, dotY, isCurrent ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(53, 40, 61, 0.08)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(53, 40, 61, 0.25)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // 進度條底槽與已走比例
    ctx.fillStyle = 'rgba(53, 40, 61, 0.08)';
    ctx.fillRect(x + 14, y + h - 7, w - 14, 7);
    ctx.fillStyle = st.accent;
    ctx.fillRect(x + 14, y + h - 7, (w - 14) * Math.max(0.03, progressPct), 7);
    ctx.restore();

    // 手縫虛線內框
    ctx.save();
    ctx.strokeStyle = P2.rgba(st.accent, 0.65);
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 5]);
    roundRectPath(ctx, x + 20, y + 54, w - 30, h - 68, 12);
    ctx.stroke();
    ctx.restore();

    // 右上角斜貼半透明和紙膠帶
    ctx.save();
    ctx.translate(x + w - 46, y + 12);
    ctx.rotate(0.45);
    ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
    ctx.fillRect(-46, -12, 92, 24);
    ctx.restore();

    // 頂部標籤文字
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`消化道特快車・集章護照   |   ${st.code}   •   ${st.en}`, x + 32, y + 25);

    // 站名與副標
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 52px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(st.name, x + 32, y + 100);

    ctx.fillStyle = '#6c5b7b';
    ctx.font = '700 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(st.sub, x + 32, y + 150);

    // 右側「啪！」確定性蓋章動畫：雙環紀念郵戳
    const uAnim = Math.min(1, Math.max(0, stampAge / 0.42));
    const stampScale = uAnim < 1
      ? 1 + 0.72 * Math.pow(1 - uAnim, 2) - 0.08 * Math.sin(uAnim * Math.PI * 2) * (1 - uAnim)
      : 1;
    const stampRot = -0.14 + (1 - uAnim) * 0.25;
    const stampAlpha = uAnim < 0.2 ? 0.55 + (uAnim / 0.2) * 0.45 : 0.94;

    ctx.save();
    ctx.translate(x + w - 108, y + h * 0.57);
    ctx.rotate(stampRot);
    ctx.scale(stampScale, stampScale);
    ctx.globalAlpha = stampAlpha;

    // 郵戳外圓與內圓
    ctx.fillStyle = P2.rgba(st.accent, 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = st.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 郵戳圖示＋短字章
    drawStampIcon(0, -10, st.stampIcon, st.accent);
    ctx.fillStyle = st.accent;
    ctx.font = '900 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.stampText, 0, 29);
    ctx.restore();

    tex.needsUpdate = true;
  }

  return {
    reset() {
      renderedStationId = -1;
      lastAnimBucket = -1;
      stationEnteredAt = 0;
      lastTime = -1;
    },
    update(st, progressPct, timeSec = 0) {
      if (timeSec < lastTime) {
        stationEnteredAt = timeSec;
      }
      lastTime = timeSec;
      if (st.id !== renderedStationId) {
        stationEnteredAt = timeSec;
      }
      const stampAge = Math.max(0, timeSec - stationEnteredAt);
      const inStampAnim = stampAge < 0.45;
      const animBucket = inStampAnim ? Math.round(stampAge * 30) : Math.round(progressPct * 120);

      if (st.id !== renderedStationId || animBucket !== lastAnimBucket || inStampAnim) {
        renderedStationId = st.id;
        lastAnimBucket = animBucket;
        drawCard(st, progressPct, stampAge);
      }
    },
    render(renderer, frame) {
      const fwPx = Math.max(320, frame.w || innerWidth);
      const fhPx = Math.max(240, frame.h || innerHeight);
      hudCam.left = 0;
      hudCam.right = fwPx;
      hudCam.top = fhPx;
      hudCam.bottom = 0;
      hudCam.updateProjectionMatrix();

      const shortSide = Math.min(fwPx, fhPx);
      const isPortraitWeb = fwPx < fhPx && !IS_CAPTURE;
      const cardW = isPortraitWeb
        ? Math.min(fwPx * 0.68, 275)
        : Math.min(fwPx * 0.74, Math.max(260, shortSide * 0.44));
      const cardH = cardW * (ch / cw);
      const marginX = isPortraitWeb
        ? Math.max(10, fwPx * 0.025)
        : (fwPx < fhPx ? fwPx * 0.115 : Math.max(22, fwPx * 0.024));
      const marginY = isPortraitWeb
        ? Math.max(10, fhPx * 0.015)
        : (fwPx < fhPx ? fhPx * 0.145 : Math.max(20, fhPx * 0.026));

      plane.scale.set(cardW, cardH, 1);
      plane.position.set(marginX + cardW * 0.5, fhPx - marginY - cardH * 0.5, 0);

      // 底部置中 Footer：@2026 by Famidoc Chang & Antigravity（網頁版與 MP4 版一致呈現）
      const footW = isPortraitWeb
        ? Math.min(fwPx * 0.88, 320)
        : Math.min(fwPx * 0.84, Math.max(260, shortSide * 0.40));
      const footH = footW * (fh / fw);
      const footMarginBottom = isPortraitWeb
        ? 8
        : (fwPx < fhPx ? Math.max(22, fhPx * 0.045) : Math.max(10, fhPx * 0.012));
      footerPlane.scale.set(footW, footH, 1);
      footerPlane.position.set(fwPx * 0.5, footMarginBottom + footH * 0.5, 0);

      const prevAuto = renderer.autoClear;
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(hudScene, hudCam);
      renderer.autoClear = prevAuto;
    },
  };
}

const hud = createWebGLStationHUD();
H.onAfterRender((renderer, _t, frame) => {
  hud.render(renderer, frame);
});

// ---- 6. 音訊、活潑推近運鏡與互動狀態 ----
const audio = createLiveAudio(H);
let userYawOff = 0;
let userPitchOff = 0;
let targetYawOff = 0;
let targetPitchOff = 0;
let lastTrainX = TRAIN_X_START;
let currentStation = STATIONS[0];
let onUiUpdate = null;

function evalCameraAt(t) {
  const u = progressCurve(Math.min(DURATION, Math.max(0, t)));
  const tx = THREE.MathUtils.lerp(TRAIN_X_START, TRAIN_X_END, u);
  const tz = trackZ(tx);
  const targetPos = [tx - 3.0, 1.5, tz - 4.8];
  const azim = THREE.MathUtils.degToRad(userYawOff);
  const pitchDeg = 46 + userPitchOff;

  // 在 7 大站核心互動點平滑微推近再拉回，增添動畫片活潑戲劇感
  let zoomDip = 0;
  for (const s of STATIONS) {
    const dt = t - s.focusTime;
    zoomDip += Math.exp(-(dt * dt) / (2 * 2.1 * 2.1));
  }
  const baseDist = H.frame.aspect < 1 ? 58 : 53;
  const dist = baseDist - Math.min(1, zoomDip) * 4.8;

  const pos = polarCameraPos({ target: targetPos, azim, pitchDeg, dist, time: t, drift: 0.09 });
  return { u, tx, tz, targetPos, pos, azim, pitchDeg, dist };
}

const cont = checkContinuity((t) => {
  const s = evalCameraAt(t);
  return { pos: s.pos, azim: s.azim, pitchDeg: s.pitchDeg, dist: s.dist };
}, { duration: DURATION, fps: 24, maxPosStep: 0.65 });
if (!cont.ok) {
  console.warn('papercraft camera continuity issues:', cont.issues.slice(0, 5));
}

H.setCameraController((t, dt, ctx) => {
  if (!IS_CAPTURE) {
    userYawOff += (targetYawOff - userYawOff) * (1 - Math.exp(-dt * 7));
    userPitchOff += (targetPitchOff - userPitchOff) * (1 - Math.exp(-dt * 7));
  }
  const s = evalCameraAt(t);
  ctx.target.set(...s.targetPos);
  ctx.camera.position.set(...s.pos);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...s.targetPos);

  if (ctx.target.distanceTo(ctx.shadowAt) > 2.2) {
    ctx.shadowAt.copy(ctx.target);
    ctx.fitShadow(ctx.lights, ctx.shadowAt);
  }
});

H.onStep((t, dt) => {
  const u = progressCurve(Math.min(DURATION, Math.max(0, t)));
  const trainX = THREE.MathUtils.lerp(TRAIN_X_START, TRAIN_X_END, u);
  const moving = Math.abs(trainX - lastTrainX) > 0.002;
  lastTrainX = trainX;

  train.placeAt(trainX, t);

  for (const item of popList) {
    const reach = item.isFar ? 14.5 : 11.5;
    if (!item.risen && trainX + reach >= item.x) {
      item.risen = true;
      if (item.silent) {
        item.handle.set(1, item.delay);
      } else {
        H.fold(item.handle, true, item.delay);
      }
    }
  }

  const chewing = trainX >= -93 && trainX <= -74;
  for (let i = 0; i < anim.jaws.length; i++) {
    const chewAmp = chewing ? 0.56 : 0.14;
    const chewFreq = chewing ? 4.8 : 1.8;
    anim.jaws[i].position.y = 4.2 - Math.abs(Math.sin(t * chewFreq)) * chewAmp;
  }

  for (const e of anim.esophagusArches) {
    const dx = e.x - trainX;
    const peristalsis = Math.abs(dx) < 12 ? Math.sin(dx * 0.45) * 0.13 : Math.sin(t * 2.4 - e.phase) * 0.04;
    e.handle.pivot.scale.y = 1 + peristalsis;
  }

  const inStomach = trainX >= -36 && trainX <= -18;
  if (anim.boilerHandle) {
    anim.boilerHandle.group.position.y = inStomach ? Math.abs(Math.sin(t * 5.2)) * 0.16 : 0;
  }
  const gearMul = inStomach ? 2.2 : 1.0;
  for (const g of anim.gears) {
    g.node.rotation.z = t * g.speed * gearMul;
  }

  for (const b of anim.bubbles) {
    const cyc = ((t * b.speed + b.phase) % b.range) / b.range;
    b.mesh.position.y = b.baseY + cyc * b.range;
    const sc = Math.sin(cyc * Math.PI);
    b.mesh.scale.setScalar(Math.max(0.05, sc));
  }
  for (const r of anim.windmills) {
    r.rotation.z = t * 1.6;
  }

  const inColon = trainX >= 46 && trainX <= 66;
  for (const m of anim.microbes) {
    m.handle.pivot.rotation.z = Math.sin(t * (inColon ? 5.6 : 3.2) + m.phase) * (inColon ? 0.2 : 0.1);
    m.handle.pivot.position.y = inColon ? Math.abs(Math.sin(t * 5.6 + m.phase)) * 0.32 : 0;
  }

  interactions.update(t, trainX, train.getCarWorld);
  life.update(dt, H.target);

  currentStation = stationForX(trainX);
  hud.update(currentStation, u, t);

  if (!IS_CAPTURE) {
    audio.stepLive(dt, moving, currentStation);
    onUiUpdate?.({ t, u, trainX, station: currentStation });
  }
});

H.onRestart(() => {
  for (const item of popList) {
    item.risen = false;
  }
  lastTrainX = TRAIN_X_START;
  currentStation = STATIONS[0];
  train.placeAt(TRAIN_X_START, 0);
  interactions.update(0, TRAIN_X_START, train.getCarWorld);
  life.reset(H.target);
  hud.reset();
  hud.update(STATIONS[0], 0, 0);
  audio.resetStationCue();
});

H.start();
train.placeAt(TRAIN_X_START, 0);
hud.update(STATIONS[0], 0, 0);

// ---- 7. 互動網頁控制介面（?capture 錄影模式下不建立任何 DOM 元件！） ----
if (!IS_CAPTURE) {
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;

  H.renderer.domElement.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    audio.unlockAndStart();
  });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    targetYawOff = THREE.MathUtils.clamp(targetYawOff - dx * 0.08, -16, 16);
    targetPitchOff = THREE.MathUtils.clamp(targetPitchOff + dy * 0.06, -6, 9);
  });
  addEventListener('pointerup', () => { dragging = false; });
  H.renderer.domElement.addEventListener('dblclick', () => {
    targetYawOff = 0;
    targetPitchOff = 0;
  });

  const btnPlay = document.getElementById('btn-play');
  const btnReplay = document.getElementById('btn-replay');
  const btnSound = document.getElementById('btn-sound');
  const btnResetView = document.getElementById('btn-reset-view');
  const btnFact = document.getElementById('btn-fact');
  const factCard = document.getElementById('fact-card');
  const factBadge = document.getElementById('fact-badge');
  const factTitle = document.getElementById('fact-title');
  const factBody = document.getElementById('fact-body');
  const factTip = document.getElementById('fact-tip');
  const factClose = document.getElementById('fact-close');
  const stationNav = document.getElementById('station-nav');
  const timeLabel = document.getElementById('time-label');
  const splash = document.getElementById('splash-overlay');
  const btnStartJourney = document.getElementById('btn-start-journey');

  let factOpen = false;
  let lastFactStationId = -1;

  function renderFact(st) {
    if (!st) return;
    factBadge.textContent = `${st.code} ${st.name}`;
    factBadge.style.background = st.accent;
    factTitle.textContent = st.factTitle;
    factBody.textContent = st.fact;
    factTip.textContent = `💡 小叮嚀：${st.tip}`;
  }

  function setFactOpen(open) {
    factOpen = open;
    factCard.classList.toggle('open', open);
    btnFact?.classList.toggle('active', open);
    if (open) {
      lastFactStationId = currentStation?.id ?? -1;
      renderFact(currentStation);
    }
  }

  // 網頁版預設開啟「消化小百科」資訊欄
  setFactOpen(true);

  function jumpToTime(sec) {
    audio.unlockAndStart();
    window.__papercraft.restart();
    if (sec > 0) {
      window.__papercraft.step(sec, 24);
    } else {
      window.__papercraft.step(0.05, 24);
    }
    window.__papercraft.resume();
    updatePlayIcon();
  }

  function updatePlayIcon() {
    if (!btnPlay) return;
    const playing = window.__papercraft.playing;
    btnPlay.textContent = playing ? '⏸ 暫停' : '▶ 繼續';
  }

  const stationBtns = STATIONS.map((st) => {
    const b = document.createElement('button');
    b.className = 'st-btn';
    b.innerHTML = `<span class="st-num">0${st.id}</span><span>${st.name.replace('站', '')}</span>`;
    b.addEventListener('click', () => {
      jumpToTime(st.focusTime);
      renderFact(st);
      setFactOpen(true);
    });
    stationNav?.appendChild(b);
    return { st, el: b };
  });

  btnPlay?.addEventListener('click', () => {
    audio.unlockAndStart();
    if (window.__papercraft.playing) {
      window.__papercraft.pause();
    } else {
      if (window.__papercraft.time >= DURATION - 0.5) {
        window.__papercraft.restart();
      }
      window.__papercraft.resume();
    }
    updatePlayIcon();
  });

  btnReplay?.addEventListener('click', () => {
    jumpToTime(0);
  });

  btnSound?.addEventListener('click', () => {
    audio.unlockAndStart();
    audio.setMuted(!audio.isMuted());
    btnSound.textContent = audio.isMuted() ? '🔇 靜音中' : '🔊 音效開啟';
  });

  btnResetView?.addEventListener('click', () => {
    targetYawOff = 0;
    targetPitchOff = 0;
  });

  btnFact?.addEventListener('click', () => setFactOpen(!factOpen));
  factClose?.addEventListener('click', () => setFactOpen(false));

  if (btnStartJourney) {
    btnStartJourney.disabled = false;
    btnStartJourney.textContent = '🚂 跟張醫師車長發車去！';
    btnStartJourney.addEventListener('click', () => {
      splash?.classList.add('hidden');
      audio.unlockAndStart();
      jumpToTime(0);
    });
  }

  window.__papercraft.pause();
  updatePlayIcon();

  onUiUpdate = ({ t, station }) => {
    if (timeLabel) {
      const s = Math.min(DURATION, Math.floor(t));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      timeLabel.textContent = `${mm}:${ss} / 01:12`;
    }
    for (const item of stationBtns) {
      item.el.classList.toggle('active', item.st.id === station.id);
    }
    if (factOpen && station.id !== lastFactStationId) {
      lastFactStationId = station.id;
      renderFact(station);
    }
    if (t >= DURATION && window.__papercraft.playing) {
      window.__papercraft.pause();
      updatePlayIcon();
    }
  };
}
