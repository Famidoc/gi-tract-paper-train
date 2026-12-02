# 消化道特快車｜食物進入腸胃道的小火車（v3.0 陽光繪本玩具箱・張醫師原創風格）

使用 **Three.js** 與 **`papercraft`** 中文客製版技能打造的手工立體書風格醫學衛教作品，並於 v3.0 全面升級為專屬品牌原創風格：**陽光繪本玩具箱（Toybox & Washi Paper）**。

- **線上互動網頁版（GitHub Pages）**：https://famidoc.github.io/gi-tract-paper-train/

## v3.0 原創風格亮點
- **陽光馬卡龍紙藝配色與清朗晨光**：採用雲朵和紙、草莓粉、晴空藍、檸檬黃、薄荷綠等明亮馬卡龍色票與清透薰衣草藍晨光陰影，搭配圓點、條紋、手縫虛線（Stitching）與彩色和紙膠帶（Washi Tape）拼貼細節，在保持極致霧面紙纖維的同時呈現充滿童趣的陽光樂園感。
- **專屬品牌 IP「張醫師紙偶車長（Famidoc Conductor）」**：戴著圓框眼鏡、聽診器、車長帽與小黃背包的張醫師紙偶站上車頭開心揮手領航，駕駛室並印有致敬單車精神的迷你單車徽章。
- **全場景擬人化演戲**：微笑吐司、飯糰、太陽蛋、小魚、蘋果、花椰菜，以及唾液水滴精靈、胃部大鍋爐、胰臟工廠、小腸絨毛與大腸益生菌好朋友，全部擁有閃亮豆豆眼與可愛微表情。
- **歡樂玩具交響配樂與擬聲音效（`src/toybox-music.js` + `src/audio.js`）**：全新 112 BPM C 大調歡樂進行曲，由馬林巴木琴、鐵琴／鐘琴、烏克麗麗掃弦、撥弦低音與木魚沙鈴合奏，並搭配木質玩具汽笛、咀嚼木塊、胃部泡泡、營養星上升音階與終點拉砲慶祝音效（同步支援即時網頁與離線 MP4，並預留未來旁白自動閃避 Ducking 接口）。
- **旅遊集章護照 HUD ＋ 活潑推近運鏡 ＋ 雙版本署名 Footer**：左上角改為郵票齒孔明信片與確定性「啪！」蓋章動畫（含 7 站進度集章點）；抵達站點時鏡頭柔和微推近；網頁版與 MP4 版最下方皆呈現 `@2026 by Famidoc Chang & Antigravity`。

## 如何在本機開啟互動網頁版
因為頁面使用 ES Modules，請透過本地靜態伺服器開啟（不可直接雙擊 `index.html`）：

```powershell
# 方法一（最推薦）：直接雙擊專案資料夾裡的 start-preview.bat

# 方法二：手動使用 Python 內建伺服器
cd D:\antigravity\gi-tract-paper-train
python -m http.server 8765
# 接著於瀏覽器打開 http://localhost:8765/
```

## 如何重新錄製 MP4 影片

```powershell
# 橫式 1080p 24fps（含音樂與紙雕/玩具音效）
python C:\Users\USER\.gemini\config\skills\papercraft\scripts\capture.py D:\antigravity\gi-tract-paper-train --size 1080p --audio --out dist gi-tract-paper-train-1080p:timeline=72,24

# 直式 FB / IG Reels 版（9:16 1080x1920）
python C:\Users\USER\.gemini\config\skills\papercraft\scripts\capture.py D:\antigravity\gi-tract-paper-train --size reel --audio --out dist gi-tract-paper-train-reel:timeline=72,24
```
