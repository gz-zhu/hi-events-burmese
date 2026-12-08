# 更新 / Update

保存目前的 source revision、Compose、資料及映像。驗證新版 ZIP 外層 SHA-256；展開後用新版腳本檢查同一 checkout，並建出新候選。

```bash
bash new-kit/scripts/update-burmese.sh --target /path/to/Hi.Events --dry-run
bash new-kit/scripts/update-burmese.sh --target /path/to/Hi.Events
bash new-kit/scripts/verify-burmese.sh --target /path/to/Hi.Events
```

The installer creates a new local Git commit and retains the prior installation tree. If the checkout has user commits after the previous installer commit, use a separate clone to apply the new kit, then review the source diff and merge it with your customization branch. An upstream release or schema change needs separate testing and backup.
