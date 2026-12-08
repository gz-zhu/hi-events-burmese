# Hi.Events Burmese Localization Kit

將官方 Hi.Events v2.2.0 的 `6ec8a7915d9e4eb00c12475849ec2e481760226a` 加入 Burmese、Myanmar 字型、前後端語系接線、SSR、郵件、票券及測試。預設 English，可自行選擇 22 種語系。官方品牌及授權保留。

A portable kit for the exact Hi.Events v2.2.0 commit listed above. The patch includes code, catalogs, licensed binary fonts and tests. The standalone resource copies are generated from the same Git revision for manual installation. Vendor and node_modules are installed from the checkout's own lockfiles.

- [安裝與操作 / Install and operate](INSTALL.md)
- [手動移植 / Manual integration](MANUAL_INSTALL.md)
- [版本與環境 / Compatibility](COMPATIBILITY.md)
- [更新 / Update](UPDATE.md) · [回滾 / Rollback](ROLLBACK.md)
- [品牌客製化 / Customization](CUSTOMIZATION.md)
- [已知限制 / Known issues](KNOWN_ISSUES.md)

以已核對的私人 Git 來源分享此套件。保留 `LICENSES/` 和上游的可見 Hi.Events 署名。若分發修改後的版本或提供網路服務，請依原授權提供適用原始碼。

## 從 Git 來源匯出 / Export from a source checkout

Export from a reviewed commit in the private development branch. Installation consumes the generated directory or the extracted ZIP. The repository stores the exporter and reviewed patch source. The export adds the checksum list, binary resources and licence copies.

~~~bash
bash localization-kit/burmese/scripts/export-burmese-kit.sh --repo "$PWD" --revision HEAD --output "$PWD/../burmese-kit-exports"
~~~
