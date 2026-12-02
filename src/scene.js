/*
PAPER SPEC — 食物進入腸胃道的小火車（The Digestion Express）
BRIEF      台灣醫學科普立體書長卷；一鏡到底由左向右橫推，呈現食物搭火車經過消化道 7 大關卡的溫馨旅程。
SUBJECT    復古蒸汽小火車載著吐司飯糰、太陽蛋小魚與蔬果，穿越口腔、食道、胃、十二指腸、小腸、大腸到健康終點。
STOCK      暖奶油棉紙底板 + 粉彩厚卡紙（1.5-3% 厚度），柔和紙纖維與內陰影，極致霧面無塑膠反光。
PALETTE    ground #e8dcc4, warm #e2ceb0, ink #3a2416, shadowTint #9c5c32, haze #e5d4b6 + 七大分區溫潤粉彩色票。
LIGHT      右側偏前低角度暖黃主光（方位 ~50°、仰角 ~46°）＋ 1/3 正面柔光 ＋ 暖琥珀陰影（非死灰）。
LENS       FOV 25°、俯角 46°、距離 54；中央 36-45% 銳利焦段、上下緣柔和移軸模糊、最下緣前景微距壓邊。
FORMAT     1920x1080 (16:9) 互動網頁版 + 24fps 帶音軌 MP4 影片（支援 ?capture 隱藏 HTML 控制列）。
GROUND     蜿蜒 S 型雙軌紙鐵道 + 7 區撕紙毛邊彩紙底塊 + 胃液暖池與小腸微血管紋理，四邊無限延伸不見天際線。
LAYOUT     列車行進中下焦點線，站點主地標與中文立體站牌座落中景銳利帶，遠景小丘與近景大型虛化前景夾道包圍。
MOTION     列車沿 glideSchedule 72 秒平滑推進；前方地標依列車距離透過 hinge 摺線 0°->90° 春彈立起；含咀嚼、蠕動、齒輪、風車與搖擺動畫。
LIFE       紙雕火車蒸氣雲、微觀消化酶/營養金星浮塵、溫柔飄落紙片。
TYPES      crossCard、boxFold、prismFold、layeredCard、holes 拱門與高解析印刷立體站牌。
SOUND      溫暖 Felt-Piano 繪本主旋律領銜，搭配低頻汽笛、紙輪節奏、胃酸暖泡與稀疏低頻紙張翻摺聲。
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

// ---- 1. 初始化 Harness（關閉自動展開與隨機點擊折疊，改由列車行程觸發 Pop-up！） ----
const H = createHarness({
  bounds: { x0: -146, x1: 146, z0: -68, z1: 42 },
  ground: PALETTE.ground,
  stock: '#f8f1e4',
  autoOpen: false,
  roam: true,
  crossTurn: 26,
  view: { pitch: 46, dist: 54, fov: 25, target: [TRAIN_X_START, 1.5, trackZ(TRAIN_X_START) - 5.2] },
  light: {
    key: '#ffe0b8',
    keyIntensity: 3.05,
    keyDir: [-0.72, 0.92, 0.56],
    fill: '#f5e2c9',
    fillIntensity: 0.88,
    sky: '#fff2de',
    ground: '#bca17d',
    leak: PALETTE.shadowTint,
    shadowExtent: 56,
    distance: 112,
    mapSize: 4096,
    softness: 0.28,
    maxPenumbra: 1.35,
  },
  lens: {
    haze: PALETTE.haze,
    hazeStart: 36,
    hazeEnd: 98,
    hazeAmount: 0.28,
    focusBand: 0.34,
    ramp: 0.28,
    maxBlur: 16,
    saturation: 1.0,
    exposure: 0.79,
    contrast: 1.18,
    vignette: 0.04,
  },
});

// ---- 2. 印製橫跨全消化道的 S 型紙雕底板 ----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line }) => {
  washes([PALETTE.groundWarm, PALETTE.groundCool, '#dfd2b8']);

  // 各站區域撕紙背景色塊（邊緣帶白色撕紙毛邊，創造自然區域轉折）
  const zoneSpecs = [
    [-112, -70, -24, 18, '#f0d4ce'],   // 口腔粉暖
    [-72, -42, -22, 16, '#edd0c6'],    // 食道珊瑚粉
    [-44, -14, -24, 17, '#f0d3b6'],    // 胃部暖橘
    [-16, 14, -24, 17, '#eedcb0'],     // 十二指腸金黃
    [12, 44, -25, 18, '#f2d8c3'],      // 小腸蜜桃平原
    [42, 72, -24, 17, '#cfe0d8'],      // 大腸薄荷青
    [70, 118, -24, 18, '#efe1b6'],     // 終點暖陽金
  ];
  for (const [x0, x1, zOff0, zOff1, col] of zoneSpecs) {
    const midZ = trackZ((x0 + x1) * 0.5);
    torn(
      [
        [x0, midZ + zOff0],
        [x1, midZ + zOff0 + 1.5],
        [x1 - 1.2, midZ + zOff1],
        [x0 + 1.2, midZ + zOff1 - 1.5],
      ],
      P2.rgba(col, 0.72),
    );
  }

  // 胃部半月形暖金胃液紙池
  const stZ = trackZ(-28);
  const poolPts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    poolPts.push([-28 + Math.cos(a) * 6.8, stZ - 5.6 + Math.sin(a) * 2.4]);
  }
  torn(poolPts, P2.rgba(PALETTE.acidGold, 0.45), 'rgba(255,248,230,0.75)');

  // 小腸微血管紅藍細紙帶紋理
  for (const [col, dz] of [['#d26458', -3.6], ['#5d86a8', -4.3]]) {
    const capPts = [];
    for (let x = 16; x <= 40; x += 1.5) {
      capPts.push([x, trackZ(x) + dz + Math.sin(x * 0.5) * 0.8]);
    }
    line(capPts, 0.24, P2.rgba(col, 0.55));
  }

  // 沿著 S 曲線鋪設紙鐵道路基（奶油色撕紙道碴帶）
  const railCenterPts = [];
  for (let x = -142; x <= 142; x += 2.0) {
    railCenterPts.push([x, trackZ(x)]);
  }
  torn(bandOf(railCenterPts, 2.35), '#f4ead4', 'rgba(255,250,238,0.85)');
  line(railCenterPts, 2.2, P2.rgba('#dfd0b3', 0.45));

  // 牛皮紙枕木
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

  // 左右雙條鐵軌線
  for (const offset of [-0.92, 0.92]) {
    const railPts = [];
    for (let x = -142; x <= 142; x += 1.5) {
      const z = trackZ(x);
      const ang = trackAngle(x);
      railPts.push([x + Math.sin(ang) * offset, z + Math.cos(ang) * offset]);
    }
    line(railPts, 0.22, PALETTE.railSteel);
  }

  // 地面細微手工筆觸點綴
  for (let i = 0; i < 650; i++) {
    const x = -138 + rnd() * 276;
    const z = -42 + rnd() * 72;
    const rad = (0.06 + rnd() * 0.08) * ppu;
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,249,235,0.55)' : 'rgba(145,112,78,0.22)';
    g.beginPath();
    g.arc(X(x), Z(z), rad, 0, Math.PI * 2);
    g.fill();
  }
});

// ---- 3. 組裝主角列車、7 大站點與 Pop-up 觸發清單 ----
const popList = [];
const registerPopup = makePopRegistrar(H, popList);
const train = createDigestiveTrain(H);
H.scene.add(train.group);

const anim = buildAllStations(H, registerPopup);
const interactions = createOrganInteractions(H, anim.anchors);

// 72 秒行程曲線（兩端留白，經過各站微幅放慢 12% 便於細賞地標）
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

// ---- 4. 環境微生命（火車白紙蒸氣 ＋ 微觀飄浮粒子 ＋ 紙片花瓣） ----
const life = createLife({
  scene: H.scene,
  camera: H.camera,
  heroHeight: 3.2,
  seed: 2026,
  wind: [0.65, -0.35],
  box: { w: 24, d: 18, h: 6.5 },
});

const steamSource = { object: train.loco, offset: [1.75, 3.45, 0] };
life.puffs({ at: [steamSource], rate: 1.6, rise: 0.55, life: 3.4, size: [0.22, 0.42], color: '#fbf5e9' });
life.motes({ count: 32, colors: ['#f2cf7e', '#e99e85', '#8ac4d0'], cut: 'disc', size: [0.05, 0.09], speed: [0.16, 0.38], height: [0.4, 2.8], rise: 0.12 });
life.fallers({ count: 24, colors: ['#f7ecd8', '#f0b89e', '#b6d4c7'], cut: 'petal', size: [0.14, 0.22], fall: [0.45, 0.8], sway: 0.45, land: 5.5 });

// ---- 5. WebGL 正交左上角中文紙質站牌 HUD（錄影時也 100% 清晰、且零 HTML 覆蓋以走 WebCodecs GPU 快速通道！） ----
function createWebGLStationHUD() {
  const cw = 720;
  const ch = 220;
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

  let renderedStationId = -1;
  let lastProgressPct = -1;

  function drawCard(st, progressPct) {
    ctx.clearRect(0, 0, cw, ch);

    // 柔和紙張投影
    ctx.save();
    ctx.shadowColor = 'rgba(58, 36, 22, 0.26)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 8;

    // 圓角奶油紙底板
    const x = 14, y = 12, w = cw - 32, h = ch - 30, r = 18;
    ctx.fillStyle = '#faf2e1';
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 細緻紙紋微點
    const rng = makeRng(st.id * 97);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(130, 96, 60, 0.045)' : 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(x + rng() * w, y + rng() * h, 2, 2);
    }

    // 頂部彩色站牌標籤條
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = st.accent;
    ctx.fillRect(x, y, w, 48);

    // 左側垂直紙書脊色條
    ctx.fillStyle = st.accent;
    ctx.fillRect(x, y, 16, h);

    // 進度條底槽與已走比例
    ctx.fillStyle = 'rgba(58, 36, 22, 0.1)';
    ctx.fillRect(x + 16, y + h - 8, w - 16, 8);
    ctx.fillStyle = st.accent;
    ctx.fillRect(x + 16, y + h - 8, (w - 16) * Math.max(0.03, progressPct), 8);
    ctx.restore();

    // 細雙線墨框
    ctx.strokeStyle = 'rgba(58, 36, 22, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.stroke();

    // 文字內容
    ctx.fillStyle = '#fff9ee';
    ctx.font = '700 23px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(`消化道特快車   •   ${st.code}   •   ${st.en}`, x + 34, y + 25);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 54px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(st.name, x + 34, y + 96);

    ctx.fillStyle = '#6c4d35';
    ctx.font = '700 25px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(st.sub, x + 34, y + 148);

    tex.needsUpdate = true;
  }

  return {
    update(st, progressPct) {
      const pctQuant = Math.round(progressPct * 120);
      if (st.id !== renderedStationId || pctQuant !== lastProgressPct) {
        renderedStationId = st.id;
        lastProgressPct = pctQuant;
        drawCard(st, progressPct);
      }
    },
    render(renderer, frame) {
      const fw = Math.max(320, frame.w || innerWidth);
      const fh = Math.max(240, frame.h || innerHeight);
      hudCam.left = 0;
      hudCam.right = fw;
      hudCam.top = fh;
      hudCam.bottom = 0;
      hudCam.updateProjectionMatrix();

      // 卡片依照畫面短邊自適應縮放（1080p 下約 430x132 px，直式自動縮至安全區內）
      const shortSide = Math.min(fw, fh);
      const cardW = Math.min(fw * 0.72, Math.max(240, shortSide * 0.42));
      const cardH = cardW * (ch / cw);
      const marginX = fw < fh ? fw * 0.115 : Math.max(22, fw * 0.024);
      const marginY = fw < fh ? fh * 0.145 : Math.max(20, fh * 0.028);

      plane.scale.set(cardW, cardH, 1);
      plane.position.set(marginX + cardW * 0.5, fh - marginY - cardH * 0.5, 0);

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

// ---- 6. 音訊、攝影機與互動狀態 ----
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
  const dist = H.frame.aspect < 1 ? 58 : 53;
  const pos = polarCameraPos({ target: targetPos, azim, pitchDeg, dist, time: t, drift: 0.09 });
  return { u, tx, tz, targetPos, pos, azim, pitchDeg, dist };
}

// 驗證攝影機連續性（避免鏡頭瞬移或抽動）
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

// 每一步推進列車、觸發 Pop-up 摺立、驅動站點生物與機械動畫
H.onStep((t, dt) => {
  const u = progressCurve(Math.min(DURATION, Math.max(0, t)));
  const trainX = THREE.MathUtils.lerp(TRAIN_X_START, TRAIN_X_END, u);
  const moving = Math.abs(trainX - lastTrainX) > 0.002;
  lastTrainX = trainX;

  train.placeAt(trainX, t);

  // 觸發進入畫面右側後的物件依序摺立（第 2～7 站在觀眾眼前從平躺彈起！）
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

  // 站點物理動態與「器官 × 列車」互動
  const chewing = trainX >= -93 && trainX <= -74;
  for (let i = 0; i < anim.jaws.length; i++) {
    const chewAmp = chewing ? 0.56 : 0.14;
    const chewFreq = chewing ? 4.8 : 1.8;
    anim.jaws[i].position.y = 4.2 - Math.abs(Math.sin(t * chewFreq)) * chewAmp;
  }

  for (const e of anim.esophagusArches) {
    const dx = e.x - trainX;
    // 列車後方拱門微縮推送，列車正經過處微微舒張撐開，形成真實跟車蠕動波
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
    r.rotation.z = t * 1.45;
  }

  const inColon = trainX >= 46 && trainX <= 66;
  for (const m of anim.microbes) {
    m.handle.pivot.rotation.z = Math.sin(t * (inColon ? 5.2 : 3.0) + m.phase) * (inColon ? 0.18 : 0.1);
    m.handle.pivot.position.y = inColon ? Math.abs(Math.sin(t * 5.2 + m.phase)) * 0.28 : 0;
  }

  // 器官 × 食物車廂紙雕粒子互動
  interactions.update(t, trainX, train.getCarWorld);

  // 更新微生命系統（中心追隨目前視野焦點）
  life.update(dt, H.target);

  // 更新現在所處站點與 HUD
  currentStation = stationForX(trainX);
  hud.update(currentStation, u);

  if (!IS_CAPTURE) {
    audio.stepLive(dt, moving, currentStation);
    onUiUpdate?.({ t, u, trainX, station: currentStation });
  }
});

// 重設事件（供 capture.py 的 restart() 確定性回放使用）
H.onRestart(() => {
  for (const item of popList) {
    item.risen = false;
  }
  lastTrainX = TRAIN_X_START;
  currentStation = STATIONS[0];
  train.placeAt(TRAIN_X_START, 0);
  interactions.update(0, TRAIN_X_START, train.getCarWorld);
  life.reset(H.target);
  hud.update(STATIONS[0], 0);
  audio.resetStationCue();
});

// 啟動引擎
H.start();
train.placeAt(TRAIN_X_START, 0);
hud.update(STATIONS[0], 0);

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

  // 連結 HTML 互動控制列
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
    if (open) renderFact(currentStation);
  }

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

  // 生成 7 站快捷按鈕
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

  // 歡迎開播按鈕（一次解鎖瀏覽器音訊並從頭出發）
  if (btnStartJourney) {
    btnStartJourney.disabled = false;
    btnStartJourney.textContent = '🚂 發車啟程並開啟音樂';
    btnStartJourney.addEventListener('click', () => {
      splash?.classList.add('hidden');
      audio.unlockAndStart();
      jumpToTime(0);
    });
  }

  // 初次開啟先暫停於起點等待點擊啟動，避免使用者還沒準備好火車就開走了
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
