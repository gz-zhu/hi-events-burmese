# Compatibility / 相容性

支援基準為 Hi.Events v2.2.0 提交 `6ec8a7915d9e4eb00c12475849ec2e481760226a`。安裝器以完整 SHA 及 Git 衝突檢查決定。其他版本先在獨立分支檢查 locale enum、SSR loader、Lingui v4 載入方式及檔案移動，逐段移植並重跑回歸。不要將此 patch 強行套入 Lingui v6。

Runtime derives its language-cookie suffix from the configured non-default frontend port. Origin without an explicit non-default port uses `locale`. User account preferences remain stored in Laravel. A prior browser-only unscoped cookie on a non-default port needs the user to choose their language again. Explicit Widget language keeps precedence and is passed to checkout. No database schema changes are introduced by the localization patch.

The build uses official v2.2.0 as the runtime toolchain. See the release manifest and validation reports for observed PHP, Node, Composer, Yarn, PostgreSQL, Redis and Docker versions, the precise source revision and the Cloud status. Tests on this release ran on isolated environments on the same workstation.

The archived package was exercised with WSL Bash and native Windows PowerShell using the Python launcher. Use Python 3.9 or later for the exporter. The Compose overlays require a Compose v2 release that supports !override for port lists. Use a dedicated project and adapt the example port if another application is already listening there. The HTTPS variant of the neutral example was tested through a local reverse proxy with a local test certificate.
