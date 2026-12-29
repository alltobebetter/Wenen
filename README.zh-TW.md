<p align="center">
  <img src="public/icons/icon.svg" alt="紙上 Wenen 圖示" width="88">
</p>

<h1 align="center">紙上 Wenen</h1>

<p align="center">
  <em>行到水窮處，坐看雲起時。</em><br>
  一頁暖紙，一個人寫字。除此之外，沒有工具列。
</p>

<p align="center">
  <strong>使用其他語言閱讀：</strong>
  <a href="README.md">English</a> |
  <a href="README.zh-CN.md">簡體中文</a> |
  <a href="README.zh-TW.md">繁體中文</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <strong>線上預覽：</strong><a href="https://wenen.onnx.click">wenen.onnx.click</a>
</p>

<p align="center">
  <img src="docs/screenshot-zh-TW.png" alt="寫作頁面" width="720">
</p>

<p align="center">
  <img src="docs/screenshot-dark.png" alt="深色紙面" width="720"><br>
  <em>深色紙面——暖暗褐色，夜間寫作不刺眼。</em>
</p>

<p align="center">
  <img src="docs/screenshot-settings.png" alt="外觀設定" width="720"><br>
  <em>設定藏在右下角的安靜按鈕後面，需要時才開啟。</em>
</p>

<p align="center">
  <img src="docs/screenshot-tools.png" alt="文字工具" width="720"><br>
  <em>文字工具：搜尋、正則替換，以及只更動文字本身的清理操作。</em>
</p>

## 功能

- **只有一頁紙**——標題與純文字段落落在暖紙上；沒有工具列、富文本、圖片，貼上與拖入只保留純文字。
- **自動儲存到本機**——停頓 250ms 後寫入瀏覽器（失焦、切到背景、關閉頁面也會立即儲存），跨分頁開啟時有版本保護不會互相覆蓋；也可以手動儲存最多 5 份快照，隨時恢復或刪除。
- **寫得舒服**——全域字型（思源宋體 / 霞鶩文楷，西文 Newsreader 自託管）、字號 16–26、淺色/深色/跟隨系統紙面、專注淡化（只留目前段落清晰）、打字機捲動、可選字數目標（右下角顯示進度，選取文字時顯示選區字數）；寫作頁還有一鍵全螢幕（在設定「寫作」裡，隱藏瀏覽器介面、只留這一頁）。
- **會動的自繪游標**——標題與內文全域共用同一根游標（柔和/利落/常亮三檔），仿 VS Code 的「先快速到位、再柔和收尾」，停頓 500ms 後才閃爍，拼音組字期間照常跟隨；系統開啟減少動態效果時退回原生游標。
- **文字工具**——搜尋（疊加色塊高亮，關閉彈窗後底部搜尋列保留）、正則替換（支援 `$1`/`$2`）、清除空行、清除段首空白。
- **檔案**——匯出 `.txt` / `.md`，匯入 `.txt` / `.md`（也可以直接把檔案拖進頁面），列印永遠白底深字。
- **介面五語言**——簡體中文 / English / 繁體中文 / 日本語 / 한국어，預設跟隨瀏覽器語言。
- **自訂捲動條**——浮在內容之上不占版心，可拖拽，停滾後淡出。
- **離線可用**——PWA 外殼快取（網路優先），重開時恢復上次游標與捲動位置。

## 環境要求

- Node.js 18 或以上（僅用於本機靜態伺服器）
- 現代瀏覽器（Chrome、Edge、Firefox、Safari）

零依賴、零建置。

## 快速開始

```bash
git clone git@github.com:alltobebetter/Wenen.git
cd Wenen
npm start
```

然後開啟 <http://localhost:5173>。開發時可用 `npm run dev`，伺服器變更會自動重啟。

## 使用

- 直接開始寫即可——儲存是自動的，不必去找儲存按鈕。
- 底部安靜的細列顯示字數（與目標進度；選取文字時顯示選區字數）、儲存狀態和「設定」；設定面板分外觀 / 寫作 / 工具 / 檔案 / 關於五類。
- 在標題裡按 Enter，游標會落到內文開頭。

### 快捷鍵

| 按鍵 | 動作 |
|---|---|
| `Ctrl/Cmd + S` | 立即儲存 |
| `Ctrl/Cmd + ]` | 插入全形縮排（Tab 本身用於移動焦點） |
| `Shift + Enter` | 段內換行 |
| 標題內 `Enter` | 跳到內文開頭 |
| `↑` / `↓` 或 `Enter` / `Shift + Enter` | 搜尋的上一個 / 下一個符合項目 |

## 設定

| 變數 | 預設 | 說明 |
|---|---|---|
| `PORT` | `5173` | 本機伺服器連接埠 |

其餘一切——文件、設定、快照、捲動位置——都存在本機瀏覽器的 `localStorage` 裡，清除網站資料即全部清除。

## 專案結構

```
server.js               零依賴靜態伺服器
public/
  index.html            頁面與設定面板
  app.js                編輯器、游標、工具、儲存、捲動條
  i18n.js               五語字典（簡/英/繁/日/韓）與語言工具
  style.css             紙面主題、動效與列印樣式
  sw.js                 離線外殼快取（網路優先）
  manifest.webmanifest  PWA 清單
  icons/icon.svg        應用圖示（圓角三角描邊）
  sponsor/              微信 / 支付寶贊助碼（關於頁）
docs/screenshot*.png    截圖（en / zh-CN / zh-TW / ja / ko，含深色/設定/工具）
docs/promo/             宣傳截圖與推廣稿
```

## 隱私

文字不會離開這台裝置：沒有帳號、沒有同步、沒有統計。僅有的網路請求是頁面本身，以及首次使用時按字形切片從 Google Fonts 懶載入的中文字型（西文字型已自託管，離線可用）。

## 參與貢獻

歡迎 issue 與 pull request。請保持零依賴和這份安靜的氣質：如果一個功能需要工具列，它大概屬於別處。

<p align="center"><strong>LINUX DO:</strong> <a href="https://linux.do/">linux.do</a></p>
