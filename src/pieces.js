// 消化道紙雕模型零件庫：所有主角火車、食物貨車、七大站點地標與前景植物群
import * as THREE from 'three';
import * as P2 from '../lib/paperkit-2d.js';
import {
  makeCard,
  crossCard,
  boxFold,
  prismFold,
  layeredCard,
  fanCard,
} from '../lib/paperkit-3d.js';
import { PALETTE, STATIONS, trackZ } from './stations.js';

const D = P2.draw2;

// 共用種子亂數器
export const makeRng = (seed) => P2.rng(seed);

// 基本分層印刷貼圖輔助（有底色漸層、紙纖維感與內陰影，符合 dead-matte 多層次規範）
export function paintPaperBase(baseHex, { accentHex = null, stripes = false, dots = false, bricks = false, hatch = false, windows = false, shadeAmt = 0.34 } = {}) {
  return (P) => {
    P.gradient(P2.shade(baseHex, 0.12), P2.shade(baseHex, -0.14), 0.45);
    P.felt(0.6);
    if (stripes) P.marks('stripe', { color: accentHex || P2.shade(baseHex, -0.26), alpha: 0.34, size: 0.13 });
    if (bricks) P.marks('brick', { color: accentHex || P2.shade(baseHex, -0.36), alpha: 0.42, size: 0.1 });
    if (dots) P.marks('dot', { color: accentHex || P2.shade(baseHex, 0.32), alpha: 0.36, size: 0.05, density: 0.65 });
    if (hatch) P.marks('hatch', { color: accentHex || P2.shade(baseHex, -0.3), alpha: 0.35, size: 0.06, angle: 0.5 });
    if (windows) P.marks('window', { color: '#ffe5a3', dark: P2.shade(baseHex, -0.45), alpha: 0.85, size: 0.12, lit: 0.72 });
    P.innerShade(P2.shade(baseHex, -0.62), { alpha: shadeAmt, blurPx: 9 });
  };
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

// 在 paperkit-2d 形狀座標系（y 向上、單位為世界單元）內繪製極銳利的高解析繁體中文文字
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

// 繪製繁體中文場景內立體紙站牌（2x 高解析印刷，深焙墨色確保極清晰）
export function createStationSign(H, registerPopup, station, x, z, { yaw = -0.18, scale = 1.0 } = {}) {
  const w = 5.0;
  const legW = 0.28;
  const boardH = 2.25;
  const boardY = 1.25;

  // 外框輪廓（包含左右兩隻立柱與頂部牌面，底部留平坦折線）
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
    P.felt(0.5);
    P.draw(() => {
      // 兩隻牛皮紙木柱
      g.fillStyle = '#9c734b';
      g.fillRect(box.x0, box.y0, box.w * 0.14, boardY + 0.1);
      g.fillRect(box.x1 - box.w * 0.14, box.y0, box.w * 0.14, boardY + 0.1);

      // 主牌面底色（奶油卡紙）
      const by = box.y0 + boardY;
      g.fillStyle = PALETTE.cream;
      g.fillRect(box.x0, by, box.w, boardH);

      // 頂部站點強調色帶
      g.fillStyle = station.accent;
      g.fillRect(box.x0 + 0.08, by + boardH * 0.72, box.w - 0.16, boardH * 0.24);

      // 內框雙線
      g.strokeStyle = PALETTE.ink;
      g.lineWidth = 0.06;
      g.strokeRect(box.x0 + 0.14, by + 0.1, box.w - 0.28, boardH - 0.2);

      const cx = box.x0 + box.w * 0.5;
      // 編號 + 英文
      drawShapeText(g, `${station.code}  ${station.en}`, cx, by + boardH * 0.84, 0.28, '700', PALETTE.cream);
      // 站名
      drawShapeText(g, station.name, cx, by + boardH * 0.48, 0.66, '900', PALETTE.ink);
      // 副標
      drawShapeText(g, station.sub, cx, by + boardH * 0.20, 0.25, '700', '#6f4e37');
    });
    P.innerShade('#6e4828', { alpha: 0.2, blurPx: 5 });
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

// ================= 主角：消化道特快車（蒸氣火車頭 ＋ 三節食物車廂） =================

export function createDigestiveTrain(H) {
  const trainGroup = new THREE.Group();
  const paper = H.paper;
  const baseOpts = { paper, thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 56, effects: 1 };

  // 輔助建立輪子
  const wheels = [];
  function makeWheel(r, x, y, z) {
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
        P.fill('#3f2d22');
        P.draw((g) => {
          const { box } = P;
          g.fillStyle = PALETTE.locoGold;
          g.beginPath();
          g.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.5, box.w * 0.22, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = '#d9ccb2';
          g.lineWidth = Math.max(P.px * 2, box.w * 0.09);
          g.beginPath();
          g.moveTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.15);
          g.lineTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.85);
          g.moveTo(box.x0 + box.w * 0.15, box.y0 + box.h * 0.5);
          g.lineTo(box.x0 + box.w * 0.85, box.y0 + box.h * 0.5);
          g.stroke();
        });
      },
    });
    // 把幾何歸零到中心以方便轉動
    wCard.geometry.translate(0, -r, 0);
    wCard.position.set(x, y + r, z);
    wheels.push(wCard);
    return wCard;
  }

  // --- 1. 蒸汽機車頭 (Loco) ---
  const loco = new THREE.Group();
  trainGroup.add(loco);

  // 駕駛室 (BoxFold 風格摺疊車廂)
  const cab = boxFold({
    w: 2.3,
    d: 2.1,
    wallH: 2.35,
    roofH: 0.75,
    overhang: 0.18,
    paper,
    seed: 101,
    paints: {
      front: (P) => {
        const { box, g } = P;
        P.fill(PALETTE.locoBody);
        P.felt(0.5);
        P.draw(() => {
          // 奶油腰線與車窗
          g.fillStyle = PALETTE.locoCream;
          g.fillRect(box.x0, box.y0 + box.h * 0.42, box.w, box.h * 0.12);
          g.fillStyle = '#fff3d6';
          g.fillRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.58, box.w * 0.26, box.h * 0.28);
          g.fillRect(box.x0 + box.w * 0.56, box.y0 + box.h * 0.58, box.w * 0.26, box.h * 0.28);
          // 銘牌 GI-01
          g.fillStyle = PALETTE.locoGold;
          g.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.14, box.w * 0.52, box.h * 0.24);
          drawShapeText(g, 'GI-01', box.x0 + box.w * 0.5, box.y0 + box.h * 0.26, box.h * 0.16, '900', PALETTE.ink);
        });
        P.innerShade('#4a1c12', { alpha: 0.3, blurPx: 6 });
      },
      gable: paintPaperBase(PALETTE.locoBody, { stripes: true }),
      roof: paintPaperBase(PALETTE.locoCream, { hatch: true }),
    },
  });
  cab.rotation.y = 0; // boxFold 的前面對 +Z，我們做橫向行駛時讓整個車頭朝 +X：側面車壁朝 +Z 更好看！
  cab.position.set(-1.1, 0.55, 1.05);
  loco.add(cab);

  // 鍋爐主體（八角柱橫放）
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
      wall: paintPaperBase('#4c382c', { accentHex: PALETTE.locoGold, stripes: true }),
      roof: paintPaperBase(PALETTE.locoGold),
    },
  });
  boiler.rotation.z = -Math.PI / 2;
  boiler.position.set(1.15, 1.45, 0);
  loco.add(boiler);

  // 可愛前臉貼片（裝在鍋爐前端 +X 面）
  const facePts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    facePts.push([Math.cos(a) * 0.78, Math.sin(a) * 0.78 + 0.78]);
  }
  const trainFace = makeCard(facePts, {
    ...baseOpts,
    folds: [],
    paint: (P) => {
      const { box, g } = P;
      P.fill(PALETTE.locoCream);
      P.felt(0.4);
      P.draw(() => {
        const cx = box.x0 + box.w * 0.5;
        const cy = box.y0 + box.h * 0.5;
        // 腮紅與笑臉
        g.fillStyle = '#e58376';
        g.beginPath(); g.arc(cx - box.w * 0.22, cy - box.h * 0.06, box.w * 0.08, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + box.w * 0.22, cy - box.h * 0.06, box.w * 0.08, 0, Math.PI * 2); g.fill();
        g.fillStyle = PALETTE.ink;
        g.beginPath(); g.arc(cx - box.w * 0.14, cy + box.h * 0.08, box.w * 0.055, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + box.w * 0.14, cy + box.h * 0.08, box.w * 0.055, 0, Math.PI * 2); g.fill();
        g.strokeStyle = PALETTE.ink;
        g.lineWidth = Math.max(P.px * 2, box.w * 0.055);
        g.beginPath();
        g.arc(cx, cy - box.h * 0.02, box.w * 0.16, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      });
    },
  });
  trainFace.geometry.translate(0, -0.78, 0);
  trainFace.rotation.y = Math.PI / 2;
  trainFace.position.set(2.42, 1.45, 0);
  loco.add(trainFace);

  // 銅金煙囪（十字插接）
  const chimneyPts = [[-0.36, 0], [0.36, 0], [0.46, 0.9], [0.3, 1.1], [-0.3, 1.1], [-0.46, 0.9]];
  const chimney = crossCard(chimneyPts, {
    ...baseOpts,
    paint: paintPaperBase(PALETTE.locoGold, { accentHex: '#7a4d18', hatch: true }),
  });
  chimney.position.set(1.75, 2.2, 0);
  loco.add(chimney);

  // 底盤底座與排障器
  const chassis = makeCard(P2.shape.rect(4.7, 0.45), {
    ...baseOpts,
    thickness: 1.9,
    paint: paintPaperBase('#4e382b'),
  });
  chassis.position.set(0.15, 0.32, 0);
  loco.add(chassis);

  // 機車輪子（前Z + 後Z）
  for (const wx of [-1.45, -0.25, 0.95, 1.95]) {
    loco.add(makeWheel(0.45, wx, 0.05, 1.02));
    loco.add(makeWheel(0.45, wx, 0.05, -1.02));
  }

  // --- 2. 三節開放貨車廂（支援 5 階段消化演變：原型食物 → 食團 → 暖金食糜 → 吸收後剩纖維 → 健康香蕉便便） ---
  const cars = [];
  const foodGroups = [];

  function buildFoodCar(carColor, seedBase, makeStages) {
    const car = new THREE.Group();
    trainGroup.add(car);
    // 開放式貨斗（低牆板，讓載運的紙雕食物更加醒目）
    const box = prismFold([[-1.7, -0.9], [1.7, -0.9], [1.7, 0.9], [-1.7, 0.9]], {
      h: 0.72,
      roof: 'none',
      paper,
      seed: seedBase,
      center: true,
      paints: {
        wall: paintPaperBase(carColor, { accentHex: PALETTE.cream, stripes: true }),
      },
    });
    box.position.set(0, 0.42, 0);
    car.add(box);

    // 底部平台板
    const deck = makeCard(P2.shape.rect(3.45, 0.22), {
      ...baseOpts,
      thickness: 1.82,
      paint: paintPaperBase('#6d462b'),
    });
    deck.position.set(0, 0.35, 0);
    car.add(deck);

    // 輪子
    car.add(makeWheel(0.36, -1.05, 0.05, 0.98));
    car.add(makeWheel(0.36, 1.05, 0.05, 0.98));
    car.add(makeWheel(0.36, -1.05, 0.05, -0.98));
    car.add(makeWheel(0.36, 1.05, 0.05, -0.98));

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

  // 共用食團／食糜／殘渣小紙雕製造器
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

  // 第 4 階段主角：可愛繪本風「健康黃金香蕉便便（布里斯托第四型）」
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
        P.gradient('#d49043', '#ab6628', 0.4);
        P.felt(0.5);
        P.draw(() => {
          const cx = box.x0 + box.w * 0.5;
          const cy = box.y0 + box.h * 0.52;
          // 腮紅與微笑
          gg.fillStyle = '#e58678';
          gg.beginPath(); gg.arc(cx - box.w * 0.16, cy - box.h * 0.04, box.w * 0.05, 0, Math.PI * 2); gg.fill();
          gg.beginPath(); gg.arc(cx + box.w * 0.16, cy - box.h * 0.04, box.w * 0.05, 0, Math.PI * 2); gg.fill();
          gg.fillStyle = PALETTE.ink;
          gg.beginPath(); gg.arc(cx - box.w * 0.09, cy + box.h * 0.08, box.w * 0.032, 0, Math.PI * 2); gg.fill();
          gg.beginPath(); gg.arc(cx + box.w * 0.09, cy + box.h * 0.08, box.w * 0.032, 0, Math.PI * 2); gg.fill();
          gg.strokeStyle = PALETTE.ink;
          gg.lineWidth = Math.max(P.px * 2, box.w * 0.028);
          gg.beginPath(); gg.arc(cx, cy - box.h * 0.02, box.w * 0.095, Math.PI * 1.15, Math.PI * 1.85); gg.stroke();
        });
        P.innerShade('#623410', { alpha: 0.28, blurPx: 5 });
      },
    });
    body.position.set(0, 0.05, 0.08);
    body.rotation.y = 0.08;
    g.add(body);

    // 兩片小綠葉纖維點綴象徵均衡蔬果
    for (const [lx, lz, ang] of [[-0.95, -0.22, -0.4], [0.95, -0.18, 0.4]]) {
      const leaf = makeCard([[0, 0], [0.28, 0.2], [0.15, 0.58], [-0.15, 0.58], [-0.28, 0.2]], {
        ...baseOpts,
        thickness: 0.08,
        back: 'mirror',
        paint: paintPaperBase('#679e59', { dots: true }),
      });
      leaf.position.set(lx, 0.08, lz);
      leaf.rotation.z = ang;
      g.add(leaf);
    }
  };

  // 第 1 車廂：碳水化合物（微笑土司 ＋ 海苔飯糰 → 麥芽食團 → 暖金食糜 → 吸收殆盡 → 健康香蕉便便）
  buildFoodCar(PALETTE.carBlue, 201, () => [
    (g) => {
      const toast = makeCard([[-0.55, 0], [0.55, 0], [0.62, 0.75], [0.42, 1.15], [-0.42, 1.15], [-0.62, 0.75]], {
        ...baseOpts,
        thickness: 0.35,
        back: 'mirror',
        paint: (P) => {
          P.fill('#e9c27d');
          P.draw((gg) => {
            gg.fillStyle = '#a86532';
            gg.fillRect(P.box.x0, P.box.y1 - P.box.h * 0.14, P.box.w, P.box.h * 0.14);
          });
          P.innerShade('#8b5224', { alpha: 0.3, blurPx: 5 });
        },
      });
      toast.position.set(-0.62, 0, 0.15);
      toast.rotation.y = 0.25;

      const onigiri = crossCard([[-0.52, 0], [0.52, 0], [0.14, 0.92], [-0.14, 0.92]], {
        ...baseOpts,
        paint: (P) => {
          P.fill('#faf3e4');
          P.draw((gg) => {
            gg.fillStyle = '#2d4732';
            gg.fillRect(P.box.x0 + P.box.w * 0.2, P.box.y0, P.box.w * 0.6, P.box.h * 0.38);
          });
        },
      });
      onigiri.position.set(0.62, 0, -0.08);
      g.add(toast, onigiri);
    },
    (g) => addMoundGroup(g, 5, '#e8c27b', '#f2e4c8', 211), // Bolus 食團
    (g) => addMoundGroup(g, 7, '#f1c76b', '#e3a24a', 221, { w: 0.56, h: 0.42 }), // Chyme 食糜
    (g) => addMoundGroup(g, 2, '#d8b46e', '#c99c58', 231, { w: 0.42, h: 0.3, span: 0.9 }), // 吸收後少量殘渣
    buildHealthyBananaModel, // 健康黃金香蕉便便
  ]);

  // 第 2 車廂：蛋白質（太陽蛋 ＋ 紙雕小魚 → 蛋白質食團 → 暖金食糜 → 吸收殆盡 → 空廂綴金星）
  buildFoodCar(PALETTE.carTeal, 202, () => [
    (g) => {
      const egg = makeCard(P2.shape.mound(makeRng(9), { w: 1.25, h: 0.95, lobes: 6, depth: 0.15 }), {
        ...baseOpts,
        thickness: 0.2,
        back: 'mirror',
        paint: (P) => {
          P.fill('#fdf7e8');
          P.draw((gg) => {
            gg.fillStyle = '#eca232';
            gg.beginPath();
            gg.arc(P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.45, P.box.w * 0.24, 0, Math.PI * 2);
            gg.fill();
          });
        },
      });
      egg.position.set(-0.6, 0, 0.1);
      egg.rotation.y = 0.2;

      const fish = makeCard([[-0.65, 0.35], [-0.2, 0.72], [0.55, 0.62], [0.85, 0.85], [0.72, 0.35], [0.85, 0], [0.55, 0.16], [-0.2, 0.08]], {
        ...baseOpts,
        thickness: 0.22,
        back: 'mirror',
        paint: paintPaperBase('#6d9cb5', { accentHex: '#f5ead6', stripes: true }),
      });
      fish.position.set(0.55, 0.05, -0.1);
      fish.rotation.y = -0.18;
      g.add(egg, fish);
    },
    (g) => addMoundGroup(g, 5, '#efc169', '#8ab0c2', 212),
    (g) => addMoundGroup(g, 7, '#eeb66c', '#dc9154', 222, { w: 0.56, h: 0.42 }),
    (g) => addMoundGroup(g, 1, '#d7a86c', '#c8925a', 232, { w: 0.38, h: 0.26, span: 0.5 }),
    (g) => addMoundGroup(g, 2, '#f0ce74', '#e5b254', 242, { w: 0.32, h: 0.25, span: 0.9 }),
  ]);

  // 第 3 車廂：蔬果與纖維（紅蘋果＋花椰菜＋紅蘿蔔 → 蔬果食團 → 雙色食糜 → 保留豐沛膳食纖維 → 濃縮纖維小葉）
  buildFoodCar(PALETTE.carOchre, 203, () => [
    (g) => {
      const apple = crossCard(P2.shape.mound(makeRng(15), { w: 0.92, h: 0.85, lobes: 4, depth: 0.12 }), {
        ...baseOpts,
        paint: (P) => {
          P.fill('#d44d3a');
          P.draw((gg) => {
            gg.fillStyle = '#5e8c4d';
            gg.fillRect(P.box.x0 + P.box.w * 0.48, P.box.y1 - P.box.h * 0.18, P.box.w * 0.14, P.box.h * 0.18);
          });
        },
      });
      apple.position.set(-0.75, 0, 0.1);

      const broc = crossCard(P2.shape.mound(makeRng(19), { w: 1.0, h: 1.05, lobes: 7, depth: 0.2 }), {
        ...baseOpts,
        paint: (P) => {
          P.fill('#4c854b');
          P.draw((gg) => {
            gg.fillStyle = '#92b969';
            gg.fillRect(P.box.x0 + P.box.w * 0.36, P.box.y0, P.box.w * 0.28, P.box.h * 0.42);
          });
        },
      });
      broc.position.set(0.2, 0, -0.1);

      const carrot = makeCard([[-0.35, 0], [0.35, 0], [0.16, 1.0], [-0.16, 1.0]], {
        ...baseOpts,
        thickness: 0.18,
        back: 'mirror',
        paint: paintPaperBase('#e37835', { accentHex: '#4f8242', hatch: true }),
      });
      carrot.position.set(0.95, 0, 0.12);
      carrot.rotation.z = -0.22;
      g.add(apple, broc, carrot);
    },
    (g) => addMoundGroup(g, 5, '#6da05a', '#df7f46', 213),
    (g) => addMoundGroup(g, 7, '#7fae66', '#e3b358', 223, { w: 0.56, h: 0.44 }),
    (g) => addMoundGroup(g, 5, '#598d4f', '#73a664', 233, { w: 0.58, h: 0.48, span: 1.85 }), // 膳食纖維繼續往大腸前行
    (g) => addMoundGroup(g, 3, '#68995a', '#8cb56a', 243, { w: 0.42, h: 0.34, span: 1.2 }),
  ]);

  // 更新火車沿著 S 曲線擺放機車頭＋三節車廂，以及 5 階段消化變身與車輪旋轉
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
      segments[i].position.set(sx, 0.04 + Math.abs(Math.sin(time * 9 + i)) * 0.025, sz);
      segments[i].rotation.y = yaw;
    }

    // 依列車進度切換 5 大消化階段：
    // 0:進口腔前(<-80) -> 1:口腔食團(-80..-24) -> 2:胃/十二指腸食糜(-24..28) -> 3:小腸吸收剩纖維(28..58) -> 4:大腸終點成型(>=58)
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

