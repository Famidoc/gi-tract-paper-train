// 消化道紙雕模型零件庫：陽光繪本玩具箱風格、品牌 IP 張醫師紙偶車長、食物貨車與擬人化七大站點
import * as THREE from 'three';
import * as P2 from '../lib/paperkit-2d.js';
import {
  makeCard,
  crossCard,
  boxFold,
  prismFold,
  layeredCard,
} from '../lib/paperkit-3d.js';
import { PALETTE, STATIONS, trackZ } from './stations.js';

// 共用種子亂數器
export const makeRng = (seed) => P2.rng(seed);

// 玩具箱手作印刷花紋輔助（漸層 ＋ 紙纖維 ＋ 圓點／條紋／手縫虛線／和紙膠帶貼邊）
export function paintPaperBase(
  baseHex,
  {
    accentHex = null,
    stripes = false,
    dots = false,
    polka = false,
    bricks = false,
    hatch = false,
    windows = false,
    stitch = false,
    washi = false,
    washiHex = '#ffd166',
    shadeAmt = 0.24,
  } = {},
) {
  return (P) => {
    P.gradient(P2.shade(baseHex, 0.14), P2.shade(baseHex, -0.10), 0.48);
    P.felt(0.55);
    if (stripes) P.marks('stripe', { color: accentHex || '#ffffff', alpha: 0.34, size: 0.13 });
    if (bricks) P.marks('brick', { color: accentHex || P2.shade(baseHex, -0.24), alpha: 0.32, size: 0.1 });
    if (dots) P.marks('dot', { color: accentHex || '#ffffff', alpha: 0.36, size: 0.045, density: 0.62 });
    if (hatch) P.marks('hatch', { color: accentHex || P2.shade(baseHex, -0.22), alpha: 0.26, size: 0.06, angle: 0.5 });
    if (windows) P.marks('window', { color: '#fff4b8', dark: P2.shade(baseHex, -0.35), alpha: 0.9, size: 0.12, lit: 0.8 });

    if (polka || stitch || washi) {
      P.draw((g) => {
        const { box } = P;
        if (polka) {
          g.fillStyle = P2.rgba(accentHex || '#ffffff', 0.34);
          const step = Math.max(0.45, Math.min(box.w, box.h) * 0.24);
          const r = step * 0.22;
          let row = 0;
          for (let y = box.y0 + step * 0.35; y < box.y1; y += step * 0.85) {
            const xOff = (row % 2) * (step * 0.5);
            for (let x = box.x0 + xOff + step * 0.3; x < box.x1; x += step) {
              g.beginPath();
              g.arc(x, y, r, 0, Math.PI * 2);
              g.fill();
            }
            row++;
          }
        }
        if (stitch) {
          const pad = Math.min(box.w, box.h) * 0.075;
          g.save();
          g.strokeStyle = P2.rgba('#ffffff', 0.72);
          g.lineWidth = Math.max(P.px * 1.8, Math.min(box.w, box.h) * 0.022);
          g.setLineDash([pad * 1.5, pad * 1.0]);
          g.strokeRect(box.x0 + pad, box.y0 + pad, box.w - pad * 2, box.h - pad * 2);
          g.restore();
        }
        if (washi) {
          g.save();
          const tw = Math.min(box.w, box.h) * 0.52;
          const th = tw * 0.28;
          g.translate(box.x1 - tw * 0.32, box.y1 - th * 0.65);
          g.rotate(-0.48);
          g.fillStyle = P2.rgba(washiHex, 0.76);
          g.fillRect(-tw * 0.5, -th * 0.5, tw, th);
          g.strokeStyle = P2.rgba('#ffffff', 0.45);
          g.lineWidth = Math.max(P.px, th * 0.1);
          g.strokeRect(-tw * 0.48, -th * 0.42, tw * 0.96, th * 0.84);
          g.restore();
        }
      });
    }

    P.innerShade(P2.shade(baseHex, -0.52), { alpha: shadeAmt, blurPx: 8 });
  };
}

