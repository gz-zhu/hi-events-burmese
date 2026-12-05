# 緬甸語 PDF 證據與決策

同一份合成 HTML 包含緬甸文活動名稱、人名、票種、JPY 1,250、日本時區時間、假訂單編號和測試 QR。兩條流程都嵌入 Noto Sans Myanmar Regular 與 Bold，並輸出一頁 A4 PDF。

| 路徑 | 結果 |
|---|---|
| Chromium 列印 | 標題、人名及票種的緬甸字形在渲染圖中可辨識。PyMuPDF 擷取時有少數組合字元重複，視覺通過限於合成樣張，文字擷取仍待進一步驗收。 |
| Dompdf 3.1.6 | 已嵌入 Regular／Bold，兩者都能擷取所測的緬甸文字，但複合字形的組合位置與 Chromium 不同。例如標題的 မြ，以及人名、票種的疊字附標位置有偏移。緬甸語發票視覺驗收未通過。 |
| QR 影像 | 兩頁渲染圖均可用 jsQR 解出固定測試識別碼 HIE-BURMESE-QA-0001。電子票掃描驗收仍需使用應用程式核發的真實測試票券。 |

證據保存在 [Chromium PDF](checkpoint/pdf-evidence/browser-sample.pdf)、[Dompdf PDF](checkpoint/pdf-evidence/dompdf-sample.pdf) 和相應的逐頁 PNG。可重現輸入為 [樣張 HTML](checkpoint/pdf-evidence/dompdf-sample.html)。將前端 fonts 資料夾中的兩個 Noto 字型複製到樣張旁的 fonts 目錄。以 Chromium 列印同一 HTML，並以 Dompdf 3.1.6 的 loadHtmlFile 與 render 輸出 PDF，設定樣張所在目錄為 chroot。以 PyMuPDF 或 Poppler 將兩份成品轉成 PNG 後比對標題、姓名和票種。

## 待批准方案

| 選項 | 影響 |
|---|---|
| 為緬甸語發票增加能在 PDF 中正確塑形的 Chromium 渲染路徑 | 可共用現有 HTML 並保留其他語言的 Dompdf 路徑。需驗證隔離執行、字型、分頁、附件、資源用量及 Docker 套件。 |
| 驗證支援 Myanmar OpenType 塑形的伺服器端 PDF 函式庫 | 可評估較小的執行環境，仍須以同樣張實測字形、文字擷取及 Laravel 整合。 |
| 暫以可列印的 HTML 提供緬甸語發票 | 可沿用瀏覽器塑形，較快提供可視版本，但會影響既有自動 PDF 附件流程，需要單獨決策。 |

目前仍使用既有 Dompdf。緬甸語發票是部署前阻塞項目。
