# Hi.Events Burmese Edition

> 此首頁刊登於預設分支 `feature/burmese-localization`。產品安裝、建置與測試資料請使用[產品交付版本](https://github.com/gz-zhu/hi-events-burmese/tree/8fc64dfed9373a76cce15680e3670d9ae90bc27d)。以下複製指令已指定產品交付分支。

**繁體中文** | [English](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/README.en.md) | [မြန်မာဘာသာ](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/README.my.md)

Hi.Events Burmese Edition 是獨立維護的私人自架票務版本，以 [Hi.Events v2.2.0](https://github.com/HiEventsDev/Hi.Events/tree/6ec8a7915d9e4eb00c12475849ec2e481760226a) 為基礎，沿用上游操作介面並加入緬甸語 Unicode 及 Noto Sans Myanmar 字型支援。可建立及發布活動、設定票種與商品、管理訂單與出席者、簽發電子票及使用 QR Code 驗票。另行維護的 [SYUATELIER EVENTS Professional Edition](https://github.com/gz-zhu/syuatelier-events-professional/tree/codex/professional-v21-delivery) 有自己的品牌、儲存庫與業務資料。

![Portable Preview 本機驗收時的緬甸語登入畫面](docs/my/images/login-my.png)

Portable Preview 已有安裝、免費訂單、本機測試信件及 QR 驗票的歷史驗收紀錄。兩庫各有 **22 種可選介面語言**並已完成靜態盤點。全語言的真實瀏覽器、帳戶及雙站登入隔離驗收仍屬 QA-L10N。繁體中文是文件首頁的語言。應用程式首次訪問的語言協商以瀏覽器偏好為準，候選修復仍待驗收。 [驗收紀錄](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/DOCUMENTATION_ACCEPTANCE.md)

## 安裝與本機啟動

單站本機評估建議使用支援虛擬化的 64 位元電腦、約 8 GB RAM 和約 30 GB SSD 可用空間。雙站或原始碼建置需要更多空間。先設定 Windows、WSL 2、Ubuntu、Docker Desktop 的 Linux Engine 及 Git。 [緬甸語零基礎安裝](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/01-install.md)

使用獲授權的 GitHub 帳戶，在 WSL 的 Ubuntu 終端執行。

~~~bash
git clone --branch codex/portable-burmese-kit https://github.com/gz-zhu/hi-events-burmese.git
cd hi-events-burmese
~~~

| 安裝方式 | 所需來源 |
| --- | --- |
| 原始碼建置 | 結合固定提交與依賴鎖檔建置，啟動時使用實際建出的映像標籤。 [建置方法](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/examples/local/SOURCE_BUILD.md) |
| Portable Preview 離線封存 | 向維護者取得封存檔與 SHA-256，核對後執行 `docker load -i /path/to/verified-archive.tar.gz`。以下使用匯入後的本機標籤。 |
| Localization Kit | 適用於符合指定上游基準的安裝。請執行 dry-run 並核對版本及驗證結果。 [移植套件](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/localization-kit/burmese/INSTALL.md) |

~~~bash
cd docs/examples/local
./make-local-env.sh burmese-demo 8123 18123 syuatelier/hi-events:burmese-v2.2.0-portable-preview
docker compose -p burmese-demo config --quiet
docker compose -p burmese-demo up -d --no-build --wait --wait-timeout 300
docker compose -p burmese-demo ps
~~~

示範限定本機回送介面。應用程式使用 [8123](http://localhost:8123)，Mailpit 測試收件匣使用 [18123](http://localhost:18123)。已有同名專案或連接埠時，請選擇各自的專案、連接埠及新環境。Docker 事故期間現有站點維持停止。安裝指令適用於已具備可用 Docker Engine 的環境。 [Windows 啟動器](https://github.com/gz-zhu/hi-events-burmese/blob/ae42f4e20fe45f1707f86ef2cd7a6287069a8cad/docs/examples/windows/Burmese-8123.ps1)

## 操作與維護

- [緬甸語操作手冊與文件索引](DOCUMENTATION_INDEX.md)
- [建立主辦方、活動與訂單，使用電子票及驗票](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/02-ticketing.md)
- [品牌設定、網站連結、Widget、API 與 Webhook](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/03-customize.md)
- [區域網路、網域與 HTTPS](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/04-network.md) · [付款與郵件](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/05-payments.md)
- [備份、復原、更新及日常維護](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/06-maintenance.md) · [復原指令](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/examples/local/RESTORE.md) · [疑難排解](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/docs/my/07-troubleshoot.md)

Dompdf 輸出的緬甸文 PDF 發票仍可能出現複合字形問題。正式付款、外部 SMTP、原生語言審校與 Cloud 驗收須各自確認。 [版本表](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/DOCUMENTATION_MATRIX.md) · [已知限制](https://github.com/gz-zhu/hi-events-burmese/blob/8fc64dfed9373a76cce15680e3670d9ae90bc27d/localization-kit/burmese/KNOWN_ISSUES.md)

## 授權與署名

原始專案為 [Hi.Events](https://github.com/HiEventsDev/Hi.Events)。請遵守 [AGPL-3.0 與署名條款](LICENCE)，並保留頁面及郵件的 **Powered by Hi.Events** 署名。指定座位、現場售票與企業單一登入須具備適用的 [Hi.Events Enterprise 授權](https://hi.events/licensing)。
