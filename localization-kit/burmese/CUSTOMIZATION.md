# Hi.Events Burmese Localization Kit 移植與客製化開發指南

The full Burmese source includes a neutral overlay at examples/customization/my-brand. Existing runtime configuration serves its name, colors, read-only logo and favicon. Each brand uses its own Compose project, database, storage, secrets and URL.

| 項目 | 修改位置及範例 | 驗證 |
|---|---|---|
| 活動名稱、Logo、封面及票券 | 後台活動 Settings、Homepage Designer、Ticket Designer。先建立草稿活動，再更換封面 PNG 或票券 Logo。 | 公開活動頁、購票及電子票。 |
| 系統名稱 | Compose 的 APP_NAME、VITE_APP_NAME 可由 Hi.Events 改成 Example Events。 | 頁籤、登入頁、Mailpit。 |
| 全站 Logo | VITE_APP_LOGO_LIGHT、VITE_APP_LOGO_DARK 指向 frontend/public/ 中的新資源，或範例的唯讀掛載。 | 登入頁、導覽、錯誤頁、手機版。 |
| Favicon | VITE_APP_FAVICON 指向自家 PNG 或 SVG。 | icon URL、HTTP 和 MIME。 |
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
