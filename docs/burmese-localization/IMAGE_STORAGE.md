# Images and storage / 圖片與儲存

| 類型 | URL | 資料位置 |
|---|---|---|
| 本機公開 | APP_CDN_URL=http://localhost:8123/storage 或實際對外來源加 /storage | FILESYSTEM_PUBLIC_DISK=public，卷內 public/ |
| S3 或獨立 CDN | 實際公開資產端點 | 依所選 disk 配置，保留原 bucket |
| 本機私有 | 依應用權限處理 | FILESYSTEM_PRIVATE_DISK=local，Nginx 只映射 storage/app/public |

備份同一個應用卷的 storage/app。沒有掛載的舊容器須趁原容器存在時安全擷取檔案，再用具名卷及隔離還原驗證。PostgreSQL 同時備份。Docker restart 和 recreate 後重新請求實際圖檔，核對 HTTP 200、正確 MIME 及二進位內容。另測上傳、替換、移除公開圖片與私有文件。舊站換裝應用映像前先核對資料庫與影像的對應關係。

English. For a local disk, append /storage to the frontend origin and persist Laravel storage/app. For an independent CDN, use its serving endpoint. Verify status, MIME and file contents with a real upload. Restore the database and storage together in an isolated stack before rolling forward.

## 區分 CDN 與 MIME

Professional 的 Bug A 是公開 CDN URL 缺少 /storage，回應為 404。官方 Burmese 基線的 Bug B 是 PNG 位元正確、回應 200，但 Content-Type 為 text/plain。便攜 Dockerfile 使用公開 /storage/ alias 並引入 mime.types。公開範例配置展示正確 URL、磁碟及持久化卷。檢查圖片來源時同時核對這兩個層級。

在使用本機 `FILESYSTEM_PUBLIC_DISK=public` 與同來源 `/storage` 的隔離站點設定 `E2E_PUBLIC_STORAGE_DRIVER=public`，再執行 `e2e/tests/storage/local-public-images.spec.ts`。S3 或 MinIO 環境會略過這項本機驗證。先上傳主辦方封面及 Logo，再建立及替換活動封面，驗證公開頁與結帳。刪除後以公開 API 確認圖片關聯消失。重啟和重建前後比較圖片位元，另從公開 URL 確認私有測試檔案仍無法取得。
