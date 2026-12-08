# 手動移植 / Manual integration

`manifest.json` 列出每個來源檔與 SHA-256。先在官方 v2.2.0 的乾淨分支核對：

```bash
git status --short
sha256sum -c SHA256SUMS
git -C /path/to/Hi.Events apply --check /path/to/kit/patches/hi-events-burmese-v2.2.0.patch
git -C /path/to/Hi.Events apply --index /path/to/kit/patches/hi-events-burmese-v2.2.0.patch
```

`sha256sum` 在套件目錄執行。手動選取檔案時，新增項可從 `resources/` 複製到對應路徑。現有檔請以 patch 的逐段差異合併，尤其正自行維護 SSR、郵件或套件版本時。

| 路徑 | 手動處理方式 |
|---|---|
| `frontend/src/locales/my.po`、`my.js` | 新增 catalogs。從 `my.po` 編譯產出 JS，保留既有語系。 |
| `frontend/lingui.config.ts`、`frontend/src/locales.ts` | 合併 Burmese 註冊、Day.js 動態載入、BCP 47 `my-MM`、持久化及英文預設。 |
| `frontend/server.js`、`src/entry.{server,client}.tsx`、`src/StartupChecks.tsx`、`src/api/ssrRequestHeaders.ts` | 合併 SSR 語言、hydration 狀態、帳號偏好及 API 請求標頭。 |
| `LanguageSwitcher`、`routes/settings/Profile`、`utilites/embedLocale.ts`、`components/widget` | 合併語言選單、設定儲存與 Widget 明確語系。讓 `APP_FRONTEND_URL` 和 `VITE_FRONTEND_URL` 指向同一個對外來源。 |
| `backend/lang/my.json`、`backend/lang/my/`、`app/Locale.php` | 新增翻譯並合併 Laravel 語系列舉。 |
| `SetUserLocaleMiddleware`、`LocaleService`、`DateHelper`、`openapi.json` | 合併語言驗證、前後端優先順序、日期及實際 API 枚舉。API 可用 `X-HiEvents-Locale: my-MM` 明確指定。 |
| `frontend/public/fonts`、`backend/resources/fonts`、global SCSS 及各版型樣式 | 複製 Noto Sans Myanmar 字型和 OFL，合併載入規則與僅適用於緬甸語的 fallback。 |
| `backend/app/Mail`、`resources/views`、`InvoicePdfRenderer`、Checkout 及電子票 | 合併郵件、結帳、票券、PDF 的語言與字型接線。 |
| `frontend/package.json`、`yarn.lock`、`backend/composer.lock` | v2.2.0 原鎖檔已使用相容 Lingui 4.14.1。套件保留鎖檔與獨立依賴更新；相容性檢查需查看實際安裝解析。 |
| `e2e/tests`、`backend/tests/Unit/Services/Application/Locale` | 合併語言、郵件、字型、圖片與業務回歸。 |

```bash
cd frontend
yarn install --frozen-lockfile
yarn messages:compile
yarn tsc --noEmit
yarn build:ssr:client
yarn build:ssr:server
cd ../backend
composer install --no-interaction
composer check-platform-reqs
```

再建置 [本機映像](INSTALL.md) 並執行測試。若以手動 patch 安裝，在提交前用 `git diff --cached --check`，提交後用 `git revert <localization-commit>` 形成回滾提交。若工作樹包含後續修改，先在分支裡整合或處理衝突。

English. Copy the catalog and binary fonts at the listed paths, merge existing code by diff, and keep the upstream lockfiles on v2.2.0. The manifest enumerates every transported file, including the date, Widget, SSR, checkout, ticket and mail integration points. Run the build commands above and verify cookie isolation, image MIME, Burmese checkout and Mailpit on a separate Compose project.
