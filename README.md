# NEXUS 未來科技展覽館

114 年度學生資訊圖表展，收錄 `相片/` 中的 31 件作品，涵蓋 10 個班級。以 Three.js 建立可旋轉與縮放的 3D 展廳，內有全息展台、懸浮展品、巡航裝置、儀表板與可互動的學生。Tone.js 在瀏覽器內合成背景輕音樂。

## 本機開啟

安裝 Node.js 22 或以上版本後，在專案根目錄執行下列指令。不需要額外安裝 npm 套件。

```sh
npm start
```

開啟 [http://127.0.0.1:4174/](http://127.0.0.1:4174/)。`npm start` 會先重新產生作品索引及離線清單，再啟動本機伺服器。若要指定其他連接埠，可設定 `NEXUS_PORT` 環境變數，例如在 PowerShell 執行 `$env:NEXUS_PORT = '4300'` 後再啟動。

## GitHub Pages 部署

1. 將完整專案放到 GitHub 儲存庫的 `main` 分支根目錄。確認 `index.html`、`.nojekyll`、`works.json`、`sw.js`、`sw-assets.js` 以及各資源目錄都在根目錄對應位置。
2. 在儲存庫進入 **Settings → Pages**。`Source` 選擇 **Deploy from a branch**，分支選 **main**，資料夾選 **/(root)**，再儲存。
3. 部署完成後，在同一頁開啟 GitHub 提供的 HTTPS 網址。專案型網站通常位於 `https://<帳號>.github.io/<儲存庫>/`。首頁、展品、音樂與 PWA 設定均以相對路徑解析，可在這個子路徑直接使用。

本專案採靜態部署，GitHub Pages 使用已打包的索引及資源。[GitHub Pages 發佈來源設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

`相片/` 包含學生原始作品，檔名與展品索引包含姓名、班級和座號。公開儲存庫及公開展覽頁面會使訪客能存取這些資料。

## 操作與安裝

| 裝置 | 操作 |
| --- | --- |
| 桌機 | 拖曳旋轉、滾輪縮放。聚焦 3D 場景後可用方向鍵旋轉、正負鍵縮放、Home 回到全景。 |
| 手機和平板 | 單指旋轉、雙指縮放、輕觸展品或人物。 |
| 所有裝置 | 用「回到全景」重設鏡頭。從「作品索引」依班級篩選，或用「自動播放」輪播作品。點目前展品可放大，點「背景音樂」開始播放。 |

在支援安裝的瀏覽器中，可使用頁面「安裝」按鈕或瀏覽器選單。iPhone 或 iPad 可從 Safari 的分享選單選取「加入主畫面」。PWA 需要 HTTPS 網站或本機迴路位址，並在首次連線時下載展廳程式與展品預覽。頁尾出現「已可離線參觀」後，即可離線逛展、切換作品與播放音樂。離線功能就緒後，連線開啟過的原圖可在快取保留期間再次離線閱讀，其他作品會顯示離線預覽。[PWA 安裝條件](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## 維護作品

1. 把圖檔放入 `相片/`。檔名依序為三位數年度、三位數班級、兩位數座號、姓名和副檔名，例如 `11420101王乙安.png` 會解析為 114 年度、201 班、01 號、王乙安。
2. 若有壓縮預覽，放入 `assets/previews/`，在原檔名後加上 `.jpg`，例如 `11420101王乙安.png.jpg`。若原圖在子目錄，預覽採用相同的子目錄。缺少預覽時會使用原圖。替換原圖時請同步更新或移除對應的舊預覽。
3. 執行 `npm run build`，並將生成的 `works.json` 和 `sw-assets.js` 一起提交。修改前端程式或離線資源後也要執行這個指令。瀏覽器會在舊展覽分頁關閉後啟用新版離線快取。

## 專案架構

```text
.
├── index.html                首頁與介面
├── style.css                 桌機、平板與手機版配置
├── manifest.webmanifest      PWA 名稱、啟動範圍與圖示
├── sw.js                     Service Worker 與離線快取策略
├── sw-assets.js              建置產生的快取版本及資源清單
├── works.json                建置產生的作品索引
├── package.json              建置及本機啟動指令
├── server.mjs                本機預覽伺服器
├── .nojekyll                 GitHub Pages 靜態發佈設定
├── .gitignore
├── README.md
├── scripts/
│   └── build.mjs             產生作品索引及 PWA 快取清單
├── src/
│   ├── main.js               展品索引、輪播、篩選與原圖
│   ├── hall.js               3D 場景、鏡頭、人物與裝置
│   ├── music.js              背景音樂
│   └── pwa.js                離線註冊與安裝按鈕
├── assets/
│   ├── icons/                192px、512px、遮罩安全及 Apple 圖示
│   └── previews/             31 張壓縮預覽
├── vendor/
│   ├── three/                Three.js、OrbitControls 與授權
│   └── tone/                 Tone.js 與授權
└── 相片/                     31 張原始作品
```