// ================= 七大站點立體紙雕地標 =================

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

  // 通用十字插片小裝飾（微觀植物／小細胞／小蘑菇樹）
  function addBioDecor(x, z, col, h = 2.6, sway = 0.5) {
    const w = h * 0.72;
    const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 6, depth: 0.28 }), r);
    return registerPopup(pts, paintPaperBase(col, { dots: true }), {
      x,
      z,
      cross: 'full',
      sway,
      res: 0.85,
      triggerX: x,
    });
  }

  // --- 01 口腔站 (x = -84) ---
  {
    const st = STATIONS[0];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 5.4, tz - 5.2, { yaw: -0.15 });

    // 粉紅拱形口腔站體背景牆（含雙門柱＋微笑上唇拱門，座落軌道後方避免穿模）
    const archGroup = new THREE.Group();
    const archPts = [[-6.5, 0], [-4.8, 0], [-4.4, 3.5], [0, 5.2], [4.4, 3.5], [4.8, 0], [6.5, 0], [6.8, 4.6], [0, 7.6], [-6.8, 4.6]];
    const archCard = makeCard(archPts, {
      paper: H.paper,
      thickness: 0.14,
      edgeWidth: 0.08,
      paint: paintPaperBase(PALETTE.oralPink, { accentHex: '#f6d5cf', stripes: true }),
    });
    archGroup.add(archCard);

    // 上下排立體紙牙齒（上排掛在頂端並可上下咀嚼）
    const upperJaw = new THREE.Group();
    upperJaw.position.set(0, 4.2, 0.25);
    for (let i = -3; i <= 3; i++) {
      const tooth = makeCard([[-0.42, 0], [0.42, 0], [0.32, -0.95], [-0.32, -0.95]], {
        paper: H.paper,
        thickness: 0.1,
        edgeWidth: 0.04,
        folds: [],
        paint: paintPaperBase('#fbf6eb', { shadeAmt: 0.18 }),
      });
      tooth.position.set(i * 0.96, 0, 0);
      upperJaw.add(tooth);
    }
    archGroup.add(upperJaw);
    anim.jaws.push(upperJaw);

    // 下排牙齒與粉紅舌頭立體波浪片
    for (let i = -3; i <= 3; i++) {
      const tooth = makeCard([[-0.4, 0], [0.4, 0], [0.34, 0.78], [-0.34, 0.78]], {
        paper: H.paper,
        thickness: 0.1,
        edgeWidth: 0.04,
        paint: paintPaperBase('#fbf6eb', { shadeAmt: 0.18 }),
      });
      tooth.position.set(i * 0.94, 0, 0.35);
      archGroup.add(tooth);
    }

    const tongue = makeCard([[-3.6, 0], [3.6, 0], [3.1, 1.35], [0, 1.85], [-3.1, 1.35]], {
      paper: H.paper,
      thickness: 0.12,
      edgeWidth: 0.05,
      paint: paintPaperBase('#dc6e6d', { dots: true }),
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

    // 淡藍「唾液澱粉酶」水滴小亭（十字插片立牌）
    const dropPts = [[0, 0], [1.4, 0.6], [1.1, 2.3], [0, 3.6], [-1.1, 2.3], [-1.4, 0.6]];
    registerPopup(dropPts, paintPaperBase('#74b3cc', { dots: true }), {
      x: cx - 8.2,
      z: tz - 4.6,
      cross: 'full',
      sway: 0.35,
      triggerX: cx - 5,
    });
    registerPopup(dropPts, paintPaperBase('#8cc6dc', { dots: true }), {
      x: cx + 1.8,
      z: tz - 4.4,
      cross: 'full',
      scale: 0.75,
      sway: 0.4,
      triggerX: cx,
      popDelay: 0.12,
    });
    anim.anchors.salivaDrop = [cx + 1.8, 2.8, tz - 4.4];
    anim.anchors.salivaDropL = [cx - 8.2, 3.5, tz - 4.6];

    addBioDecor(cx - 10, tz + 4.5, '#e89b8d', 2.4);
    addBioDecor(cx + 8.5, tz - 10.5, '#e39081', 3.0);
  }

  // --- 02 食道站 (x = -56) ---
  {
    const st = STATIONS[1];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx - 5.2, tz - 5.4, { yaw: 0.16 });

    // 5 座連續的粉珊瑚半圓拱門長廊（依列車距離做真實波浪蠕動推進）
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
      const h = registerPopup(pts, paintPaperBase(i % 2 ? PALETTE.esophagusRose : '#de897d', { stripes: true }), {
        x: ax,
        z: az - 0.6,
        yaw: 0.35,
        holes: [hole],
        triggerX: ax,
        popDelay: i * 0.05,
      });
      anim.esophagusArches.push({ handle: h, x: ax, phase: i * 0.9 });
    }

    // 會厭軟骨小閘門小亭
    const gate = boxFold({
      w: 2.8,
      d: 2.2,
      wallH: 2.6,
      roofH: 1.4,
      paper: H.paper,
      seed: 302,
      paints: {
        front: paintPaperBase('#f0cfb8', { bricks: true }),
        gable: paintPaperBase('#e2b698'),
        roof: paintPaperBase('#c95f52', { stripes: true }),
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

    // 主地標：J 字形暖陶粉「胃部紙藝大鍋爐廠房」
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
          wall: paintPaperBase(PALETTE.stomachTerra, { bricks: true }),
          roof: paintPaperBase('#c65e3a', { hatch: true }),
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

    // 胃黏膜波浪保護矮牆（多層立卡）
    for (let i = 0; i < 3; i++) {
      const wx = cx - 5.2 + i * 3.8;
      const wavePts = P2.roughen(P2.shape.mound(r, { w: 4.4, h: 1.7 - i * 0.25, lobes: 6, depth: 0.22 }), r);
      registerPopup(wavePts, paintPaperBase(i === 1 ? '#eab87d' : '#f0cda0', { stripes: true }), {
        x: wx,
        z: tz - 4.5 + (i % 2) * 0.6,
        triggerX: wx,
        popDelay: 0.08 * i,
      });
    }

    // 旋轉的胃蛋白酶雙紙齒輪
    for (const [gx, gz, gr, speed] of [[cx - 5.8, tz - 7.5, 1.5, 1.1], [cx + 3.8, tz - 6.8, 1.25, -1.4]]) {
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
        paint: paintPaperBase(PALETTE.acidGold, { dots: true }),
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

    // 上升的胃酸紙氣泡群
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
        paint: paintPaperBase('#f3cf74'),
      });
      bMesh.position.set(cx - 3.5 + i * 1.4, 0.8 + (i % 3) * 0.9, tz - 5.2 + (i % 2) * 0.8);
      H.scene.add(bMesh);
      anim.bubbles.push({
        mesh: bMesh,
        baseY: 0.7,
        phase: i * 1.15,
        speed: 0.9 + (i % 3) * 0.25,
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

    // 肝臟棗紅摺疊大樓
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
          paintPaperBase(PALETTE.liverPlum, { bricks: true, windows: true })(P);
          P.draw(() => {
            g.fillStyle = '#4c2219';
            g.fillRect(box.x0 + box.w * 0.39, box.y0, box.w * 0.22, box.h * 0.36);
            g.fillStyle = PALETTE.pancreasAmber;
            g.fillRect(box.x0 + box.w * 0.36, box.y0 + box.h * 0.36, box.w * 0.28, box.h * 0.06);
          });
        },
        gable: paintPaperBase('#7d3930', { hatch: true, windows: true }),
        roof: paintPaperBase('#b65d4f', { stripes: true }),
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

    // 翠綠膽囊小塔（6 邊形 prismFold）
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
        wall: paintPaperBase(PALETTE.gallGreen, { dots: true, windows: true }),
        roof: paintPaperBase('#3d6b42'),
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

    // 鵝黃葉脈胰臟工廠（雙層重疊紙卡）
    const pancNode = layeredCard([
      { pts: P2.roughen([[-3.2, 0], [3.2, 0], [2.6, 2.2], [-1.5, 3.4], [-3.5, 2.0]], r), paint: paintPaperBase(PALETTE.pancreasAmber, { hatch: true, windows: true }) },
      { pts: P2.roughen([[-2.4, 0], [2.2, 0], [1.6, 1.5], [-1.0, 2.3], [-2.5, 1.2]], r), paint: paintPaperBase('#efd17c', { dots: true }), z: 0.45 },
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

    // 前方輸送管道指示立牌（膽汁與胰液交會小拱橋）
    registerPopup([[-2.2, 0], [-1.4, 0], [-1.2, 1.4], [1.2, 1.4], [1.4, 0], [2.2, 0], [2.4, 2.2], [-2.4, 2.2]],
      paintPaperBase('#74a873', { stripes: true }),
      { x: cx + 0.5, z: tz - 4.2, yaw: 0.08, triggerX: cx + 0.5, popDelay: 0.14 });
  }

  // --- 05 小腸站 (x = +28) ---
  {
    const st = STATIONS[4];
    const cx = st.x;
    const tz = trackZ(cx);
    createStationSign(H, registerPopup, st, cx + 10.8, tz - 4.1, { yaw: -0.18 });

    // 22 座高密度蜜桃橘與暖杏色「小腸絨毛森林」
    const villiColors = [PALETTE.villiPeach, PALETTE.villiLight, '#e39e74', '#d87e58'];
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
      const h = registerPopup(fingerPts, paintPaperBase(villiColors[i % villiColors.length], { stripes: true, dots: i % 2 === 0 }), {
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

    // 結腸袋拱圈小鎮（3 座圓潤暖青房屋群）
    for (let i = 0; i < 3; i++) {
      const hx = cx - 6.2 + i * 3.6;
      const hz = tz - 8.2 + (i % 2) * 1.2;
      const col = i === 1 ? '#6fa89c' : PALETTE.colonTeal;
      const pouch = layeredCard([
        { pts: P2.shape.mound(r, { w: 4.2, h: 4.0, lobes: 3, depth: 0.14 }), paint: paintPaperBase(col, { bricks: true }) },
        { pts: P2.shape.mound(r, { w: 3.1, h: 2.9, lobes: 3, depth: 0.12 }), paint: paintPaperBase('#8fc0b4', { dots: true }), z: 0.45 },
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

    // 天空藍「水分回收水塔」＋ 會旋轉的白色紙風車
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
        wall: paintPaperBase(PALETTE.waterBlue, { stripes: true }),
        roof: paintPaperBase(PALETTE.cream, { hatch: true }),
      },
    });
    const rotor = new THREE.Group();
    rotor.position.set(0, 4.2, 1.95);
    for (let b = 0; b < 4; b++) {
      const blade = makeCard([[-0.22, 0], [0.22, 0], [0.35, 2.0], [-0.35, 2.0]], {
        paper: H.paper,
        thickness: 0.05,
        folds: [],
        back: 'mirror',
        paint: paintPaperBase(PALETTE.cream, { accentHex: PALETTE.waterBlue, stripes: true }),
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

    // 5 位可愛微笑「益生菌小居民」紙立牌
    const mColors = ['#f09b6e', '#76b59c', '#e6c35a', '#7aa7c7', '#d97c84'];
    for (let i = 0; i < 5; i++) {
      const mx = cx - 5.2 + i * 2.4;
      const mz = tz - 4.4 - (i % 2) * 0.9;
      const mCard = makeCard(P2.shape.mound(r, { w: 1.35, h: 1.8, lobes: 3, depth: 0.1 }), {
        paper: H.paper,
        thickness: 0.08,
        back: 'mirror',
        paint: (P) => {
          const { box, g } = P;
          P.fill(mColors[i]);
          P.felt(0.4);
          P.draw(() => {
            const cpx = box.x0 + box.w * 0.5;
            const cpy = box.y0 + box.h * 0.58;
            g.fillStyle = PALETTE.ink;
            g.beginPath(); g.arc(cpx - box.w * 0.14, cpy + box.h * 0.06, box.w * 0.05, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(cpx + box.w * 0.14, cpy + box.h * 0.06, box.w * 0.05, 0, Math.PI * 2); g.fill();
            g.strokeStyle = PALETTE.ink;
            g.lineWidth = Math.max(P.px * 2, box.w * 0.055);
            g.beginPath(); g.arc(cpx, cpy - box.h * 0.04, box.w * 0.15, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
          });
        },
      });
      const mh = registerPopup(null, null, {
        node: mCard,
        height: 1.8,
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

    // 暖金「健康順暢終點大拱門」（讓列車停靠終點時第 1 節車廂剛好穿過拱門、完整亮相微笑香蕉便便）
    const gateOuter = [[-5.0, 0], [-3.1, 0], [-2.9, 4.1], [0, 5.5], [2.9, 4.1], [3.1, 0], [5.0, 0], [5.2, 5.7], [0, 8.0], [-5.2, 5.7]];
    const gateHole = [[-3.0, 0], [3.0, 0], [2.8, 4.0], [0, 5.2], [-2.8, 4.0]];
    registerPopup(gateOuter, paintPaperBase(PALETTE.finishGold, { stripes: true, dots: true }), {
      x: cx - 0.6,
      z: trackZ(cx - 0.6),
      yaw: 0.68,
      holes: [gateHole],
      triggerX: cx - 0.6,
    });
    anim.anchors.finishArch = [cx - 0.6, 7.6, trackZ(cx - 0.6)];

    // 右側「健康燈塔」(8角 prismFold)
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
        wall: paintPaperBase(PALETTE.cream, { accentHex: '#d45a46', stripes: true }),
        roof: paintPaperBase('#d45a46'),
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

    // 終點雙層紙雕花壇與慶祝小房子
    const finishCottage = boxFold({
      w: 3.4,
      d: 2.5,
      wallH: 2.8,
      roofH: 1.5,
      paper: H.paper,
      seed: 709,
      paints: {
        front: paintPaperBase('#f3e3c2', { windows: true }),
        gable: paintPaperBase('#e2cca0', { hatch: true }),
        roof: paintPaperBase('#d9843b', { stripes: true }),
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

    // 彩色小旗幟歡送列
    const fCols = ['#e06954', '#5da08c', '#e6b84c', '#6390b5'];
    for (let i = 0; i < 4; i++) {
      const fx = cx - 4.2 + i * 2.8;
      const fh = registerPopup(
        [[-0.14, 0], [0.14, 0], [0.14, 1.95], [1.75, 2.65], [0.14, 3.35], [0.14, 3.55], [-0.14, 3.55]],
        paintPaperBase(fCols[i], { dots: true }),
        {
          x: fx,
          z: tz - 4.6 - (i % 2) * 1.4,
          yaw: -0.16 + (i % 2) * 0.28,
          sway: 0.9,
          triggerX: fx,
          popDelay: 0.08 + i * 0.05,
          silent: i > 0,
        },
      );
      anim.flags.push(fh);
    }
  }

  // --- 沿途背景、中景與近景前景壓邊紙藝 ---
  const midPalette = ['#d8b992', '#e0a98f', '#c8c39b', '#dfb87e', '#b6cbbd'];
  for (let x = -114; x <= 114; x += 5.4) {
    const tz = trackZ(x);
    const farZ = tz - 14.5 - r() * 7.5;
    const farCol = midPalette[Math.floor(r() * midPalette.length)];
    addBioDecor(x + (r() - 0.5) * 2.2, farZ, farCol, 3.8 + r() * 2.8, 0.35);

    if (Math.abs((x + 84) % 28) > 6 && Math.abs((x + 84) % 28) < 22) {
      const midZ = tz - 4.8 - r() * 4.5;
      addBioDecor(x + (r() - 0.5) * 2, midZ, midPalette[Math.floor(r() * 5)], 2.2 + r() * 1.7, 0.5);
    }
    if (r() < 0.72) {
      const southZ = tz + 3.1 + r() * 2.4;
      const shrubPts = P2.roughen(P2.shape.mound(r, { w: 2.3 + r() * 1.2, h: 1.2 + r() * 0.65, lobes: 6, depth: 0.22 }), r);
      registerPopup(shrubPts, paintPaperBase(midPalette[Math.floor(r() * 5)], { dots: true, stripes: true }), {
        x: x + (r() - 0.5) * 1.8,
        z: southZ,
        yaw: (r() - 0.5) * 0.35,
        sway: 0.55,
        res: 0.85,
        triggerX: x,
        silent: true,
      });
    }

    const nearZ = tz + 7.2 + r() * 6.5;
    const nearCol = x < -42 ? '#df9988' : x < 0 ? '#e3b077' : x < 42 ? '#e59d78' : '#7ab0a2';
    const nearW = 4.2 + r() * 2.2;
    const nearH = 2.8 + r() * 1.8;
    const nearPts = P2.roughen(P2.shape.mound(r, { w: nearW, h: nearH, lobes: 6, depth: 0.25 }), r);
    registerPopup(nearPts, paintPaperBase(nearCol, { dots: true }), {
      x: x + (r() - 0.5) * 2.5,
      z: nearZ,
      yaw: (r() - 0.5) * 0.3,
      sway: 0.45,
      res: 0.7,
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
    const rad = i % 2 === 0 ? 0.45 : 0.21;
    starShape.push([Math.cos(a) * rad, Math.sin(a) * rad + 0.45]);
  }
  const confettiShape = [[-0.26, 0], [0.26, 0], [0.22, 0.38], [-0.22, 0.38]];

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

  const salivaPool = makePool(dropShape, ['#4ba3cc', '#77c5e6'], 8);
  const acidPool = makePool(dropShape, ['#ebb342', '#df8f33'], 8);
  const bilePool = makePool(dropShape, ['#4e9657', '#74b371'], 6);
  const pancPool = makePool(dropShape, ['#eec852', '#f5df86'], 6);
  const nutrientPool = makePool(starShape, ['#f7cb52', '#ffe38a', '#f2a950'], 16);
  const waterPool = makePool(dropShape, ['#4799c4', '#7ac4e6'], 10);
  const confettiPool = makePool(confettiShape, ['#e26d5a', '#5da08c', '#ecc04c', '#6a96c2'], 24);

  const _carPos = new THREE.Vector3();

  // 輔助：確定性循環拋物弧線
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
    // 先全部隱藏，依列車所在區段啟用對應互動
    for (const pool of [salivaPool, acidPool, bilePool, pancPool, nutrientPool, waterPool, confettiPool]) {
      for (const m of pool) m.visible = false;
    }

    // 1. 口腔唾液澱粉酶滴落至第 0/1 節車廂（左右水滴亭接力噴灑）
    if (trainX >= -94 && trainX <= -74 && anchors.salivaDrop) {
      salivaPool.forEach((m, i) => {
        getCarWorld(i % 2, _carPos);
        const from = i % 2 === 0 ? anchors.salivaDrop : (anchors.salivaDropL || anchors.salivaDrop);
        arcBetween(m, from, [_carPos.x, _carPos.y + 0.25, _carPos.z], i / salivaPool.length, t, 0.92, 2.8, 2);
      });
    }

    // 2. 胃部胃酸與胃蛋白酶噴灑至車廂
    if (trainX >= -35 && trainX <= -19 && anchors.stomachTop) {
      acidPool.forEach((m, i) => {
        getCarWorld(i % 2, _carPos);
        const to = [_carPos.x, _carPos.y + 0.2, _carPos.z];
        arcBetween(m, anchors.stomachTop, to, i / acidPool.length, t, 0.9, 2.8, 2.5);
      });
    }

    // 3. 十二指腸：膽汁（翠綠）與胰液（鵝黃）雙向匯入車廂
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

    // 4. 小腸：金色營養星星從車廂騰空飛進絨毛森林頂端被吸收
    if (trainX >= 17 && trainX <= 39 && anchors.villiTips.length) {
      nutrientPool.forEach((m, i) => {
        getCarWorld(i % 3, _carPos);
        const from = [_carPos.x, _carPos.y + 0.15, _carPos.z];
        const tip = anchors.villiTips[i % anchors.villiTips.length];
        arcBetween(m, from, tip, i / nutrientPool.length, t, 0.78, 3.0, 4);
      });
    }

    // 5. 大腸：天藍水分水滴從車廂抽離飛往水塔風車回收
    if (trainX >= 47 && trainX <= 66 && anchors.waterTower) {
      waterPool.forEach((m, i) => {
        getCarWorld(i % 3, _carPos);
        const from = [_carPos.x, _carPos.y + 0.15, _carPos.z];
        arcBetween(m, from, anchors.waterTower, i / waterPool.length, t, 0.85, 3.2, 2);
      });
    }

    // 6. 終點大拱門慶祝彩紙花
    if (trainX >= 76 && anchors.finishArch) {
      const [ax, ay, az] = anchors.finishArch;
      confettiPool.forEach((m, i) => {
        const ang = (i / confettiPool.length) * Math.PI * 2 + 0.3;
        const rad = 3.2 + (i % 4) * 1.4;
        const to = [ax + Math.cos(ang) * rad, 0.3, az + Math.sin(ang) * rad * 0.75];
        arcBetween(m, [ax, ay - 0.5, az], to, (i * 0.13) % 1, t, 0.58, 2.6, 5);
      });
    }
  }

  return { update };
}