// 共用可愛繪本豆豆眼＋紅腮紅表情（注意：paperkit-2d 畫布 y 軸朝上，arc π..2π 為微笑下弧）
function drawCuteFace(
  g,
  cx,
  cy,
  scaleSize,
  { mood = 'happy', cheekCol = '#ff85a1', ink = PALETTE.ink, linePx = 0.04 } = {},
) {
  const s = scaleSize;
  const eyeX = s * 0.22;
  const eyeY = cy + s * 0.08;
  const cheekY = cy - s * 0.06;

  // 粉嫩圓腮紅
  g.fillStyle = P2.rgba(cheekCol, 0.78);
  g.beginPath();
  g.ellipse(cx - s * 0.34, cheekY, s * 0.115, s * 0.075, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(cx + s * 0.34, cheekY, s * 0.115, s * 0.075, 0, 0, Math.PI * 2);
  g.fill();

  // 眼睛
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = Math.max(linePx, s * 0.065);
  g.lineCap = 'round';

  if (mood === 'cheer') {
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.arc(cx + sx * eyeX, eyeY - s * 0.02, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    }
  } else {
    const er = s * 0.082;
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.arc(cx + sx * eyeX, eyeY, er, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(cx + sx * eyeX + er * 0.28, eyeY + er * 0.28, er * 0.34, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink;
    }
  }

  // 微笑嘴巴
  if (mood === 'excited' || mood === 'cheer') {
    g.fillStyle = ink;
    g.beginPath();
    g.arc(cx, cy - s * 0.03, s * 0.15, Math.PI, Math.PI * 2);
    g.closePath();
    g.fill();
    g.fillStyle = '#ff7b9c';
    g.beginPath();
    g.arc(cx, cy - s * 0.10, s * 0.075, 0, Math.PI);
    g.fill();
  } else {
    g.strokeStyle = ink;
    g.lineWidth = Math.max(linePx, s * 0.065);
    g.beginPath();
    g.arc(cx, cy - s * 0.02, s * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  }
}

// 建立支援 Pop-up 摺立註冊的輔助器
export function makePopRegistrar(H, popList) {
  return function registerPopup(pts, paint, opts = {}) {
    const h = H.popup(pts, paint, { res: 1, ...opts });
    const worldX = opts.wx ?? opts.x ?? 0;
    const worldZ = opts.wz ?? opts.z ?? 0;
    const triggerX = opts.triggerX ?? worldX;
    const delay = opts.popDelay ?? 0;
    const isFar = worldZ < trackZ(worldX) - 11.5;
    popList.push({
      handle: h,
      x: triggerX,
      delay,
      isFar,
      risen: false,
      silent: !!opts.silent,
    });
    return h;
  };
}

// 在 paperkit-2d 形狀座標系內繪製高解析繁體中文文字
function drawShapeText(g, text, cx, cy, heightUnits, weight = '900', color = PALETTE.ink) {
  g.save();
  g.translate(cx, cy);
  const k = heightUnits / 100;
  g.scale(k, -k);
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `${weight} 100px "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
  g.fillText(text, 0, 0);
  g.restore();
}

// 繪製繁體中文場景內立體紙站牌（陽光和紙膠帶＋手縫虛線明信片風）
export function createStationSign(H, registerPopup, station, x, z, { yaw = -0.18, scale = 1.0 } = {}) {
  const w = 5.1;
  const legW = 0.28;
  const boardH = 2.3;
  const boardY = 1.25;

  const pts = [
    [-w / 2, 0],
    [-w / 2 + legW * 1.4, 0],
    [-w / 2 + legW * 1.4, boardY],
    [w / 2 - legW * 1.4, boardY],
    [w / 2 - legW * 1.4, 0],
    [w / 2, 0],
    [w / 2, boardY + boardH],
    [-w / 2, boardY + boardH],
  ];

  const paint = (P) => {
    const { box, g } = P;
    P.fill(PALETTE.cream);
    P.felt(0.45);
    P.draw(() => {
      // 糖果木積木雙柱
      g.fillStyle = PALETTE.railTie;
      g.fillRect(box.x0, box.y0, box.w * 0.14, boardY + 0.1);
      g.fillRect(box.x1 - box.w * 0.14, box.y0, box.w * 0.14, boardY + 0.1);

      const by = box.y0 + boardY;
      g.fillStyle = PALETTE.cream;
      g.fillRect(box.x0, by, box.w, boardH);

      // 頂部馬卡龍色帶＋小圓點
      g.fillStyle = station.accent;
      g.fillRect(box.x0 + 0.08, by + boardH * 0.72, box.w - 0.16, boardH * 0.24);
      g.fillStyle = P2.rgba('#ffffff', 0.32);
      for (let dx = 0.35; dx < box.w - 0.35; dx += 0.48) {
        g.beginPath();
        g.arc(box.x0 + dx, by + boardH * 0.84, 0.06, 0, Math.PI * 2);
        g.fill();
      }

      // 手縫虛線內框
      g.save();
      g.strokeStyle = P2.rgba(station.accent, 0.75);
      g.lineWidth = 0.055;
      g.setLineDash([0.18, 0.12]);
      g.strokeRect(box.x0 + 0.15, by + 0.11, box.w - 0.3, boardH - 0.22);
      g.restore();

      // 右上角斜貼彩色和紙膠帶
      g.save();
      g.translate(box.x1 - 0.55, by + boardH - 0.14);
      g.rotate(-0.38);
      g.fillStyle = P2.rgba('#ffd166', 0.85);
      g.fillRect(-0.6, -0.16, 1.2, 0.32);
      g.restore();

      const cx = box.x0 + box.w * 0.5;
      drawShapeText(g, `${station.code}  ${station.en}`, cx, by + boardH * 0.84, 0.27, '700', '#ffffff');
      drawShapeText(g, station.name, cx, by + boardH * 0.48, 0.66, '900', PALETTE.ink);
      drawShapeText(g, station.sub, cx, by + boardH * 0.20, 0.25, '700', '#635273');
    });
    P.innerShade('#8b93c9', { alpha: 0.16, blurPx: 5 });
  };

  return registerPopup(pts, paint, {
    x,
    z,
    yaw,
    scale,
    res: 1.5,
    triggerX: x,
    popDelay: 0.08,
  });
}

// ================= 主角：消化道特快車 ＋ 張醫師紙偶車長（品牌 IP） =================

export function createDigestiveTrain(H) {
  const trainGroup = new THREE.Group();
  const paper = H.paper;
  const baseOpts = { paper, thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 56, effects: 1 };

  // 繽紛玩具積木輪子
  const wheels = [];
  function makeWheel(r, x, y, z, rimHex = PALETTE.locoBody) {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r + r]);
    }
    const wCard = makeCard(pts, {
      ...baseOpts,
      thickness: 0.07,
      folds: [],
      back: 'mirror',
      paint: (P) => {
        P.fill('#453752');
        P.draw((g) => {
          const { box } = P;
          const cx = box.x0 + box.w * 0.5;
          const cy = box.y0 + box.h * 0.5;
          g.strokeStyle = rimHex;
          g.lineWidth = Math.max(P.px * 2, box.w * 0.11);
          g.beginPath();
          g.arc(cx, cy, box.w * 0.36, 0, Math.PI * 2);
          g.stroke();

          g.fillStyle = PALETTE.locoGold;
          g.beginPath();
          g.arc(cx, cy, box.w * 0.2, 0, Math.PI * 2);
          g.fill();

          g.strokeStyle = '#fff9eb';
          g.lineWidth = Math.max(P.px * 2, box.w * 0.075);
          g.beginPath();
          g.moveTo(cx, box.y0 + box.h * 0.16);
          g.lineTo(cx, box.y0 + box.h * 0.84);
          g.moveTo(box.x0 + box.w * 0.16, cy);
          g.lineTo(box.x0 + box.w * 0.84, cy);
          g.stroke();
        });
      },
    });
    wCard.geometry.translate(0, -r, 0);
    wCard.position.set(x, y + r, z);
    wheels.push(wCard);
    return wCard;
  }

  // --- 1. 糖果積木蒸汽機車頭 (Loco) ---
  const loco = new THREE.Group();
  trainGroup.add(loco);

  const cab = boxFold({
    w: 2.35,
    d: 2.1,
    wallH: 2.35,
    roofH: 0.78,
    overhang: 0.18,
    paper,
    seed: 101,
    paints: {
      front: (P) => {
        const { box, g } = P;
        P.fill(PALETTE.locoBody);
        P.felt(0.45);
        P.draw(() => {
          // 奶油腰線與手縫虛線
          g.fillStyle = PALETTE.locoCream;
          g.fillRect(box.x0, box.y0 + box.h * 0.42, box.w, box.h * 0.12);
          // 雙窗格
          g.fillStyle = '#dff6ff';
          g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.59, box.w * 0.28, box.h * 0.26);
          g.fillRect(box.x0 + box.w * 0.57, box.y0 + box.h * 0.59, box.w * 0.28, box.h * 0.26);
          g.strokeStyle = PALETTE.ink;
          g.lineWidth = Math.max(P.px * 1.5, box.w * 0.025);
          g.strokeRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.59, box.w * 0.28, box.h * 0.26);
          g.strokeRect(box.x0 + box.w * 0.57, box.y0 + box.h * 0.59, box.w * 0.28, box.h * 0.26);

          // 陽光金 GI-01 銘牌
          g.fillStyle = PALETTE.locoGold;
          g.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.13, box.w * 0.46, box.h * 0.23);
          drawShapeText(g, 'GI-01', box.x0 + box.w * 0.39, box.y0 + box.h * 0.245, box.h * 0.145, '900', PALETTE.ink);

          // 致敬張醫師單車精神的迷你單車圓形徽章
          const bx = box.x0 + box.w * 0.78;
          const by = box.y0 + box.h * 0.24;
          const br = box.w * 0.095;
          g.fillStyle = '#fff9eb';
          g.beginPath();
          g.arc(bx, by, br, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = '#4ecdc4';
          g.lineWidth = Math.max(P.px * 1.5, box.w * 0.02);
          g.beginPath();
          g.arc(bx - br * 0.42, by - br * 0.12, br * 0.26, 0, Math.PI * 2);
          g.stroke();
          g.beginPath();
          g.arc(bx + br * 0.42, by - br * 0.12, br * 0.26, 0, Math.PI * 2);
          g.stroke();
          g.beginPath();
          g.moveTo(bx - br * 0.42, by - br * 0.12);
          g.lineTo(bx, by + br * 0.25);
          g.lineTo(bx + br * 0.42, by - br * 0.12);
          g.stroke();

          // 手縫虛線框
          g.save();
          g.strokeStyle = P2.rgba('#ffffff', 0.65);
          g.lineWidth = Math.max(P.px * 1.5, box.w * 0.018);
          g.setLineDash([box.w * 0.06, box.w * 0.04]);
          g.strokeRect(box.x0 + box.w * 0.05, box.y0 + box.h * 0.06, box.w * 0.9, box.h * 0.88);
          g.restore();
        });
        P.innerShade('#9e3442', { alpha: 0.22, blurPx: 5 });
      },
      gable: paintPaperBase(PALETTE.locoBody, { polka: true, stitch: true }),
      roof: paintPaperBase(PALETTE.locoCream, { stripes: true, accentHex: PALETTE.locoGold }),
    },
  });
  cab.position.set(-1.1, 0.55, 1.05);
  loco.add(cab);

  // 薄荷青配檸檬金條紋鍋爐主體
  const octPts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    octPts.push([Math.cos(a) * 0.85, Math.sin(a) * 0.85]);
  }
  const boiler = prismFold(octPts, {
    h: 2.5,
    roof: 'flat',
    paper,
    seed: 105,
    center: true,
    paints: {
      wall: paintPaperBase(PALETTE.locoSky, { accentHex: PALETTE.locoGold, stripes: true, polka: true }),
      roof: paintPaperBase(PALETTE.locoGold),
    },
  });
  boiler.rotation.z = -Math.PI / 2;
  boiler.position.set(1.15, 1.45, 0);
  loco.add(boiler);

  // 超萌前臉貼片
  const facePts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    facePts.push([Math.cos(a) * 0.8, Math.sin(a) * 0.8 + 0.8]);
  }
  const trainFace = makeCard(facePts, {
    ...baseOpts,
    folds: [],
    paint: (P) => {
      const { box, g } = P;
      P.fill(PALETTE.locoCream);
      P.felt(0.35);
      P.draw(() => {
        const cx = box.x0 + box.w * 0.5;
        const cy = box.y0 + box.h * 0.48;
        drawCuteFace(g, cx, cy, box.w * 0.78, { mood: 'excited', linePx: P.px * 2 });
        // 額頭小金星
        g.fillStyle = PALETTE.locoGold;
        g.beginPath();
        g.arc(cx, box.y1 - box.h * 0.16, box.w * 0.085, 0, Math.PI * 2);
        g.fill();
      });
    },
  });
  trainFace.geometry.translate(0, -0.8, 0);
  trainFace.rotation.y = Math.PI / 2;
  trainFace.position.set(2.43, 1.45, 0);
  loco.add(trainFace);

  // 檸檬金十字煙囪
  const chimneyPts = [[-0.36, 0], [0.36, 0], [0.46, 0.9], [0.3, 1.1], [-0.3, 1.1], [-0.46, 0.9]];
  const chimney = crossCard(chimneyPts, {
    ...baseOpts,
    paint: paintPaperBase(PALETTE.locoGold, { accentHex: PALETTE.locoBody, stripes: true }),
  });
  chimney.position.set(1.75, 2.2, 0);
  loco.add(chimney);

  // 糖果藍底盤
  const chassis = makeCard(P2.shape.rect(4.75, 0.45), {
    ...baseOpts,
    thickness: 1.9,
    paint: paintPaperBase('#5b6f94', { stitch: true }),
  });
  chassis.position.set(0.15, 0.32, 0);
  loco.add(chassis);

  // 繽紛玩具車輪
  const locoRimColors = [PALETTE.locoBody, PALETTE.locoGold, PALETTE.carBlue, PALETTE.carTeal];
  [-1.45, -0.25, 0.95, 1.95].forEach((wx, idx) => {
    const rim = locoRimColors[idx % locoRimColors.length];
    loco.add(makeWheel(0.45, wx, 0.05, 1.02, rim));
    loco.add(makeWheel(0.45, wx, 0.05, -1.02, rim));
  });

  // --- 品牌 IP 吉祥物：「張醫師紙偶車長（Famidoc Conductor）」 ---
  const conductorGroup = new THREE.Group();
  conductorGroup.position.set(0.32, 1.55, 1.14);
  conductorGroup.rotation.y = 0.06;
  loco.add(conductorGroup);

  const docBodyPts = [
    [-0.54, 0],
    [0.54, 0],
    [0.62, 0.88],
    [0.46, 1.04],
    [0.54, 1.44],
    [0.32, 1.80],
    [-0.32, 1.80],
    [-0.54, 1.44],
    [-0.46, 1.04],
    [-0.62, 0.88],
  ];
  const docBody = makeCard(docBodyPts, {
    ...baseOpts,
    thickness: 0.1,
    folds: [],
    back: 'mirror',
    pxPerUnit: 72,
    paint: (P) => {
      const { box, g } = P;
      P.fill('#fffdf8');
      P.felt(0.35);
      P.draw(() => {
        const cx = box.x0 + box.w * 0.5;
        // 黃色小背包側緣探出
        g.fillStyle = PALETTE.locoGold;
        g.fillRect(box.x0 + 0.02, box.y0 + box.h * 0.16, box.w * 0.14, box.h * 0.36);

        // 晴空藍醫師袍領邊＋領帶，讓白色袍身在鏡頭前輪廓分明
        g.strokeStyle = '#54b4eb';
        g.lineWidth = Math.max(P.px * 2, box.w * 0.045);
        g.strokeRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.04, box.w * 0.68, box.h * 0.5);

        g.fillStyle = '#ff6b6b';
        g.beginPath();
        g.moveTo(cx, box.y0 + box.h * 0.52);
        g.lineTo(cx - box.w * 0.09, box.y0 + box.h * 0.24);
        g.lineTo(cx, box.y0 + box.h * 0.14);
        g.lineTo(cx + box.w * 0.09, box.y0 + box.h * 0.24);
        g.closePath();
        g.fill();

        // 醫師聽診器（天藍導管＋暖金聽診頭）
        g.strokeStyle = '#2563eb';
        g.lineWidth = Math.max(P.px * 2, box.w * 0.06);
        g.beginPath();
        g.arc(cx, box.y0 + box.h * 0.45, box.w * 0.25, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
        g.fillStyle = PALETTE.locoGold;
        g.beginPath();
        g.arc(cx + box.w * 0.21, box.y0 + box.h * 0.26, box.w * 0.085, 0, Math.PI * 2);
        g.fill();

        // 溫潤臉龐
        const headY = box.y0 + box.h * 0.72;
        g.fillStyle = '#ffe0c2';
        g.beginPath();
        g.arc(cx, headY, box.w * 0.35, 0, Math.PI * 2);
        g.fill();

        // 可愛微笑與紅腮紅
        drawCuteFace(g, cx, headY - box.h * 0.01, box.w * 0.64, { mood: 'happy', linePx: P.px * 1.8 });

        // 張醫師圓框小眼鏡
        g.strokeStyle = PALETTE.ink;
        g.lineWidth = Math.max(P.px * 1.6, box.w * 0.036);
        g.beginPath();
        g.arc(cx - box.w * 0.14, headY + box.h * 0.04, box.w * 0.115, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(cx + box.w * 0.14, headY + box.h * 0.04, box.w * 0.115, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.moveTo(cx - box.w * 0.025, headY + box.h * 0.04);
        g.lineTo(cx + box.w * 0.025, headY + box.h * 0.04);
        g.stroke();

        // 晴空藍車長帽＋小紅愛心帽徽
        g.fillStyle = '#54b4eb';
        g.fillRect(box.x0 + box.w * 0.13, box.y0 + box.h * 0.86, box.w * 0.74, box.h * 0.14);
        g.fillStyle = '#35283d';
        g.fillRect(box.x0 + box.w * 0.09, box.y0 + box.h * 0.84, box.w * 0.82, box.h * 0.045);
        g.fillStyle = '#ff6b6b';
        g.beginPath();
        g.arc(cx, box.y0 + box.h * 0.93, box.w * 0.075, 0, Math.PI * 2);
        g.fill();
      });
    },
  });
  conductorGroup.add(docBody);

  // 可揮動的右手小紙臂
  const armPts = [[-0.1, 0], [0.1, 0], [0.12, 0.54], [-0.12, 0.54]];
  const conductorArm = makeCard(armPts, {
    ...baseOpts,
    thickness: 0.06,
    folds: [],
    back: 'mirror',
    paint: (P) => {
      P.fill('#fffdf8');
      P.draw((g) => {
        g.fillStyle = '#ffe0c2';
        g.beginPath();
        g.arc(P.box.x0 + P.box.w * 0.5, P.box.y1 - 0.1, 0.1, 0, Math.PI * 2);
        g.fill();
      });
    },
  });
  conductorArm.position.set(0.48, 0.76, 0.08);
  conductorGroup.add(conductorArm);

  // --- 2. 三節糖果色開放貨車廂 ---
  const cars = [];
  const foodGroups = [];

  function buildFoodCar(carColor, seedBase, makeStages) {
    const car = new THREE.Group();
    trainGroup.add(car);
    const box = prismFold([[-1.7, -0.9], [1.7, -0.9], [1.7, 0.9], [-1.7, 0.9]], {
      h: 0.72,
      roof: 'none',
      paper,
      seed: seedBase,
      center: true,
      paints: {
        wall: paintPaperBase(carColor, { accentHex: '#ffffff', stripes: true, polka: true, stitch: true }),
      },
    });
    box.position.set(0, 0.42, 0);
    car.add(box);

    const deck = makeCard(P2.shape.rect(3.45, 0.22), {
      ...baseOpts,
      thickness: 1.82,
      paint: paintPaperBase('#f0a35c'),
    });
    deck.position.set(0, 0.35, 0);
    car.add(deck);

    car.add(makeWheel(0.36, -1.05, 0.05, 0.98, carColor));
    car.add(makeWheel(0.36, 1.05, 0.05, 0.98, PALETTE.locoGold));
    car.add(makeWheel(0.36, -1.05, 0.05, -0.98, carColor));
    car.add(makeWheel(0.36, 1.05, 0.05, -0.98, PALETTE.locoGold));

    const stages = makeStages().map((builder, idx) => {
      const g = new THREE.Group();
      g.position.set(0, idx === 0 ? 0.92 : 0.85, 0);
      g.scale.setScalar(idx === 0 ? 1.16 : 1.12);
      builder(g);
      g.visible = idx === 0;
      car.add(g);
      return g;
    });

    cars.push(car);
    foodGroups.push(stages);
    return car;
  }

  const addMoundGroup = (g, count, colA, colB, seed, { w = 0.65, h = 0.52, span = 1.9 } = {}) => {
    const r = makeRng(seed);
    for (let i = 0; i < count; i++) {
      const ball = crossCard(P2.shape.mound(r, { w, h, lobes: 5, depth: 0.18 }), {
        ...baseOpts,
        paint: paintPaperBase(i % 2 ? colA : colB, { dots: true }),
      });
      const px = count === 1 ? 0 : -span * 0.5 + (i / (count - 1)) * span;
      ball.position.set(px, 0, (r() - 0.5) * 0.62);
      ball.rotation.y = r() * Math.PI;
      g.add(ball);
    }
  };

  // 第 4 階段主角：健康黃金香蕉便便（超萌微笑表情）
  const buildHealthyBananaModel = (g) => {
    const bananaPts = [
      [-1.18, 0.25], [-0.85, 0.05], [0, 0.0], [0.85, 0.05], [1.18, 0.28],
      [1.24, 0.62], [0.85, 0.82], [0, 0.9], [-0.85, 0.82], [-1.24, 0.58],
    ];
    const body = makeCard(bananaPts, {
      ...baseOpts,
      thickness: 0.42,
      back: 'mirror',
      paint: (P) => {
        const { box, g: gg } = P;
        P.gradient('#ffd166', '#e89d38', 0.4);
        P.felt(0.45);
        P.draw(() => {
          const cx = box.x0 + box.w * 0.5;
          const cy = box.y0 + box.h * 0.52;
          drawCuteFace(gg, cx, cy, box.w * 0.42, { mood: 'cheer', linePx: P.px * 2 });
        });
        P.innerShade('#8b5214', { alpha: 0.22, blurPx: 5 });
      },
    });
    body.position.set(0, 0.05, 0.08);
    body.rotation.y = 0.08;
    g.add(body);

    for (const [lx, lz, ang] of [[-0.95, -0.22, -0.4], [0.95, -0.18, 0.4]]) {
      const leaf = makeCard([[0, 0], [0.28, 0.2], [0.15, 0.58], [-0.15, 0.58], [-0.28, 0.2]], {
        ...baseOpts,
        thickness: 0.08,
        back: 'mirror',
        paint: paintPaperBase('#4fd1a5', { dots: true }),
      });
      leaf.position.set(lx, 0.08, lz);
      leaf.rotation.z = ang;
      g.add(leaf);
    }
  };

  // 第 1 車廂：微笑吐司 ＋ 可愛飯糰
  buildFoodCar(PALETTE.carBlue, 201, () => [
    (g) => {
      const toast = makeCard([[-0.55, 0], [0.55, 0], [0.62, 0.75], [0.42, 1.15], [-0.42, 1.15], [-0.62, 0.75]], {
        ...baseOpts,
        thickness: 0.35,
        back: 'mirror',
        paint: (P) => {
          P.fill('#ffe099');
          P.draw((gg) => {
            gg.fillStyle = '#c47b3b';
            gg.fillRect(P.box.x0, P.box.y1 - P.box.h * 0.14, P.box.w, P.box.h * 0.14);
            drawCuteFace(gg, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.48, P.box.w * 0.65, {
              mood: 'happy',
              linePx: P.px * 1.8,
            });
          });
          P.innerShade('#a3632a', { alpha: 0.22, blurPx: 5 });
        },
      });
      toast.position.set(-0.62, 0, 0.15);
      toast.rotation.y = 0.25;

      const onigiri = crossCard([[-0.52, 0], [0.52, 0], [0.14, 0.92], [-0.14, 0.92]], {
        ...baseOpts,
        paint: (P) => {
          P.fill('#fffdf8');
          P.draw((gg) => {
            gg.fillStyle = '#2d5a42';
            gg.fillRect(P.box.x0 + P.box.w * 0.2, P.box.y0, P.box.w * 0.6, P.box.h * 0.36);
            drawCuteFace(gg, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.58, P.box.w * 0.48, {
              mood: 'cheer',
              linePx: P.px * 1.6,
            });
          });
        },
      });
      onigiri.position.set(0.62, 0, -0.08);
      g.add(toast, onigiri);
    },
    (g) => addMoundGroup(g, 5, '#ffd166', '#fff2cc', 211),
    (g) => addMoundGroup(g, 7, '#ffcf5c', '#ffa94d', 221, { w: 0.56, h: 0.42 }),
    (g) => addMoundGroup(g, 2, '#f5cc7a', '#e3b25a', 231, { w: 0.42, h: 0.3, span: 0.9 }),
    buildHealthyBananaModel,
  ]);

  // 第 2 車廂：微笑太陽蛋 ＋ 彩色紙雕小魚
  buildFoodCar(PALETTE.carTeal, 202, () => [
    (g) => {
      const egg = makeCard(P2.shape.mound(makeRng(9), { w: 1.25, h: 0.95, lobes: 6, depth: 0.15 }), {
        ...baseOpts,
        thickness: 0.2,
        back: 'mirror',
        paint: (P) => {
          P.fill('#fffdf8');
          P.draw((gg) => {
            const cx = P.box.x0 + P.box.w * 0.5;
            const cy = P.box.y0 + P.box.h * 0.45;
            gg.fillStyle = '#ffbc38';
            gg.beginPath();
            gg.arc(cx, cy, P.box.w * 0.24, 0, Math.PI * 2);
            gg.fill();
            drawCuteFace(gg, cx, cy, P.box.w * 0.42, { mood: 'happy', linePx: P.px * 1.6 });
          });
        },
      });
      egg.position.set(-0.6, 0, 0.1);
      egg.rotation.y = 0.2;

      const fish = makeCard([[-0.65, 0.35], [-0.2, 0.72], [0.55, 0.62], [0.85, 0.85], [0.72, 0.35], [0.85, 0], [0.55, 0.16], [-0.2, 0.08]], {
        ...baseOpts,
        thickness: 0.22,
        back: 'mirror',
        paint: (P) => {
          paintPaperBase('#54b4eb', { accentHex: '#fff9eb', stripes: true })(P);
          P.draw((gg) => {
            drawCuteFace(gg, P.box.x0 + P.box.w * 0.32, P.box.y0 + P.box.h * 0.54, P.box.w * 0.28, {
              mood: 'happy',
              linePx: P.px * 1.5,
            });
          });
        },
      });
      fish.position.set(0.55, 0.05, -0.1);
      fish.rotation.y = -0.18;
      g.add(egg, fish);
    },
    (g) => addMoundGroup(g, 5, '#ffd478', '#7ed6f5', 212),
    (g) => addMoundGroup(g, 7, '#ffc76b', '#ff9e66', 222, { w: 0.56, h: 0.42 }),
    (g) => addMoundGroup(g, 1, '#f0be7d', '#e5a468', 232, { w: 0.38, h: 0.26, span: 0.5 }),
    (g) => addMoundGroup(g, 2, '#ffe078', '#ffd166', 242, { w: 0.32, h: 0.25, span: 0.9 }),
  ]);

  // 第 3 車廂：微笑紅蘋果 ＋ 花椰菜 ＋ 紅蘿蔔
  buildFoodCar(PALETTE.carOchre, 203, () => [
    (g) => {
      const apple = crossCard(P2.shape.mound(makeRng(15), { w: 0.92, h: 0.85, lobes: 4, depth: 0.12 }), {
        ...baseOpts,
        paint: (P) => {
          P.fill('#ff6b6b');
          P.draw((gg) => {
            gg.fillStyle = '#4fd1a5';
            gg.fillRect(P.box.x0 + P.box.w * 0.48, P.box.y1 - P.box.h * 0.18, P.box.w * 0.14, P.box.h * 0.18);
            drawCuteFace(gg, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.46, P.box.w * 0.56, {
              mood: 'happy',
              linePx: P.px * 1.6,
            });
          });
        },
      });
      apple.position.set(-0.75, 0, 0.1);

      const broc = crossCard(P2.shape.mound(makeRng(19), { w: 1.0, h: 1.05, lobes: 7, depth: 0.2 }), {
        ...baseOpts,
        paint: (P) => {
          P.fill('#43c59e');
          P.draw((gg) => {
            gg.fillStyle = '#a8e6cf';
            gg.fillRect(P.box.x0 + P.box.w * 0.36, P.box.y0, P.box.w * 0.28, P.box.h * 0.42);
            drawCuteFace(gg, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.62, P.box.w * 0.5, {
              mood: 'cheer',
              linePx: P.px * 1.5,
            });
          });
        },
      });
      broc.position.set(0.2, 0, -0.1);

      const carrot = makeCard([[-0.35, 0], [0.35, 0], [0.16, 1.0], [-0.16, 1.0]], {
        ...baseOpts,
        thickness: 0.18,
        back: 'mirror',
        paint: paintPaperBase('#ff924c', { accentHex: '#43c59e', stripes: true }),
      });
      carrot.position.set(0.95, 0, 0.12);
      carrot.rotation.z = -0.22;
      g.add(apple, broc, carrot);
    },
    (g) => addMoundGroup(g, 5, '#6ee7b7', '#ff9f66', 213),
    (g) => addMoundGroup(g, 7, '#8be8a8', '#ffd166', 223, { w: 0.56, h: 0.44 }),
    (g) => addMoundGroup(g, 5, '#4fd1a5', '#7be3bc', 233, { w: 0.58, h: 0.48, span: 1.85 }),
    (g) => addMoundGroup(g, 3, '#68d8ad', '#99ecc8', 243, { w: 0.42, h: 0.34, span: 1.2 }),
  ]);

  const offsets = [0, -4.7, -9.1, -13.5];
  const segments = [loco, ...cars];
  let lastX = -999;
  let wheelAngle = 0;

  function placeAt(headX, time) {
    const dx = lastX === -999 ? 0 : headX - lastX;
    lastX = headX;
    wheelAngle -= dx * 1.15;
    for (const w of wheels) w.rotation.z = wheelAngle;

    for (let i = 0; i < segments.length; i++) {
      const sx = headX + offsets[i];
      const sz = trackZ(sx);
      const dz = trackZ(sx + 0.4) - trackZ(sx - 0.4);
      const yaw = Math.atan2(-dz, 0.8);
      // 更歡樂有彈性的節奏微跳
      segments[i].position.set(sx, 0.04 + Math.abs(Math.sin(time * 9.5 + i * 0.9)) * 0.036, sz);
      segments[i].rotation.y = yaw;
    }

    // 張醫師紙偶車長開心揮手＋微彈跳
    conductorArm.rotation.z = -0.35 + Math.sin(time * 6.8) * 0.42;
    conductorGroup.position.y = 1.55 + Math.abs(Math.sin(time * 5.2)) * 0.05;

    const stageIdx = headX < -80 ? 0 : headX < -24 ? 1 : headX < 28 ? 2 : headX < 58 ? 3 : 4;
    for (const stages of foodGroups) {
      for (let s = 0; s < stages.length; s++) {
        stages[s].visible = s === stageIdx;
      }
    }
  }

  return {
    group: trainGroup,
    loco,
    placeAt,
    getChimneyWorld(out = new THREE.Vector3()) {
      loco.updateMatrixWorld(true);
      out.set(1.75, 3.45, 0).applyMatrix4(loco.matrixWorld);
      return out;
    },
    getCarWorld(carIdx, out = new THREE.Vector3()) {
      const car = cars[Math.max(0, Math.min(cars.length - 1, carIdx))];
      car.updateMatrixWorld(true);
      out.set(0, 1.35, 0).applyMatrix4(car.matrixWorld);
      return out;
    },
  };
}

// ================= 七大站點擬人化立體紙雕地標 =================

export function buildAllStations(H, registerPopup) {
  const anim = {
    jaws: [],
    esophagusArches: [],
    boilerHandle: null,
    gears: [],
    bubbles: [],
    villi: [],
    windmills: [],
    microbes: [],
    flags: [],
    anchors: {
      salivaDrop: null,
      stomachTop: null,
      gallTop: null,
      pancreasTop: null,
      villiTips: [],
      waterTower: null,
      finishArch: null,
    },
  };
  const r = makeRng(777);

  const midPalette = ['#ffadc2', '#99e2ff', '#ffe28a', '#98ebd2', '#ffc7a3', '#c8b6ff'];

  // 預印共用樹叢貼圖池（6 色 × 2 花紋 = 12 組），大幅減少行動端 GPU 貼圖數量
  const bioDecorPool = [];
  for (let ci = 0; ci < midPalette.length; ci++) {
    for (let si = 0; si < 2; si++) {
      const h0 = 2.8;
      const w0 = h0 * 0.72;
      const pts0 = P2.roughen(P2.shape.mound(r, { w: w0, h: h0, lobes: 6, depth: 0.28 }), r);
      const useStripe = si === 1;
      const materials = H.printed(pts0, paintPaperBase(midPalette[ci], { polka: !useStripe, stripes: useStripe }), {
        res: 0.85,
        cross: true,
      });
      bioDecorPool.push({ pts: pts0, materials, col: midPalette[ci] });
    }
  }

  // 通用馬卡龍十字插片小裝飾（共用貼圖池＋縮放變體）
  function addBioDecor(x, z, col, h = 2.6, sway = 0.5) {
    const ci = midPalette.indexOf(col);
    const poolIdx = ci >= 0 ? ci * 2 + (r() < 0.35 ? 1 : 0) : Math.floor(r() * bioDecorPool.length);
    const variant = bioDecorPool[poolIdx];
    return registerPopup(variant.pts, null, {
      x,
      z,
      scale: h / 2.8,
      cross: 'full',
      sway,
      materials: variant.materials,
      triggerX: x,
    });
  }

  // --- 01 口腔站 (x = -84) ---
  {
    const st = STATIONS[0];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 5.4, tz - 5.2, { yaw: -0.15 });

    const archGroup = new THREE.Group();
    const archPts = [[-6.5, 0], [-4.8, 0], [-4.4, 3.5], [0, 5.2], [4.4, 3.5], [4.8, 0], [6.5, 0], [6.8, 4.6], [0, 7.6], [-6.8, 4.6]];
    const archCard = makeCard(archPts, {
      paper: H.paper,
      thickness: 0.14,
      edgeWidth: 0.08,
      paint: paintPaperBase(PALETTE.oralPink, { accentHex: '#fff5f7', stripes: true, polka: true, stitch: true }),
    });
    archGroup.add(archCard);

    const upperJaw = new THREE.Group();
    upperJaw.position.set(0, 4.2, 0.25);
    for (let i = -3; i <= 3; i++) {
      const tooth = makeCard([[-0.42, 0], [0.42, 0], [0.32, -0.95], [-0.32, -0.95]], {
        paper: H.paper,
        thickness: 0.1,
        edgeWidth: 0.04,
        folds: [],
        paint: paintPaperBase('#fffef9', { shadeAmt: 0.12 }),
      });
      tooth.position.set(i * 0.96, 0, 0);
      upperJaw.add(tooth);
    }
    archGroup.add(upperJaw);
    anim.jaws.push(upperJaw);

    for (let i = -3; i <= 3; i++) {
      const tooth = makeCard([[-0.4, 0], [0.4, 0], [0.34, 0.78], [-0.34, 0.78]], {
        paper: H.paper,
        thickness: 0.1,
        edgeWidth: 0.04,
        paint: paintPaperBase('#fffef9', { shadeAmt: 0.12 }),
      });
      tooth.position.set(i * 0.94, 0, 0.35);
      archGroup.add(tooth);
    }

    const tongue = makeCard([[-3.6, 0], [3.6, 0], [3.1, 1.35], [0, 1.85], [-3.1, 1.35]], {
      paper: H.paper,
      thickness: 0.12,
      edgeWidth: 0.05,
      paint: paintPaperBase('#ff758f', { dots: true }),
    });
    tongue.position.set(0, 0, 0.95);
    tongue.rotation.x = -0.35;
    archGroup.add(tongue);

    registerPopup(null, null, {
      node: archGroup,
      height: 7.6,
      x: cx - 1.5,
      z: tz - 7.8,
      yaw: 0.08,
      triggerX: cx - 2,
    });

    // 微笑「唾液澱粉酶」水滴小精靈亭
    const dropPts = [[0, 0], [1.4, 0.6], [1.1, 2.3], [0, 3.6], [-1.1, 2.3], [-1.4, 0.6]];
    const paintDrop = (hex) => (P) => {
      paintPaperBase(hex, { polka: true })(P);
      P.draw((g) => {
        drawCuteFace(g, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.42, P.box.w * 0.52, {
          mood: 'cheer',
          linePx: P.px * 2,
        });
      });
    };
    registerPopup(dropPts, paintDrop('#56ccf2'), {
      x: cx - 8.2,
      z: tz - 4.6,
      cross: 'full',
      sway: 0.35,
      triggerX: cx - 5,
    });
    registerPopup(dropPts, paintDrop('#7cd9f7'), {
      x: cx + 1.8,
      z: tz - 4.4,
      cross: 'full',
      scale: 0.78,
      sway: 0.4,
      triggerX: cx,
      popDelay: 0.12,
    });
    anim.anchors.salivaDrop = [cx + 1.8, 2.8, tz - 4.4];
    anim.anchors.salivaDropL = [cx - 8.2, 3.5, tz - 4.6];

    addBioDecor(cx - 10, tz + 4.5, '#ff9eb5', 2.4);
    addBioDecor(cx + 8.5, tz - 10.5, '#ffd166', 3.0);
  }

  // --- 02 食道站 (x = -56) ---
  {
    const st = STATIONS[1];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx - 5.2, tz - 5.4, { yaw: 0.16 });

    for (let i = 0; i < 5; i++) {
      const ax = cx - 4.5 + i * 3.1;
      const az = trackZ(ax);
      const outerR = 4.2;
      const innerR = 2.85;
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const a = (k / 12) * Math.PI;
        pts.push([-Math.cos(a) * outerR, Math.sin(a) * outerR]);
      }
      const hole = [];
      for (let k = 12; k >= 0; k--) {
        const a = (k / 12) * Math.PI;
        hole.push([-Math.cos(a) * innerR, Math.sin(a) * innerR]);
      }
      const archCol = i % 2 ? PALETTE.esophagusRose : '#ffa094';
      const h = registerPopup(pts, paintPaperBase(archCol, { stripes: true, polka: i % 2 === 0 }), {
        x: ax,
        z: az - 0.6,
        yaw: 0.35,
        holes: [hole],
        triggerX: ax,
        popDelay: i * 0.05,
      });
      anim.esophagusArches.push({ handle: h, x: ax, phase: i * 0.9 });
    }

    const gate = boxFold({
      w: 2.8,
      d: 2.2,
      wallH: 2.6,
      roofH: 1.4,
      paper: H.paper,
      seed: 302,
      paints: {
        front: (P) => {
          paintPaperBase('#ffe5d4', { stitch: true, washi: true, washiHex: '#54b4eb' })(P);
          P.draw((g) => {
            drawCuteFace(g, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.55, P.box.w * 0.48, {
              mood: 'happy',
              linePx: P.px * 2,
            });
          });
        },
        gable: paintPaperBase('#ffd3b6', { polka: true }),
        roof: paintPaperBase('#4fd1a5', { stripes: true }),
      },
    });
    registerPopup(null, null, {
      node: gate,
      height: 4.0,
      x: cx - 8.8,
      z: tz - 5.8,
      yaw: 0.2,
      triggerX: cx - 8.8,
    });
  }

  // --- 03 胃部站 (x = -28) ---
  {
    const st = STATIONS[2];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 6.8, tz - 5.2, { yaw: -0.2 });

    // 主地標：擬人化陽光橘「胃部紙藝大鍋爐」
    const boilerPrism = prismFold(
      [[-4.2, -2.5], [4.2, -2.5], [4.8, 0.5], [2.4, 3.0], [-2.8, 3.0], [-4.8, 0.5]],
      {
        h: 4.6,
        roof: 'pyramid',
        roofH: 2.4,
        paper: H.paper,
        seed: 403,
        center: true,
        paints: {
          wall: (P) => {
            paintPaperBase(PALETTE.stomachTerra, { polka: true, stitch: true, washi: true, washiHex: '#56ccf2' })(P);
            P.draw((g) => {
              drawCuteFace(g, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.52, P.box.w * 0.28, {
                mood: 'excited',
                linePx: P.px * 2,
              });
            });
          },
          roof: paintPaperBase('#ff784f', { stripes: true }),
        },
      },
    );
    anim.boilerHandle = registerPopup(null, null, {
      node: boilerPrism,
      height: 7.0,
      x: cx - 1.5,
      z: tz - 8.2,
      yaw: 0.1,
      triggerX: cx - 1.5,
      popDelay: 0.05,
    });
    anim.anchors.stomachTop = [cx - 1.5, 6.4, tz - 8.2];

    for (let i = 0; i < 3; i++) {
      const wx = cx - 5.2 + i * 3.8;
      const wavePts = P2.roughen(P2.shape.mound(r, { w: 4.4, h: 1.7 - i * 0.25, lobes: 6, depth: 0.22 }), r);
      registerPopup(wavePts, paintPaperBase(i === 1 ? '#ffd166' : '#ffe29a', { stripes: true }), {
        x: wx,
        z: tz - 4.5 + (i % 2) * 0.6,
        triggerX: wx,
        popDelay: 0.08 * i,
      });
    }

    for (const [gx, gz, gr, speed] of [[cx - 5.8, tz - 7.5, 1.5, 1.15], [cx + 3.8, tz - 6.8, 1.25, -1.45]]) {
      const gearPts = [];
      const teeth = 10;
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? gr : gr * 0.76;
        gearPts.push([Math.cos(a) * rad, Math.sin(a) * rad + gr]);
      }
      const gearCard = makeCard(gearPts, {
        paper: H.paper,
        thickness: 0.12,
        folds: [],
        back: 'mirror',
        paint: paintPaperBase(PALETTE.acidGold, { polka: true }),
      });
      gearCard.geometry.translate(0, -gr, 0);
      const gearHolder = new THREE.Group();
      const gearSpin = new THREE.Group();
      gearSpin.position.set(0, gr + 0.3, 0);
      gearSpin.add(gearCard);
      gearHolder.add(gearSpin);
      registerPopup(null, null, {
        node: gearHolder,
        height: gr * 2.2,
        x: gx,
        z: gz,
        yaw: 0.1,
        triggerX: gx,
        popDelay: 0.1,
      });
      anim.gears.push({ node: gearSpin, speed });
    }

    // 檸檬黃高光可愛泡泡
    for (let i = 0; i < 6; i++) {
      const bPts = [];
      const br = 0.42 + (i % 3) * 0.14;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        bPts.push([Math.cos(a) * br, Math.sin(a) * br + br]);
      }
      const bMesh = makeCard(bPts, {
        paper: H.paper,
        thickness: 0.06,
        folds: [],
        back: 'mirror',
        paint: (P) => {
          paintPaperBase('#ffe066')(P);
          P.draw((g) => {
            g.fillStyle = P2.rgba('#ffffff', 0.75);
            g.beginPath();
            g.arc(P.box.x0 + P.box.w * 0.34, P.box.y0 + P.box.h * 0.68, P.box.w * 0.14, 0, Math.PI * 2);
            g.fill();
          });
        },
      });
      bMesh.position.set(cx - 3.5 + i * 1.4, 0.8 + (i % 3) * 0.9, tz - 5.2 + (i % 2) * 0.8);
      H.scene.add(bMesh);
      anim.bubbles.push({
        mesh: bMesh,
        baseY: 0.7,
        phase: i * 1.15,
        speed: 1.0 + (i % 3) * 0.25,
        range: 2.8,
      });
    }
  }

  // --- 04 十二指腸站 (x = 0) ---
  {
    const st = STATIONS[3];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 6.5, tz - 4.8, { yaw: -0.15 });

    // 亮莓紅肝臟大樓（含和紙膠帶與可愛窗面）
    const liverHouse = boxFold({
      w: 5.4,
      d: 3.8,
      wallH: 4.5,
      roofH: 2.2,
      overhang: 0.25,
      paper: H.paper,
      seed: 504,
      paints: {
        front: (P) => {
          const { box, g } = P;
          paintPaperBase(PALETTE.liverPlum, { windows: true, stitch: true, washi: true, washiHex: '#ffd166' })(P);
          P.draw(() => {
            g.fillStyle = '#572838';
            g.fillRect(box.x0 + box.w * 0.39, box.y0, box.w * 0.22, box.h * 0.36);
            g.fillStyle = PALETTE.pancreasAmber;
            g.fillRect(box.x0 + box.w * 0.36, box.y0 + box.h * 0.36, box.w * 0.28, box.h * 0.06);
          });
        },
        gable: paintPaperBase('#cc4d60', { polka: true, windows: true }),
        roof: paintPaperBase('#ff8fa3', { stripes: true }),
      },
    });
    registerPopup(null, null, {
      node: liverHouse,
      height: 6.7,
      x: cx - 3.6,
      z: tz - 8.8,
      yaw: 0.18,
      triggerX: cx - 3.6,
    });

    // 清翠薄荷綠膽囊小塔
    const gallPts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      gallPts.push([Math.cos(a) * 1.65, Math.sin(a) * 1.65]);
    }
    const gallTower = prismFold(gallPts, {
      h: 4.2,
      roof: 'pyramid',
      roofH: 1.8,
      paper: H.paper,
      seed: 508,
      center: true,
      paints: {
        wall: paintPaperBase(PALETTE.gallGreen, { polka: true, windows: true }),
        roof: paintPaperBase('#2aa882', { stripes: true }),
      },
    });
    registerPopup(null, null, {
      node: gallTower,
      height: 6.0,
      x: cx + 0.8,
      z: tz - 7.0,
      yaw: -0.1,
      triggerX: cx + 0.8,
      popDelay: 0.08,
    });
    anim.anchors.gallTop = [cx + 0.8, 5.6, tz - 7.0];

    // 奶油鵝黃胰臟工廠（帶可愛微笑臉）
    const pancNode = layeredCard([
      {
        pts: P2.roughen([[-3.2, 0], [3.2, 0], [2.6, 2.2], [-1.5, 3.4], [-3.5, 2.0]], r),
        paint: paintPaperBase(PALETTE.pancreasAmber, { stripes: true, windows: true, stitch: true }),
      },
      {
        pts: P2.roughen([[-2.4, 0], [2.2, 0], [1.6, 1.5], [-1.0, 2.3], [-2.5, 1.2]], r),
        paint: (P) => {
          paintPaperBase('#fff099', { polka: true })(P);
          P.draw((g) => {
            drawCuteFace(g, P.box.x0 + P.box.w * 0.48, P.box.y0 + P.box.h * 0.46, P.box.w * 0.34, {
              mood: 'happy',
              linePx: P.px * 1.8,
            });
          });
        },
        z: 0.45,
      },
    ], H.cardOpts(cx + 4.5, tz - 8.2));
    registerPopup(null, null, {
      node: pancNode,
      height: 3.4,
      x: cx + 4.2,
      z: tz - 8.6,
      yaw: -0.18,
      triggerX: cx + 4.2,
      popDelay: 0.12,
    });
    anim.anchors.pancreasTop = [cx + 4.2, 3.3, tz - 8.6];

    registerPopup([[-2.2, 0], [-1.4, 0], [-1.2, 1.4], [1.2, 1.4], [1.4, 0], [2.2, 0], [2.4, 2.2], [-2.4, 2.2]],
      paintPaperBase('#4fd1a5', { stripes: true, stitch: true }),
      { x: cx + 0.5, z: tz - 4.2, yaw: 0.08, triggerX: cx + 0.5, popDelay: 0.14 });
  }

  // --- 05 小腸站 (x = +28) ---
  {
    const st = STATIONS[4];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 10.8, tz - 4.1, { yaw: -0.18 });

    // 22 座糖果蜜桃橘與草莓粉「小腸絨毛森林」，前排絨毛帶可愛笑臉！
    const villiColors = [PALETTE.villiPeach, PALETTE.villiLight, '#ffb399', '#ff8fa3'];
    for (let i = 0; i < 22; i++) {
      const vx = cx - 9.8 + (i % 7) * 2.75 + (r() - 0.5) * 1.1;
      const row = Math.floor(i / 7);
      const vz = tz - 4.6 - row * 3.5 + (r() - 0.5) * 1.0;
      const vh = 3.2 + r() * 2.4;
      const vw = 1.25 + r() * 0.45;
      const fingerPts = [
        [-vw * 0.5, 0],
        [vw * 0.5, 0],
        [vw * 0.45, vh * 0.65],
        [vw * 0.22, vh * 0.94],
        [0, vh],
        [-vw * 0.22, vh * 0.94],
        [-vw * 0.45, vh * 0.65],
      ];
      const baseVilliCol = villiColors[i % villiColors.length];
      const paintVilli = (row === 0 && i % 2 === 0)
        ? (P) => {
            paintPaperBase(baseVilliCol, { polka: true })(P);
            P.draw((g) => {
              drawCuteFace(g, P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.65, P.box.w * 0.65, {
                mood: 'cheer',
                linePx: P.px * 1.8,
              });
            });
          }
        : paintPaperBase(baseVilliCol, { stripes: i % 2 === 1, polka: i % 2 === 0 });

      const h = registerPopup(fingerPts, paintVilli, {
        x: vx,
        z: vz,
        cross: 'full',
        sway: 0.75,
        res: 0.9,
        triggerX: vx,
        popDelay: (i % 4) * 0.05,
        silent: i % 3 !== 0,
      });
      anim.villi.push(h);
      if (row <= 1 && anim.anchors.villiTips.length < 10) {
        anim.anchors.villiTips.push([vx, vh + 0.35, vz]);
      }
    }
  }

  // --- 06 大腸站 (x = +56) ---
  {
    const st = STATIONS[5];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 6.4, tz - 5.2, { yaw: -0.18 });

    // 薄荷青結腸袋拱圈小鎮
    for (let i = 0; i < 3; i++) {
      const hx = cx - 6.2 + i * 3.6;
      const hz = tz - 8.2 + (i % 2) * 1.2;
      const col = i === 1 ? '#64dfc8' : PALETTE.colonTeal;
      const pouch = layeredCard([
        {
          pts: P2.shape.mound(r, { w: 4.2, h: 4.0, lobes: 3, depth: 0.14 }),
          paint: paintPaperBase(col, { stripes: true, stitch: true }),
        },
        {
          pts: P2.shape.mound(r, { w: 3.1, h: 2.9, lobes: 3, depth: 0.12 }),
          paint: paintPaperBase('#99f0df', { polka: true, washi: i === 1, washiHex: '#ffd166' }),
          z: 0.45,
        },
      ], H.cardOpts(hx, hz));
      registerPopup(null, null, {
        node: pouch,
        height: 4.0,
        x: hx,
        z: hz,
        yaw: 0.08,
        triggerX: hx,
        popDelay: i * 0.07,
      });
    }

    // 晴空藍「水分回收水塔」＋ 彩色和紙風車
    const towerPts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      towerPts.push([Math.cos(a) * 1.85, Math.sin(a) * 1.85]);
    }
    const waterTower = prismFold(towerPts, {
      h: 5.0,
      roof: 'pyramid',
      roofH: 1.8,
      paper: H.paper,
      seed: 606,
      center: true,
      paints: {
        wall: paintPaperBase(PALETTE.waterBlue, { stripes: true, polka: true }),
        roof: paintPaperBase(PALETTE.cream, { stripes: true, accentHex: '#56ccf2' }),
      },
    });
    const rotor = new THREE.Group();
    rotor.position.set(0, 4.2, 1.95);
    const bladeCols = ['#ff8fa3', '#ffd166', '#4fd1a5', '#54b4eb'];
    for (let b = 0; b < 4; b++) {
      const blade = makeCard([[-0.22, 0], [0.22, 0], [0.38, 2.05], [-0.38, 2.05]], {
        paper: H.paper,
        thickness: 0.05,
        folds: [],
        back: 'mirror',
        paint: paintPaperBase(PALETTE.cream, { accentHex: bladeCols[b], stripes: true }),
      });
      blade.rotation.z = (b * Math.PI) / 2;
      rotor.add(blade);
    }
    waterTower.add(rotor);
    anim.windmills.push(rotor);
    registerPopup(null, null, {
      node: waterTower,
      height: 6.8,
      x: cx + 3.2,
      z: tz - 7.8,
      yaw: -0.12,
      triggerX: cx + 3.2,
    });
    anim.anchors.waterTower = [cx + 3.2, 4.8, tz - 6.2];

    // 5 位超亮眼馬卡龍「益生菌好朋友」歡呼小居民
    const mColors = ['#ff8fa3', '#4fd1a5', '#ffd166', '#54b4eb', '#b39ddb'];
    for (let i = 0; i < 5; i++) {
      const mx = cx - 5.2 + i * 2.4;
      const mz = tz - 4.4 - (i % 2) * 0.9;
      const mCard = makeCard(P2.shape.mound(r, { w: 1.38, h: 1.85, lobes: 3, depth: 0.1 }), {
        paper: H.paper,
        thickness: 0.08,
        back: 'mirror',
        paint: (P) => {
          const { box, g } = P;
          P.fill(mColors[i]);
          P.felt(0.35);
          P.draw(() => {
            const cpx = box.x0 + box.w * 0.5;
            const cpy = box.y0 + box.h * 0.56;
            drawCuteFace(g, cpx, cpy, box.w * 0.62, {
              mood: i % 2 === 0 ? 'cheer' : 'excited',
              linePx: P.px * 2,
            });
            // 可愛頭頂小圓球飾邊
            g.fillStyle = '#fff9eb';
            g.beginPath();
            g.arc(cpx, box.y1 - box.h * 0.08, box.w * 0.08, 0, Math.PI * 2);
            g.fill();
          });
        },
      });
      const mh = registerPopup(null, null, {
        node: mCard,
        height: 1.85,
        x: mx,
        z: mz,
        yaw: (r() - 0.5) * 0.3,
        sway: 0.65,
        triggerX: mx,
        popDelay: i * 0.05,
        silent: i > 0,
      });
      anim.microbes.push({ handle: mh, phase: i * 1.3 });
    }
  }

  // --- 07 直腸與終點站 (x = +84) ---
  {
    const st = STATIONS[6];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx - 7.8, tz - 5.0, { yaw: 0.2 });

    const gateOuter = [[-5.0, 0], [-3.1, 0], [-2.9, 4.1], [0, 5.5], [2.9, 4.1], [3.1, 0], [5.0, 0], [5.2, 5.7], [0, 8.0], [-5.2, 5.7]];
    const gateHole = [[-3.0, 0], [3.0, 0], [2.8, 4.0], [0, 5.2], [-2.8, 4.0]];
    registerPopup(gateOuter, paintPaperBase(PALETTE.finishGold, { stripes: true, polka: true, stitch: true }), {
      x: cx - 0.6,
      z: trackZ(cx - 0.6),
      yaw: 0.68,
      holes: [gateHole],
      triggerX: cx - 0.6,
    });
    anim.anchors.finishArch = [cx - 0.6, 7.6, trackZ(cx - 0.6)];

    const lhPts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      lhPts.push([Math.cos(a) * 1.55, Math.sin(a) * 1.55]);
    }
    const lighthouse = prismFold(lhPts, {
      h: 6.5,
      roof: 'pyramid',
      roofH: 1.9,
      paper: H.paper,
      seed: 707,
      center: true,
      paints: {
        wall: paintPaperBase(PALETTE.cream, { accentHex: '#ff6b6b', stripes: true }),
        roof: paintPaperBase('#ff6b6b'),
      },
    });
    registerPopup(null, null, {
      node: lighthouse,
      height: 8.4,
      x: cx + 7.2,
      z: tz - 7.5,
      yaw: -0.2,
      triggerX: cx + 7.2,
      popDelay: 0.1,
    });

    const finishCottage = boxFold({
      w: 3.4,
      d: 2.5,
      wallH: 2.8,
      roofH: 1.5,
      paper: H.paper,
      seed: 709,
      paints: {
        front: paintPaperBase('#fff5d6', { windows: true, stitch: true, washi: true, washiHex: '#ff8fa3' }),
        gable: paintPaperBase('#ffe4b5', { polka: true }),
        roof: paintPaperBase('#54b4eb', { stripes: true }),
      },
    });
    registerPopup(null, null, {
      node: finishCottage,
      height: 4.3,
      x: cx - 2.2,
      z: tz - 8.0,
      yaw: 0.15,
      triggerX: cx - 2.2,
      popDelay: 0.06,
    });

    const fCols = ['#ff6b6b', '#4fd1a5', '#ffd166', '#54b4eb', '#b39ddb', '#ff9f5a'];
    for (let i = 0; i < 6; i++) {
      const fx = cx - 5.2 + i * 2.1;
      const fh = registerPopup(
        [[-0.14, 0], [0.14, 0], [0.14, 1.95], [1.75, 2.65], [0.14, 3.35], [0.14, 3.55], [-0.14, 3.55]],
        paintPaperBase(fCols[i], { polka: true }),
        {
          x: fx,
          z: tz - 4.6 - (i % 2) * 1.4,
          yaw: -0.16 + (i % 2) * 0.28,
          sway: 0.9,
          triggerX: fx,
          popDelay: 0.08 + i * 0.04,
          silent: i > 0,
        },
      );
      anim.flags.push(fh);
    }
  }

  // --- 沿途背景、中景與近景前景馬卡龍玩具箱樹叢（預印共用貼圖池） ---
  const shrubPool = midPalette.map((col, idx) => {
    const pts0 = P2.roughen(P2.shape.mound(r, { w: 2.8, h: 1.5, lobes: 6, depth: 0.22 }), r);
    const materials = H.printed(pts0, paintPaperBase(col, { polka: true, stripes: idx % 2 === 1 }), { res: 0.85 });
    return { pts: pts0, materials };
  });
  const nearColors = ['#ffa6ba', '#ffd573', '#ffb394', '#7ae3cb'];
  const nearPool = nearColors.map((col) => {
    const pts0 = P2.roughen(P2.shape.mound(r, { w: 5.2, h: 3.6, lobes: 6, depth: 0.25 }), r);
    const materials = H.printed(pts0, paintPaperBase(col, { polka: true }), { res: 0.7 });
    return { pts: pts0, materials };
  });

  for (let x = -114; x <= 114; x += 5.4) {
    const tz = trackZ(x);
    const farZ = tz - 14.5 - r() * 7.5;
    const farCol = midPalette[Math.floor(r() * midPalette.length)];
    addBioDecor(x + (r() - 0.5) * 2.2, farZ, farCol, 3.8 + r() * 2.8, 0.35);

    if (Math.abs((x + 84) % 28) > 6 && Math.abs((x + 84) % 28) < 22) {
      const midZ = tz - 4.8 - r() * 4.5;
      addBioDecor(x + (r() - 0.5) * 2, midZ, midPalette[Math.floor(r() * midPalette.length)], 2.2 + r() * 1.7, 0.5);
    }
    if (r() < 0.72) {
      const southZ = tz + 3.1 + r() * 2.4;
      const sv = shrubPool[Math.floor(r() * shrubPool.length)];
      registerPopup(sv.pts, null, {
        x: x + (r() - 0.5) * 1.8,
        z: southZ,
        scale: 0.82 + r() * 0.42,
        yaw: (r() - 0.5) * 0.35,
        sway: 0.55,
        materials: sv.materials,
        triggerX: x,
        silent: true,
      });
    }

    const nearZ = tz + 7.2 + r() * 6.5;
    const nearIdx = x < -42 ? 0 : x < 0 ? 1 : x < 42 ? 2 : 3;
    const nv = nearPool[nearIdx];
    registerPopup(nv.pts, null, {
      x: x + (r() - 0.5) * 2.5,
      z: nearZ,
      scale: 0.82 + r() * 0.42,
      yaw: (r() - 0.5) * 0.3,
      sway: 0.45,
      materials: nv.materials,
      triggerX: x,
      silent: true,
    });
  }

  return anim;
}

// ================= 確定性「器官 × 食物車廂」紙雕互動粒子系統 =================

export function createOrganInteractions(H, anchors) {
  const paper = H.paper;
  const group = new THREE.Group();
  H.scene.add(group);
  const pOpts = { paper, thickness: 0.05, edgeWidth: 0.03, folds: [], back: 'mirror', pxPerUnit: 40 };

  const dropShape = [[0, 0], [0.29, 0.22], [0.22, 0.62], [0, 0.92], [-0.22, 0.62], [-0.29, 0.22]];
  const starShape = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? 0.48 : 0.22;
    starShape.push([Math.cos(a) * rad, Math.sin(a) * rad + 0.48]);
  }
  const confettiShape = [[-0.28, 0], [0.28, 0], [0.24, 0.42], [-0.24, 0.42]];

  const makePool = (pts, colors, count) => {
    const mats = colors.map((col, idx) =>
      makeCard(pts, { ...pOpts, seed: 900 + idx, paint: paintPaperBase(col, { dots: true }) }).material);
    return Array.from({ length: count }, (_, i) => {
      const mesh = makeCard(pts, { ...pOpts, materials: mats[i % mats.length] });
      mesh.visible = false;
      group.add(mesh);
      return mesh;
    });
  };

  const salivaPool = makePool(dropShape, ['#56ccf2', '#8ee3ff'], 8);
  const acidPool = makePool(dropShape, ['#ffd166', '#ff9f43'], 8);
  const bilePool = makePool(dropShape, ['#43c59e', '#7bedc5'], 6);
  const pancPool = makePool(dropShape, ['#ffe066', '#fff29c'], 6);
  const nutrientPool = makePool(starShape, ['#ffd166', '#ff8fa3', '#54b4eb', '#4fd1a5'], 18);
  const waterPool = makePool(dropShape, ['#56ccf2', '#9be7ff'], 10);
  const confettiPool = makePool(confettiShape, ['#ff6b6b', '#4fd1a5', '#ffd166', '#54b4eb', '#b39ddb', '#ff9f5a'], 28);

  const _carPos = new THREE.Vector3();

  const arcBetween = (mesh, from, to, phase, t, speed, arcH, spinSpeed = 3) => {
    const u = (t * speed + phase) % 1;
    const x = THREE.MathUtils.lerp(from[0], to[0], u);
    const z = THREE.MathUtils.lerp(from[2], to[2], u);
    const y = THREE.MathUtils.lerp(from[1], to[1], u) + Math.sin(u * Math.PI) * arcH;
    mesh.position.set(x, y, z);
    mesh.rotation.set(0, Math.sin(t * 2 + phase * 6) * 0.4, u * Math.PI * spinSpeed);
    const sc = Math.sin(u * Math.PI) * 1.15;
    mesh.scale.setScalar(Math.max(0.08, sc));
    mesh.visible = true;
  };

  function update(t, trainX, getCarWorld) {
    for (const pool of [salivaPool, acidPool, bilePool, pancPool, nutrientPool, waterPool, confettiPool]) {
      for (const m of pool) m.visible = false;
    }

    if (trainX >= -94 && trainX <= -74 && anchors.salivaDrop) {
      salivaPool.forEach((m, i) => {
        getCarWorld(i % 2, _carPos);
        const from = i % 2 === 0 ? anchors.salivaDrop : (anchors.salivaDropL || anchors.salivaDrop);
        arcBetween(m, from, [_carPos.x, _carPos.y + 0.25, _carPos.z], i / salivaPool.length, t, 0.92, 2.8, 2);
      });
    }

    if (trainX >= -35 && trainX <= -19 && anchors.stomachTop) {
      acidPool.forEach((m, i) => {
        getCarWorld(i % 2, _carPos);
        const to = [_carPos.x, _carPos.y + 0.2, _carPos.z];
        arcBetween(m, anchors.stomachTop, to, i / acidPool.length, t, 0.9, 2.8, 2.5);
      });
    }

    if (trainX >= -8 && trainX <= 9 && anchors.gallTop && anchors.pancreasTop) {
      bilePool.forEach((m, i) => {
        getCarWorld(i % 3, _carPos);
        arcBetween(m, anchors.gallTop, [_carPos.x, _carPos.y + 0.2, _carPos.z], i / bilePool.length, t, 0.92, 2.4, 2);
      });
      pancPool.forEach((m, i) => {
        getCarWorld((i + 1) % 3, _carPos);
        arcBetween(m, anchors.pancreasTop, [_carPos.x, _carPos.y + 0.2, _carPos.z], (i + 0.35) / pancPool.length, t, 0.88, 2.5, -2);
      });
    }

    if (trainX >= 17 && trainX <= 39 && anchors.villiTips.length) {
      nutrientPool.forEach((m, i) => {
        getCarWorld(i % 3, _carPos);
        const from = [_carPos.x, _carPos.y + 0.15, _carPos.z];
        const tip = anchors.villiTips[i % anchors.villiTips.length];
        arcBetween(m, from, tip, i / nutrientPool.length, t, 0.78, 3.0, 4);
      });
    }

    if (trainX >= 47 && trainX <= 66 && anchors.waterTower) {
      waterPool.forEach((m, i) => {
        getCarWorld(i % 3, _carPos);
        const from = [_carPos.x, _carPos.y + 0.15, _carPos.z];
        arcBetween(m, from, anchors.waterTower, i / waterPool.length, t, 0.85, 3.2, 2);
      });
    }

    if (trainX >= 76 && anchors.finishArch) {
      const [ax, ay, az] = anchors.finishArch;
      confettiPool.forEach((m, i) => {
        const ang = (i / confettiPool.length) * Math.PI * 2 + 0.3;
        const rad = 3.2 + (i % 4) * 1.45;
        const to = [ax + Math.cos(ang) * rad, 0.3, az + Math.sin(ang) * rad * 0.75];
        arcBetween(m, [ax, ay - 0.5, az], to, (i * 0.13) % 1, t, 0.58, 2.7, 5);
      });
    }
  }

  return { update };
}
