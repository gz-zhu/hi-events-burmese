# 回滾 / Rollback

```bash
bash kit/scripts/rollback-burmese.sh --target /path/to/Hi.Events --dry-run
bash kit/scripts/rollback-burmese.sh --target /path/to/Hi.Events
```

每次回到上一次由套件驗證的檔案樹並建立 Git 提交。原始起點可透過 `refs/hievents-burmese/pre-install` 核對。手動處理後續客製提交時使用獨立回滾分支，保留分支歷史。

For Docker, revert the Compose image reference to the recorded running image and recreate the app service only. Preserve database and storage volumes. If a later upstream version altered schema, use the validated restore plan and evaluate data created after the snapshot before swapping back; this kit introduces no migration itself.
