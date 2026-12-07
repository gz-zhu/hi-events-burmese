# Images and storage / 圖片與儲存

| 類型 | URL | 資料位置 |
|---|---|---|
| 本機公開 | APP_CDN_URL=http://localhost:8123/storage 或實際對外來源加 /storage | FILESYSTEM_PUBLIC_DISK=public，卷內 public/ |
| S3 或獨立 CDN | 實際公開資產端點 | 依所選 disk 配置，保留原 bucket |
| 本機私有 | 依應用權限處理 | FILESYSTEM_PRIVATE_DISK=local，Nginx 只映射 storage/app/public |

備份同一個應用卷的 storage/app。沒有掛載的舊容器須趁原容器存在時安全擷取檔案，再用具名卷及隔離還原驗證。PostgreSQL 同時備份。Docker restart 和 recreate 後重新請求實際圖檔，核對 HTTP 200、正確 MIME 及二進位內容。另測上傳、替換、移除公開圖片與私有文件。舊站換裝應用映像前先核對資料庫與影像的對應關係。

English. For a local disk, append /storage to the frontend origin and persist Laravel storage/app. For an independent CDN, use its serving endpoint. Verify status, MIME and file contents with a real upload. Restore the database and storage together in an isolated stack before rolling forward.
