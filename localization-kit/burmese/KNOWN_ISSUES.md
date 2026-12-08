# 已知限制 / Known issues

- Cloud verification remains pending until the existing workspace can execute the staged branch. Private GitHub archival is separate from formal Burmese publication.
- 緬甸語 PDF 發票的 Dompdf 字形塑形仍待驗收。HTML 電子票與郵件有獨立測試。請在實際寄送的重要文案前逐項確認。
- Existing browser-only locale cookies on custom ports need a one-time selection after the scope change. Account locale and explicit widget settings remain usable.
- Local image URLs use the app origin plus `/storage`. S3 or independent CDN deployments configure the actual serving endpoint. Restoring a database alone does not backfill files from an earlier host.
- Application image deletion removes the listing and association. The existing storage implementation can retain the binary behind a previously issued URL.
