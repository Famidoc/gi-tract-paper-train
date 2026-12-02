# 消化道特快車｜食物進入腸胃道的小火車（2.0 立體紙雕互動繪本）

使用 **Three.js** 與 **`papercraft`** 中文客製版技能打造的手工立體書風格醫學衛教作品。

- **線上互動網頁版（GitHub Pages）**：https://famidoc.github.io/gi-tract-paper-train/

## 2.0 版核心亮點
- **全 7 站螢幕內 Pop-up 摺立**：列車接近進入視野後，口腔、食道、胃、十二指腸、小腸、大腸、終點站地標依序從紙面春彈立起。
- **食物 5 階段消化變身**：
  1. 原型美食（吐司飯糰／太陽蛋小魚／蘋果花椰菜紅蘿蔔）
  2. 口腔咀嚼成「食團」
  3. 胃與十二指腸混合成「暖金食糜」
  4. 小腸吸收營養後車廂變輕、僅餘「膳食纖維」
  5. 大腸回收水分成型為可愛繪本風「健康黃金香蕉便便（布里斯托第四型）」
- **7 大器官 × 車廂紙雕互動**：唾液澱粉酶滴落、食道跟車波浪蠕動、胃酸滴落、肝膽胰液雙向匯入、小腸金色營養星飛進絨毛森林、大腸水分飛往水塔風車＋益生菌歡呼、終點拱門彩紙花慶祝。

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
# 橫式 1080p 24fps（含音樂與紙雕/環境音效）
python C:\Users\USER\.gemini\config\skills\papercraft\scripts\capture.py D:\antigravity\gi-tract-paper-train --size 1080p --audio --out dist gi-tract-paper-train-1080p:timeline=72,24

# 直式 FB / IG Reels 版（9:16 1080x1920）
python C:\Users\USER\.gemini\config\skills\papercraft\scripts\capture.py D:\antigravity\gi-tract-paper-train --size reel --audio --out dist gi-tract-paper-train-reel:timeline=72,24
```
