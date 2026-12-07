# Backup, restore and migration / 備份、復原與遷移

將 Compose 專案、映像 ID、原環境密鑰、PG custom dump 與整個 appstorage 視為同一份快照。先取得原資料庫及卷，再決定部署目標。若舊版只有容器內上傳檔，趁原容器仍存在時先擷取。可用 PostgreSQL pg_dump -Fc 與對 appstorage 的唯讀 tar 存檔。敏感檔放在權限受控的加密區，保存 SHA-256。

復原時先建獨立資料庫與空白的 Storage 卷。以 pg_restore --exit-on-error 復原到隔離資料庫，從 Storage tar 還原檔案，再使用原 APP_KEY 啟動。核對 migrations、使用者、活動、訂單和圖片筆數、圖片 MIME 和位元及郵件、電子票。原資料庫及卷留在原 Compose project。既有版本改用便攜映像的步驟見 [安裝方式 C](../../localization-kit/burmese/INSTALL.md)。

English. Restore the matching database, uploaded files and configuration onto a separate project before changing a deployment. Retain the original instance keys, record the old Docker image, and compare counts and image bytes after the restore. Reuse the original volumes only for the planned image-only upgrade.
