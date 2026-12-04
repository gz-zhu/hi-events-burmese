# Hi.Events 緬甸語本地化

基線為 Hi.Events v2.2.0（6ec8a791）。應用程式和儲存使用 my，區域格式使用 my-MM，選單使用 မြန်မာဘာသာ。

| 階段 | 交付 |
|---|---|
| 2A | 前後端註冊、SSR 語系交接、選單、Widget、OpenAPI |
| 2B | Lingui 正式提取、緬語前端目錄、占位符核對 |
| 2C | Laravel JSON 與分組資源、訂單與候補語系、郵件 |
| 2D | Noto Sans Myanmar、混排與響應式驗證 |
| 2E | 電子票／伺服器發票 PDF 樣張及渲染檢查 |
| 2F | 型別、建置、語系與瀏覽器回歸，彙整交付 |

用隔離測試環境驗證。運行中的 hi-events-local 保持官方映像。既有資料卷、環境設定、Stripe 設定與上游 Git 遠端操作均由原工作流程管理。
