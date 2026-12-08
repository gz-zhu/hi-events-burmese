# Hi.Events Burmese Edition 上游相容性

產品基礎為 Hi.Events v2.2.0（6ec8a791），包含通用緬甸語本地化及相容性修復。此分支沿用官方 UI、Logo、原有語系、業務功能及授權。Professional Edition 的品牌與產品功能獨立維護。

以遠端 e53fdd24 為依賴基線，保留其餘更新。Lingui Core 恢復至 4.14.1，與 React provider、CLI 與 Vite plugin 同一版本系列。

送出上游審查前應依 AGENTS.md、CONTRIBUTING.md、CLA.md、LICENCE 和 .github/workflows 的適用要求核對 Git diff、語言資源、前後端測試及 CI。上游 PR 和 CLA 待使用者決定。

Phase 3.1 的兩個原始 commit 及既定 SHA-256 Bundle 並未在本機或已 fetch 的分支中找到。此版本從可核對的 Phase 2 與遠端歷史接續。

緬甸語發票仍使用 DomPDF。瀏覽器 PDF 路徑與伺服器發票字形的限制另見 PDF_RENDERING.md；現有 renderer 未實作只停用緬甸語發票的開關。
