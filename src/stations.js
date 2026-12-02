// 消化道紙雕小火車：站點資料、溫柔 S 型鐵道幾何、顏色色票與時間軸配置

export const DURATION = 72; // 總片長（秒）

// 量身訂製的暖色系繪本紙感色票（拒絕電玩螢光色與死黑灰，以暖奶油紙與溫潤墨色為基調）
export const PALETTE = {
  ground: '#e8dcc4',          // 主體暖奶油紙底
  groundWarm: '#e2ceb0',      // 水彩暖斑
  groundCool: '#d8d6c2',      // 淡鼠尾草襯斑
  ink: '#3a2416',             // 深焙可可墨線
  cream: '#f7efe0',           // 奶油白紙
  shadowTint: '#9c5c32',      // 暖琥珀陰影色調
  haze: '#e5d4b6',            // 遠景暖霧
  railTie: '#8b5e3c',         // 牛皮紙枕木
  railSteel: '#5f4b3c',       // 暖鐵灰紙軌
  // 主角列車
  locoBody: '#c94c38',        // 陶紅車身
  locoCream: '#f3e5cb',       // 奶油車頂
  locoGold: '#d99e3b',        // 銅金煙囪與邊飾
  carBlue: '#4f7a8e',         // 藍灰貨車廂
  carTeal: '#5b8a7d',         // 藍綠貨車廂
  carOchre: '#c68d46',        // 赭黃貨車廂
  // 七大分區生理色票（溫潤紙感）
  oralPink: '#e28f84',        // 口腔粉珊瑚
  esophagusRose: '#d67368',   // 食道暖珊瑚
  stomachTerra: '#d87e4a',    // 胃部暖橘陶
  acidGold: '#e5b24c',        // 胃液暖金
  liverPlum: '#96473d',       // 肝臟棗紅
  gallGreen: '#598d5e',       // 膽囊翠綠
  pancreasAmber: '#e3bb5b',   // 胰臟鵝黃
  villiPeach: '#df8c63',      // 小腸絨毛蜜桃橘
  villiLight: '#f0b68b',      // 絨毛淺暖層
  colonTeal: '#5d988c',       // 大腸薄荷青
  waterBlue: '#5690a8',       // 水分回收水藍
  finishGold: '#daa03b',      // 健康順暢暖陽金
};

// 全程 S 型微彎鐵道座標 (X: -102 .. +102)
export const TRAIN_X_START = -94;
export const TRAIN_X_END = 90;

export function trackZ(x) {
  return 2.5 + Math.sin(x * 0.042) * 3.1 + Math.cos(x * 0.088 + 0.5) * 1.3;
}

export function trackAngle(x) {
  const dx = 0.25;
  const dz = trackZ(x + dx) - trackZ(x - dx);
  return Math.atan2(-dz, dx * 2); // Three.js Y 軸逆時針旋轉角，車頭朝 +X
}

