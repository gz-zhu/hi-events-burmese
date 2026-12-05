# Codex Cloud 接續開發

## Stage D　儲存庫與來源

- Owner：gz-zhu
- Repository：hi-events-burmese
- Visibility：Private，由使用者確認
- Branch：feature/burmese-localization
- Hi.Events 上游基線：6ec8a791，v2.2.0
- 文件與建置上下文保護：e1a62fe8
- 翻譯、稽核及 PDF 證據的中間檢查點：28f33bdf
- 功能與完整目錄：effb6f1f

[私人 Git Remote](https://github.com/gz-zhu/hi-events-burmese.git)

WSL 本機官方 origin 維持原狀，personal 已指向私人儲存庫。私人 Repository 已由使用者建立。雲端可見這些本機提交的前提，是使用者最終批准推送並完成分支同步。

## Stage E　接續開發提示詞

> 從私人儲存庫 gz-zhu/hi-events-burmese 的 feature/burmese-localization 最新已推送提交接續。上游為 Hi.Events v2.2.0（6ec8a791）。閱讀 AGENTS.md 及 docs/burmese-localization 的 PROJECT_PLAN、PROGRESS、TRANSLATION_REPORT、REVIEW_REQUIRED、TEST_REPORT、PDF_RENDERING、DEPLOYMENT 和此檔。已有 6,979 個翻譯資源鍵。以已提交的 checkpoint/batches 和 catalog.py 恢復與複核，維持原鍵、ICU、標籤、變數、日語與其他既有語系。勿重新翻譯已通過品質檢查的鍵。
>
> 先重現 TEST_REPORT 的未通過項目，以隔離 PostgreSQL、Redis、郵件捕捉與測試模式執行。重點是緬甸語帳號與 Widget 語系、前台購票、JPY 金額、Asia/Tokyo 時點、訂單／候補及通知語系、PDF、QR 驗票和窄版。從既有測試結果續作，對缺少測試金鑰、硬體或授權的項目記錄 BLOCKED。將支付、退款、法律、安全及其他低置信度譯文提供母語審校。
>
> 用 PDF_RENDERING.md 的同字型比較重現 Dompdf 3.1.6 的緬甸複合字形問題。先提出侷限於緬甸語發票的方案及相容性證據，等待批准才更換渲染路徑。先在隔離環境建置，等使用者批准第三階段才準備正式覆寫設定。
>
> 保護 .env、密鑰、正式資料及 Docker Volume。保留 AGPL 和 Powered by Hi.Events，維持 Enterprise 授權原樣。請勿修改 Pretix、正式 Stripe、現有運行映像或資料庫。使用清楚的本地提交與測試紀錄，AI 提交訊息以 🤖 結尾。未另獲批准時，遠端推送、Issue、PR 和發布均維持待辦。

## 本機與雲端的資產位置

Git 已保存模組批次、英文來源索引、人工譯文項目、結構稽核、無敏感資料的測試摘要與合成 PDF 證據。新的環境從儲存庫重建依賴，使用獨立設定。既有本機未追蹤的 compose.local.yml 不屬於移交資料。
