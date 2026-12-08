# 部署及回滾

本階段只執行原始碼開發與隔離測試。現有 hi-events-local 仍使用官方 v2.2.0 映像。正式部署需經第三階段批准。

後續將使用既有 Dockerfile.all-in-one 建置本地映像，並將獨立覆寫配置加在現有 Compose 配置之後。維持原 project 名稱、埠、資料庫、Redis、應用程式儲存卷與安全設定。部署前記錄可用官方映像和現有掛載。回滾時取消自訂映像覆寫並重新啟動應用程式服務。應用啟動會執行遷移，切換前須在隔離測試配置驗證遷移及回滾。

## Stage D 私人版本庫

| 項目 | 設定 |
|---|---|
| 官方 Remote | origin |
| 私人 Remote | personal |
| Owner／Repository | gz-zhu／hi-events-burmese |
| Visibility | Private（由擁有者建立並確認） |
| 本機分支 | feature/burmese-localization |

[私人 GitHub 儲存庫](https://github.com/gz-zhu/hi-events-burmese)

本機已設定 personal。需取得最終推送批准後，才可將現有分支提交推送至私人儲存庫並供 Codex Cloud 接續。GitHub Issue、PR 和版本發布須另外取得授權。

## 第三階段部署門檻

- 在獨立 Docker project 以固定來源提交建置並驗證 hi-events-burmese:2.2.0-local，建立獨立 compose.burmese.yml。
- 核對建置上下文排除 .env 檔、Git 資料及本機依賴目錄。測試用金鑰、正式金鑰、正式訂單及資料庫備份均留在各自授權的環境。
- 全面母語人工審校屬非阻塞品質改善。正式營運審查仍獨立追蹤緬甸語發票視覺、支付驗證及關鍵文案複核。

## Portable deployment handoff

[使用者手冊](USER_GUIDE.md) · [三種安裝方式](../../localization-kit/burmese/INSTALL.md) · [相容性](../../localization-kit/burmese/COMPATIBILITY.md) · [手動移植](../../localization-kit/burmese/MANUAL_INSTALL.md) · [圖片儲存](IMAGE_STORAGE.md) · [客製化](../../localization-kit/burmese/CUSTOMIZATION.md) · [更新](../../localization-kit/burmese/UPDATE.md) · [回滾](../../localization-kit/burmese/ROLLBACK.md)