// 七大消化道站點定義
export const STATIONS = [
  {
    id: 1,
    code: '01 / 07',
    name: '口腔站',
    en: 'ORAL CAVITY',
    sub: '牙齒咀嚼・唾液澱粉酶',
    accent: PALETTE.oralPink,
    x: -84,
    timeSec: 4.5,
    focusTime: 5.0,
    factTitle: '消化旅程的第一道關卡：物理研磨＋唾液澱粉酶',
    fact: '上下排牙齒配合咬合把食物磨細，同時拌入「唾液澱粉酶」滴液將澱粉轉為麥芽糖，原本的吐司飯糰就會揉成圓潤好吞嚥的「食團」喔！',
    tip: '每口食物建議咀嚼 20～30 下，讓大腦及時收到飽足訊號。',
  },
  {
    id: 2,
    code: '02 / 07',
    name: '食道站',
    en: 'ESOPHAGUS',
    sub: '會厭把關・波浪蠕動',
    accent: PALETTE.esophagusRose,
    x: -56,
    timeSec: 15.5,
    focusTime: 16.0,
    factTitle: '會厭閘門守護氣管，肌肉拱門波浪推送',
    fact: '吞嚥的一瞬間，會厭軟骨小閘門會迅速蓋住氣管避免嗆到；接著食道平滑肌像一連串有節奏的拱門，以「蠕動波」溫柔把食團一路護送進胃裡，就算倒立也能進食。',
    tip: '吃飯少急促說話，能讓會厭閘門與食道蠕動更順暢安全。',
  },
  {
    id: 3,
    code: '03 / 07',
    name: '胃部站',
    en: 'STOMACH',
    sub: '胃酸殺菌・胃蛋白酶分解',
    accent: PALETTE.stomachTerra,
    x: -28,
    timeSec: 26.0,
    focusTime: 26.5,
    factTitle: 'J 字形大鍋爐：強酸消毒、揉捏成食糜',
    fact: '胃壁會分泌胃酸消滅多數細菌，並啟動胃蛋白酶拆解蛋、魚、肉類的蛋白質；厚實的「胃黏膜保護牆」保護胃壁不被自己消化。經過 2～4 小時攪拌，食物會變成細緻的「食糜」。',
    tip: '定時定量、避免過飽或剛吃飽就平躺，能減少胃食道逆流發生。',
  },
  {
    id: 4,
    code: '04 / 07',
    name: '十二指腸站',
    en: 'DUODENUM',
    sub: '肝膽胰液・黃金交會站',
    accent: PALETTE.liverPlum,
    x: 0,
    timeSec: 36.0,
    focusTime: 36.5,
    factTitle: '消化酶大集合！肝、膽、胰聯手上場',
    fact: '剛離開酸溜溜的胃，十二指腸立刻迎來兩大支援：肝臟製造並由膽囊送出的「膽汁」負責乳化油脂；胰臟送來的「胰液」富含多種酵素並中和胃酸，準備好進行高效率吸收！',
    tip: '均衡攝取好油脂與原型食物，能讓膽汁與胰臟酵素運作得更從容。',
  },
  {
    id: 5,
    code: '05 / 07',
    name: '小腸站',
    en: 'SMALL INTESTINE',
    sub: '絨毛森林・營養大吸收',
    accent: PALETTE.villiPeach,
    x: 28,
    timeSec: 46.5,
    focusTime: 47.0,
    factTitle: '展開相當於一個網球場！營養飛進絨毛被吸收',
    fact: '小腸內壁布滿指狀「絨毛」森林，把吸收表面積放大數百倍！食糜裡的葡萄糖、胺基酸與維生素化作金色營養星被絨毛吸收送往全身，車廂隨之變輕，只剩膳食纖維繼續前進！',
    tip: '細碎吸收靠這裡：豐富多樣的原型食物能提供最完整的微量營養素。',
  },
  {
    id: 6,
    code: '06 / 07',
    name: '大腸站',
    en: 'LARGE INTESTINE',
    sub: '水分回收・益生菌守護',
    accent: PALETTE.colonTeal,
    x: 56,
    timeSec: 57.0,
    focusTime: 57.5,
    factTitle: '回收珍貴水分與電解質，益生菌的大本營',
    fact: '食物殘渣與膳食纖維來到結腸袋小鎮後，大腸像水塔般把水分與礦物質妥善回收；數兆個有益腸道菌也在這裡發酵膳食纖維、製造維生素 K 與短鏈脂肪酸，守護免疫力。',
    tip: '膳食纖維是益生菌最愛的便當（益生元），多吃蔬果與全穀能養好菌！',
  },
  {
    id: 7,
    code: '07 / 07',
    name: '直腸與終點站',
    en: 'HEALTHY FINISH',
    sub: '多喝水・多蔬果・順暢健康',
    accent: PALETTE.finishGold,
    x: 84,
    timeSec: 68.0,
    focusTime: 68.5,
    factTitle: '回收珍貴水分，成型健康「黃金香蕉便便」',
    fact: '水塔把殘渣裡的水分妥善回收、益生菌快樂發酵膳食纖維，原本鬆散的殘渣就此塑形為最健康的布里斯托第四型「黃金香蕉便便」，順利抵達終點！',
    tip: '每天喝足約體重(kg)×30 ml 的白開水，配合 25g 以上膳食纖維，順暢不卡關！',
  },
];

export function stationForX(x) {
  let best = STATIONS[0];
  let minD = Infinity;
  for (const s of STATIONS) {
    const d = Math.abs(x - s.x);
    if (d < minD) {
      minD = d;
      best = s;
    }
  }
  return best;
}
