# 安裝與使用 / Install and use

先準備 Git、Python 3、Docker Engine 及 Docker Compose v2。用於既有站點時先保存 PostgreSQL、Storage、環境檔、映像 ID 和 Compose project。保管 `APP_KEY`、`JWT_SECRET` 和 `APP_SSR_SHARED_SECRET`，同一站點復原繼續用原值。

## A. 直接使用 Burmese Edition

有私人儲存庫權限的使用者可複製完整來源並取得發行報告的固定 SHA。Cloud 待驗版本使用經核對的專用分支。

```bash
git clone https://github.com/gz-zhu/hi-events-burmese.git
cd hi-events-burmese
git fetch origin codex/portable-burmese-kit
git switch --detach FETCH_HEAD
cd docker/all-in-one
cp .env.example .env
```

新站點使用 `openssl rand -base64 32` 產生 APP_KEY（加上 `base64:`），使用 `openssl rand -hex 32` 分別產生 JWT_SECRET 與 APP_SSR_SHARED_SECRET。將實際安全值填入 `.env`，設定唯一的 PostgreSQL 密碼。所有對外網址使用使用者實際可達的來源。使用本機公開磁碟時，`APP_CDN_URL` 設為該來源加 `/storage`。

```bash
docker compose -p hievents-burmese -f docker-compose.yml -f compose.burmese-local.yml up -d --build --wait
docker compose -p hievents-burmese -f docker-compose.yml -f compose.burmese-local.yml ps
```

開啟 http://localhost:8123。新訪客介面為英文。透過 Language 選擇「မြန်မာဘာသာ」，登入後也可在 Profile 設定帳號偏好。開始前建立活動、票種與公開頁，透過測試訂單核對電子票和驗票。若使用本機信箱，將 mailer 連到同一個隔離專案的 Mailpit；預設 log mailer 會寫本機日誌。

## B. 官方原版加 Burmese

```bash
git clone https://github.com/HiEventsDev/Hi.Events.git
git -C Hi.Events switch -c local/burmese 6ec8a7915d9e4eb00c12475849ec2e481760226a
bash /path/to/kit/scripts/install-burmese.sh --target "$PWD/Hi.Events" --dry-run
bash /path/to/kit/scripts/install-burmese.sh --target "$PWD/Hi.Events"
bash /path/to/kit/scripts/verify-burmese.sh --target "$PWD/Hi.Events"
```

Windows PowerShell 若已有 Git 及 Python，可用：

```powershell
& C:\path\to\kit\scripts\install-burmese.ps1 -TargetProjectPath C:\projects\Hi.Events -DryRun
& C:\path\to\kit\scripts\install-burmese.ps1 -TargetProjectPath C:\projects\Hi.Events
& C:\path\to\kit\scripts\install-burmese.ps1 -TargetProjectPath C:\projects\Hi.Events -Action verify
```

安裝器核對套件檔案、上游提交與乾淨工作樹，並以 Git 提交保存修改。在同一份 checkout 依 A 建置與啟動。Windows 使用 Docker Desktop 的 Linux containers 或 WSL 2。

## C. 為既有官方 Docker 安裝加入 Burmese

將官方 tag 與 Git 版本對應到 v2.2.0，備份舊資料，並用 A 或 B 建出新映像。如舊服務沒有將 `/app/backend/storage/app` 掛到持久磁碟，先在目前容器完好時將目錄複製到受保護位置，並驗證隔離復原的新字節內容。已存在的具名 volume 繼續以原名稱掛載。

在現有 Compose 專案旁建立一份覆蓋檔，將 `all-in-one` 的 `image` 設為新映像，`pull_policy` 設為 `never`。套用時使用原 project name、環境檔及原始 Compose；只有應用容器需要重建。以下檔名與 project 以自己的部署為準。

```bash
docker compose --env-file .env -p current-project -f docker-compose.yml -f compose.image.yml config --quiet
docker compose --env-file .env -p current-project -f docker-compose.yml -f compose.image.yml up -d --no-build --no-deps --wait all-in-one
```

先在隔離資料庫跑 `php artisan migrate:status`，使用公開圖片實際確認 HTTP 200、正確 MIME 和二進位內容。確認活動、訂單、電子票和原帳號。若原 Docker 版本比 v2.2.0 更新，依 Compatibility 評估版本差異。

## English summary

A uses a fresh checkout of the private Burmese repository. B uses the verified patch against the exact upstream commit, with Bash or PowerShell. C rebuilds an app image and replaces only the app service in the existing Compose project after a verified backup. Preserve all original volume names and instance secrets. On another machine, install the same toolchain, import or rebuild the named image and restore the encrypted database, storage and configuration into an isolated project before pointing the site's URL at it. See [manual installation](MANUAL_INSTALL.md), [compatibility](COMPATIBILITY.md) and [rollback](ROLLBACK.md).

### Minimal image override for method C

Place this file beside the existing configuration and use the exact tag from the release inventory. The example value is the validated preview tag.

~~~yaml
services:
  all-in-one:
    image: syuatelier/hi-events:burmese-v2.2.0-portable-preview
    pull_policy: never
~~~

Use the original project, database and volumes. Confirm the Docker image ID before the switch. PNG bytes can already be correct in an upstream container returning text/plain. The portable image adds the public Storage MIME mapping, while the CDN value still needs the correct /storage URL for a local disk.
