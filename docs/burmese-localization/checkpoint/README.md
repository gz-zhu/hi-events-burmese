# 緬甸語可恢復檢查點

此目錄保存同一開發分支的公開原文索引、逐筆緬甸語譯稿、人工審校提示，以及完全使用合成資料的 PDF 證據。

- batches 下的原文清單包含 ID、英文與來源位置。副檔名為 .my.jsonl 的檔案每列為 [ID, 緬語譯文]。
- manual.tsv 保存主代理優先處理的術語與重點流程長句。backend_keys.json 與 groups.json 為後端英文鍵基線。
- audit.json 與 counts.json 為最近一次合併快照。按鍵集合判斷完整度。即使譯稿有對應 ID，也須通過占位符、標籤及格式驗證才會進入正式資源。
- 在 Python 虛擬環境安裝 polib，從專案根目錄執行 python scripts/burmese-localization/catalog.py --write，再執行 yarn messages:compile。工具無需網路翻譯服務。
- pdf-evidence 中的初版 Dompdf 比對樣張使用 Regular 字重，標題方框可能同時受到未註冊 Bold 影響。初版樣張已由同時嵌入 Regular 與 Bold 的最終比較取代。結果與重現步驟見上一層 PDF_RENDERING.md。
