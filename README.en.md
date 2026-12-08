# Hi.Events Burmese Edition

**English** · [繁體中文](README.md) · [မြန်မာဘာသာ](README.my.md) · [Beginner's guide](DOCUMENTATION_INDEX.md)

A self-hosted edition of [Hi.Events v2.2.0](https://github.com/HiEventsDev/Hi.Events/tree/6ec8a7915d9e4eb00c12475849ec2e481760226a) with the upstream interface and Myanmar Unicode localization. It supports 22 interface locale catalogs, including Myanmar, Japanese, Simplified Chinese and Traditional Chinese. Event organizers can create events, sell tickets, manage orders and attendees, issue electronic tickets, and check them in using QR codes. This edition has its own source repository and should run in a separate Compose project with its own data and credentials. The [Professional Edition](https://github.com/gz-zhu/syuatelier-events-professional/tree/codex/professional-v21-delivery) is maintained separately.

![Burmese Edition sign-in from the Portable Preview](docs/my/images/login-my.png)

## Quick start on Windows and WSL 2

For a local evaluation, use a 64-bit computer with virtualization, about 8 GB of RAM, and around 30 GB of free SSD space for a single installation. Two local installations or a source build need more memory and disk space. Open Ubuntu under WSL 2 and check that Git, Docker Desktop's Linux engine, and Docker Compose are available. [Full installation guide in Myanmar](docs/my/01-install.md)

Run these commands in the Ubuntu terminal using a GitHub account with access to this private repository.

~~~bash
git clone --branch codex/portable-burmese-kit https://github.com/gz-zhu/hi-events-burmese.git
cd hi-events-burmese
~~~

Choose an image source before creating the Compose project.

| Method | Requirements |
| --- | --- |
| Build from source | Follow the [pinned source and lockfile recipe](docs/examples/local/SOURCE_BUILD.md). Use the image tag produced by that recipe in the next step. |
| Load the Portable Preview archive | Obtain the archive and its SHA-256 from the repository owner, compare the downloaded checksum, and use `docker load -i /path/to/your-verified-archive.tar.gz`. The archive's local tag is `syuatelier/hi-events:burmese-v2.2.0-portable-preview`. |
| Localize an existing upstream installation | Use the [Burmese Localization Kit](localization-kit/burmese/INSTALL.md) for its supported upstream source baseline and follow its dry-run and verification steps. |

The local archive tag identifies an image that has been built or loaded. The private Git repository provides the source. Access to an archive is arranged separately.

~~~bash
cd docs/examples/local
./make-local-env.sh burmese-demo 8123 18123 syuatelier/hi-events:burmese-v2.2.0-portable-preview
docker compose -p burmese-demo config --quiet
docker compose -p burmese-demo up -d --no-build --wait --wait-timeout 300
docker compose -p burmese-demo ps
~~~

Open the application at [localhost:8123](http://localhost:8123) and the local test inbox at [localhost:18123](http://localhost:18123). The example binds to loopback. Choose different ports for a second installation and generate a fresh environment for it. Use the [Windows launcher](docs/examples/windows/Burmese-8123.ps1) after completing the documented setup.

## Learn ticketing and deployment

- [Create an organizer, publish an event and test a free order](docs/my/02-ticketing.md). The chapter continues through electronic tickets and QR check-in.
- [Customize your event branding and connect a website](docs/my/03-customize.md) using an event link, widget, API or webhook.
- [Set up LAN access, your domain and HTTPS](docs/my/04-network.md) and review [payment and email options](docs/my/05-payments.md).
- [Start, stop, back up and restore your site](docs/my/06-maintenance.md). See also the [restore procedure](docs/examples/local/RESTORE.md) and [troubleshooting](docs/my/07-troubleshoot.md).

## Validation and known limits

Portable Preview has local test evidence for installation, ticketing, a free order, local email and QR check-in. Use test data on your own machine before deployment. The full language lifecycle and same-browser login isolation between editions are awaiting QA-L10N regression testing. The sign-in image above illustrates the archived version.

Dompdf can misrender combined Myanmar letters in PDF invoices. Native-language review, Codex Cloud acceptance, production payments and external SMTP remain separate acceptance items. [Acceptance record](DOCUMENTATION_ACCEPTANCE.md) · [Test evidence](docs/burmese-localization/TEST_REPORT.md) · [Known issues](localization-kit/burmese/KNOWN_ISSUES.md) · [Version matrix](DOCUMENTATION_MATRIX.md) · [Documentation changelog](DOCUMENTATION_CHANGELOG.md)

## Source and licensing

Based on [Hi.Events](https://github.com/HiEventsDev/Hi.Events). Preserve the **Powered by Hi.Events** attribution in web pages and mail and meet the applicable source obligations under [AGPL-3.0 and the attribution terms](LICENCE). Reserved seating, box office and enterprise SSO require the applicable [Hi.Events Enterprise licence](https://hi.events/licensing).
