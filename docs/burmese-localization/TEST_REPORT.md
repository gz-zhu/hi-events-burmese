# 測試報告

隔離執行環境使用 WSL 的 PHP 8.3.6、PostgreSQL 16.15、Mailpit 與 Chromium。早期語系單元測試另於官方映像提供的 PHP 8.5.13 通過。正式運行的 All-in-One 繼續使用官方 v2.2.0 映像。

## 目錄、型別與靜態檢查

| 檢查 | 結果 |
|---|---|
| Lingui messages:extract | 通過。最終英文與緬甸語目錄各 5,280 筆，緬甸語 0 缺漏。既有 22 份 PO 的鍵、語境與譯文逐項等同基線。 |
| Lingui messages:compile | 通過，已提交正式生成的 my.js。 |
| TypeScript | tsc --noEmit 通過。 |
| 前端正式建置 | 最終 Vite 客戶端與 SSR 伺服器建置均通過。Rollup 仍有套件及 bundle 大小警告。 |
| PHP 語法／Pint | 修改的 PHP 資源與程式語法檢查通過。Pint 在修整格式後通過 12 檔。 |
| 翻譯結構 | 6,578 個分批 ID 齊全，合併目錄 6,979 鍵，0 空白、0 應用目錄英文缺漏、0 無效占位符。已逐項記錄 60 個刻意保留的詞。 |
| OpenAPI | 真實 Laravel 重新匯出，scramble:analyze 通過。差異為 3 個 locale enum 增加 my。 |

## 隔離後端及功能

- PHP Unit suite 完成 2,531 項，6,218 個 assertions，0 失敗。執行器同時回報 22 個 PHPUnit notices、2 個 skipped、35 個 risky。相關後端篩選測試為 28/28，94 個 assertions。含 LocaleService、Widget 驗證、發票、郵件與驗票。最終程式的語系與郵件單元複驗為 15/15，53 個 assertions。
- API smoke 驗證錯誤登入表單在 my-MM 回傳 HTTP 422 與緬甸語訊息，不支援的語言標籤回傳 422 與英文。
- 最新隔離 HTTP 併發探針為 22/22，涵蓋 21 個既有語系及緬甸語。最終正式建置的 Playwright SSR／語言切換專項為 2/2。
- 最終緬甸語功能專項通過。以實際 API 建立 JPY、Asia/Tokyo 的測試活動，完成免費訂單，透過 Mailpit 收到緬甸語主旨、HTML 語言和活動名稱，並以票券資料完成驗票 API。隔離資料庫唯讀核對顯示訂單與參加者均儲存 my，幣別與時區保持 JPY、Asia/Tokyo。Chromium 電子票頁顯示緬語，390 像素寬度未出現頁面水平溢出。
- 緬甸語候補 API 和 Mailpit 通過。使用 my-MM 應用語系並送出日語瀏覽器偏好，仍收到帶緬甸語主旨與 lang="my" 的候補確認信。
- 另在實際票券列印路由取得 HTTP 200 與 my-MM，產生 Chromium PDF。從頁面渲染的 QR 圖像解出的資料與隔離票券的參加者識別碼一致。兩張合成 PDF 的 QR 也均解碼成功。使用軟體解碼，實體裝置驗收待辦。
- 早期整組 E2E 在尚未補齊的本機測試設定中遇到資料庫遷移重疊、S3 預設及速率限制。修復了隔離環境的配置並跑過後續專項。廣範 12 個既有瀏覽器案例並未全數通過。

## 驗收限制

- Dompdf 3.1.6 在嵌入相同緬甸語 Regular、Bold 後仍有可見字形位置偏移。緬甸語伺服器發票視覺驗收為 BLOCKED。詳見 [PDF 證據與候選方案](PDF_RENDERING.md)。
- Stripe 付費與退款實際測試為 BLOCKED，沒有專用 Stripe 測試憑證。電子郵件驗收限隔離 Mailpit，實際外部信箱客戶端尚未驗證。
- 6,919 個緬甸語譯項皆待母語審校。獨立 Docker 自訂映像、正式運行切換與回滾演練屬第三階段，等待批准。
