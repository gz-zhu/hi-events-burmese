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

## Stage A–E 檢查點與交接

| 階段 | 目前成果 | 後續 |
|---|---|---|
| Stage A　狀態恢復 | 從既有分支和已保存批次恢復。分批譯稿、來源、審校提示、PDF 合成證據及驗證腳本已提交。 | 使用 Git 檢查點恢復。 |
| Stage B　翻譯合併 | 合併 6,979 個資源鍵，完成原文鍵、UTF-8、占位符及語法檢查。 | 進行母語審校並版本化修訂。 |
| Stage C　隔離驗收 | 保留已完成的建置和測試紀錄。針對緬甸語 SSR、JPY 免費訂單、Mailpit、PDF 和驗票驗收。 | 依測試報告複查待辦或環境阻塞項目。 |
| Stage D　私人 GitHub 準備 | 官方 origin 保留。本機已設 personal，指向私有 gz-zhu/hi-events-burmese。開發分支為 feature/burmese-localization。 | 取得最終批准後才可推送此分支。 |
| Stage E　Codex Cloud 交接 | CLOUD_HANDOFF.md 保存接續提示詞、檢查點、安全邊界及驗收順序。 | 私人儲存庫可取用提交後再由 Codex Cloud 開始。 |

正式自訂映像與現有部署切換屬另一個批准階段。Dompdf 的緬甸字形問題及付款測試環境條件列入交接。
