# 虎虎學堂

給國小三年級到國中三年級的遊戲化學習網站：英文、數學、理化，每天 5 分鐘。

**網址**：<https://canfet.github.io/huhu-academy/>

## 功能

- 12 個單元、36 關、180 道題目（英文 4 單元、數學 4 單元、理化 4 單元）
- 六種題型：選擇、聽音選圖、拼字、填空（含分數、小數、負數）、數線、配對
- 帳號登入（暱稱＋4 位數密碼），進度同步到雲端，換裝置也能接著玩
- 斷網時進度先存在裝置，連線後自動補傳；兩台裝置同時玩會自動合併
- 經驗值、每日目標、連續天數、星星、徽章、家長報告
- 題庫放在 Google 試算表，老師或家長可以直接改題目

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `index.html`、`style.css`、`app.js` | 網頁 |
| `config.js` | Apps Script 網址設定 |
| `data/content.json` | 預設題庫（第一次建立試算表時匯入，也是連不上伺服器時的備用題庫） |
| `apps-script/Code.gs` | 後端程式，貼到 Google 試算表的 Apps Script |
| `tools/make_content.py` | 產生 `data/content.json` 的腳本 |
| `docs/DEPLOY.md` | **部署、改題目、管理學生、防濫用說明** |

## 開始使用

請照 [docs/DEPLOY.md](docs/DEPLOY.md) 建立資料庫。還沒設定 Apps Script 網址前，網站會以離線模式運作（題目讀 `data/content.json`，進度只存在瀏覽器）。
