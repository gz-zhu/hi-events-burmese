# Hi.Events documentation acceptance · DOC V1.2

Date: 2026-12-08 (Asia/Tokyo). Tested Windows + Ubuntu 24.04 WSL 2, Docker Engine 29.10.1, Docker Compose 5.8.1 and Chromium.

| Check | Result |
|---|---|
| Existing site and launcher | Loopback application 8123 and Mailpit 18123 healthy at the same time as the other site. The Windows launcher validated Docker context, exact project, image ID, health and HTTP. The idempotency test did not recreate the existing app. |
| Fresh Compose guide | New project, generated secrets, app, PostgreSQL, Redis, Mailpit and health checks exercised in isolation. The generator refused to overwrite the existing environment file. |
| Ticketing / images / locale | 3 automated cases passed on the fresh isolated site. The Chapter 2 screenshots use synthetic data or unauthenticated public pages. |
| Widget integration | Two cases passed, with actual script/iframe boot and modal checkout on a test host page. |
| Login and data isolation | Separate non-production browser profiles authenticate against separate databases. The other instance rejects the foreign session with HTTP 401. A localhost cookie named token is shared across ports within one profile, so use distinct profiles for simultaneous sign-in. |
| Restore | Synthetic database dump restored into an empty DB; users, events and orders matched. Storage archive was unpacked and matched byte hashes. Existing encrypted recovery materials were independently checksummed and retained on the host. |
| Static docs | Seven named chapters per guide, local links, PNG signatures, executable block parity for all Professional translations, glossary and Bash syntax. |
| Scope | Public DNS/Tunnel/VPS, live Stripe/refunds, external SMTP, physical camera and cross-machine restore were not performed. Burmese Cloud and PDF shaping remain open. Full native-language review is optional. |

The application source remains pinned to the [documentation matrix](DOCUMENTATION_MATRIX.md). The milestone updates documentation and support examples. [Index](DOCUMENTATION_INDEX.md) · [Architecture](DOCUMENTATION_ARCHITECTURE.md)
