# Hi.Events Burmese Localization Kit 移植與客製化開發指南

The full Burmese source includes a neutral overlay at examples/customization/my-brand. The optional custom image serves the example name, colours, logos and browser icons. Each brand uses its own Compose project, database, storage, secrets and URL.

| 項目 | 修改位置及範例 | 驗證 |
|---|---|---|
| 活動名稱、Logo、封面及票券 | 後台活動 Settings、Homepage Designer、Ticket Designer。先建立草稿活動，再更換封面 PNG 或票券 Logo。 | 公開活動頁、購票及電子票。 |
| 系統名稱 | Compose 的 APP_NAME、VITE_APP_NAME 可由 Hi.Events 改成 Example Events。 | 頁籤、登入頁、Mailpit。 |
| 全站 Logo | VITE_APP_LOGO_LIGHT、VITE_APP_LOGO_DARK 指向 frontend/public/ 中內建的品牌資源。 | 登入頁、導覽、錯誤頁、手機版。 |
| Favicon | VITE_APP_FAVICON 指向自家 PNG、SVG 或 ICO，並同步處理 SSR、Apple Touch 和 Manifest。 | 檢查瀏覽器實際載入的資源、HTTP 和 MIME。 |
| 郵件 Logo | APP_EMAIL_LOGO_URL、APP_EMAIL_LOGO_LINK_URL 使用收信者可達的 PNG 及網站 URL。 | Mailpit 郵件標記、圖片、替代文字。 |
| 品牌色 | VITE_APP_PRIMARY_COLOR、VITE_APP_SECONDARY_COLOR，例如 `#395E73` 與 `#849FAD`。 | 明暗模式及文字對比。 |
| Mantine Theme | frontend/src/App.tsx 及 utilites/themeColors.ts。將新增顏色接到既有 theme。 | SSR 與瀏覽器一致。 |
| CSS Variables 及 SCSS | frontend/src/styles/global.scss 及各元件的 module.scss。將局部顏色改為共用變數。 | 桌面和 390px 手機錄圖。 |
| 字型 | frontend/public/fonts、styles/global.scss、constants/homepageFonts.ts。加入品牌授權字型，保留 Myanmar fallback。 | 緬甸語、日語、英文與長字串。 |
| 登入頁 | components/layouts/AuthLayout/AuthShell.tsx、routes/auth/Login。調整視覺區圖片或間距。 | 鍵盤、登入、錯誤訊息、語言。 |
| Sidebar | components/layouts/AppLayout/Sidebar。保留導覽群組和捲動容器。 | 權限、手機、矮視窗。 |
| Topbar | components/layouts/AppLayout/Topbar。將自有 Logo 連回品牌首頁。 | 桌面導覽與手機選單。 |
| Dashboard | components/routes/organizer/OrganizerDashboard。沿用既有統計查詢與幣別。 | 權限、數字、空狀態。 |
| 公開活動頁 | components/layouts/EventHomepage。用既有分區與 Theme 設定調整封面。 | SSR、Widget、未登入購票。 |
| 部署網址及埠 | 實際對外 URL 同步更新 APP_FRONTEND_URL、VITE_FRONTEND_URL、VITE_API_URL_CLIENT、APP_CDN_URL 與 Compose port mapping。 | CORS、公開圖片、HTTPS。 |
| 新功能 | 依 Laravel Action → Handler → Repository 與 React Query 既有模式新增，使用既有權限和 Lingui。 | API、PHPUnit、TypeScript、E2E。 |

先建獨立分支與 Compose project。依 [建置指令](INSTALL.md) 驗證，每次改一組設定。設定型修改只需同一 project 重建 app 容器，程式碼修改先執行 TypeScript、SSR Build 和相應測試。若 Mailpit Logo 不顯示，核對 SMTP 收件結果以外的公開圖片網址及 MIME。

範例的 Compose 路徑以 docker/all-in-one 為基準。可移除品牌覆蓋檔參數並以同一 project 重建 app。程式碼回滾使用 Git revert。保留 Hi.Events 的可見署名和授權檔。

English. Use runtime settings for branding and scoped source changes for layouts. Verify images, locale handling, account access and checkout before updating a deployment. Roll back by recreating only the app with the previous overlay and image.

## Browser Favicon & Web App Icons Customization

瀏覽器分頁使用 favicon。iOS 加到主畫面的捷徑使用 Apple Touch Icon。Chrome / Edge 安裝的網站捷徑從 Web App Manifest 取得圖示。頁內和郵件 Logo 仍由前表的配置管理。Prepare a square transparent PNG with a legible mark at 16 px. A rectangular logo can sit on a transparent square with equal proportional scaling. Use an SVG with a viewBox for vector favicons, or an actual ICO containing 16, 32 and 48 px frames for older browser and bookmark requests. Use PNG for the 180 px Apple Touch Icon and the 192/512 px manifest entries.

在自己的品牌分支及獨立測試 Compose project，從套件或私人開發分支取得 `examples/customization/my-brand`。替換 `public/icon-source.png`，編輯 `public/site.webmanifest` 的 name / short_name，並編輯 `compose.brand.yml` 的名稱、顏色、Logo URL 與 `VITE_APP_FAVICON`。範例的 `make-browser-icons.py` 保留比例、透明度及留白，輸出 PNG / ICO。原檔請保存於自己的品牌庫。現成 SVG 可當主要 icon。如果來源是 SVG，可用 Inkscape 將圖示以 512 px 寬匯出為透明 PNG，再生成觸控、Manifest 與 ICO 版本。

**Bash** 於已套用 Burmese Kit 的乾淨源碼根目錄執行。若範例隨 ZIP 解壓至其他位置，調整 `example` 為實際路徑。從 SVG 匯出可選用 `inkscape mark.svg --export-type=png --export-width=512 --export-filename=mark.png`。

```bash
example=examples/customization/my-brand
python3 -m venv .icons-venv
.icons-venv/bin/python -m pip install Pillow
.icons-venv/bin/python "$example/make-browser-icons.py" /path/to/mark.png "$example/public"
.icons-venv/bin/python "$example/apply-browser-icons.py" .
docker build --pull=false -f Dockerfile.burmese \
  --build-arg SOURCE_REVISION="$(git rev-parse HEAD)" \
  -t example-events:burmese-v2.2.0-icons .
```

**PowerShell** 同一源碼根目錄執行。Docker Desktop 需與 WSL 共用引擎。若執行於 Windows checkout，將 Bash 指令交給 WSL 並從 WSL 檢查 Docker 權限與目錄路徑。

```powershell
$Example = '.\examples\customization\my-brand'
py -3 -m venv .icons-venv
$Python = '.\.icons-venv\Scripts\python.exe'
& $Python -m pip install Pillow
& $Python "$Example\make-browser-icons.py" 'C:\path\mark.png' "$Example\public"
& $Python "$Example\apply-browser-icons.py" .
$Revision = git rev-parse HEAD
docker build --pull=false -f Dockerfile.burmese --build-arg "BURMESE_SOURCE_REVISION=$Revision" -t example-events:burmese-v2.2.0-icons .
```

部署前先提交品牌源碼，或如需重做剛建好的試作映像，以提交後完整 SHA 重建。從 `docker/all-in-one` 使用既有 `docker-compose.yml`、`compose.burmese-local.yml` 與品牌 `../../examples/customization/my-brand/compose.brand.yml`，維持該站的 project、環境檔、既有服務和儲存。為試作配置獨立站點及 URL。完整環境範例見 [安裝指南](INSTALL.md)。

### 改動位置與 MIME

- `frontend/public/custom-brand/` 保存建置會收錄的圖示。範例腳本將真正的 ICO 同步至 `frontend/public/favicon.ico`，並讓 `docker/all-in-one/nginx/nginx.conf` 的根路徑 favicon 精確指向編譯後的圖示，並指定 `image/x-icon`。
- `frontend/index.html` 保留唯一一組品牌宣告。Apple Touch 和 Manifest 是靜態 head 項目。初始 favicon 位於 `<!--render-helmet-->` 區塊，SSR 用 Helmet 輸出取代整個區塊。若直接編輯，移除舊官方 favicon、Apple Touch、manifest 宣告，避免互相競爭。
- `frontend/src/App.tsx` 讓 Helmet 宣告 `rel="icon"` 與相容的 `rel="shortcut icon"`。同步設定 `frontend/index.html` 讓靜態 fallback 使用同一圖示。若主要使用自己的 SVG，將 SVG 放在 `frontend/public/custom-brand/`、在 Compose 設定 `VITE_APP_FAVICON: /custom-brand/mark.svg?v=<內容版本>`，同步更新 fallback 的 href 與 type。ICO 選用 `image/x-icon` 或與伺服器一致的 `image/vnd.microsoft.icon`。
- `frontend/public/custom-brand/site.webmanifest` 的 icons 陣列使用實際 URL、尺寸和 MIME，例如 `{"src":"/custom-brand/icon-192.png?v=sha256前12碼","sizes":"192x192","type":"image/png"}`。Nginx 載入 `/etc/nginx/mime.types`。如果靜態伺服器未宣告 `.webmanifest` MIME，將它映射為 `application/manifest+json`。
- 使用內容雜湊更新 favicon、Apple、manifest 及 manifest 內的每個圖示 URL。範例腳本自動更新 PNG 圖示和 manifest，SVG/ICO 自訂 URL 的版本需跟著換。正常重新整理，或用新的瀏覽器測試使用者設定檔確認快取更新。

```tsx
const favicon = getConfig("VITE_APP_FAVICON") || "/custom-brand/favicon.png";
const extension = favicon.split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
const type = Object.entries({
    png: "image/png", svg: "image/svg+xml", ico: "image/x-icon",
}).find(([format]) => format === extension)?.[1];
<Helmet>
    <link rel="shortcut icon" sizes="48x48" type="image/x-icon" href="/custom-brand/favicon.ico"/>
    <link rel="icon" type={type} href={favicon}/>
</Helmet>
```

### 驗證與回滾

- 建置需通過 `yarn messages:compile`、`yarn tsc --noEmit`、SSR Client 與 SSR Server。使用 `curl -fsSI http://localhost:8139/custom-brand/favicon.png` 或 `curl.exe -fsSI http://localhost:8139/custom-brand/favicon.png` 確認 HTTP 和 Content-Type，再以下載檔的實際格式、尺寸和雜湊核對。
- 在 Chrome / Edge 開新的測試設定檔，先檢查 HTML 原始碼，再檢查 hydration 後的 head、頁籤及 Network 實際載入的圖示。另查 DevTools → Application → Manifest、登入頁、Dashboard、公開活動和 Checkout。重啟及僅重新建立 app 後複查。iOS 實機可用「加入主畫面」確認 180 px 捷徑圖示。
- 回滾至官方圖示時，在同一 Compose project 使用之前的官方或純 Burmese 映像，移除品牌覆蓋並只重建 app。例如在適用的 base / Burmese overlay 執行 `docker compose -f docker-compose.yml -f compose.burmese-local.yml up -d --no-deps --force-recreate all-in-one`。保留 PostgreSQL、Redis、Storage 及既有密鑰。若直接維護分支則 revert 品牌提交並重新建置，核對官方 /manifest-icons 和 manifest 回復。
