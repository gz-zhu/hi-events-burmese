# 06 · ဖွင့်ခြင်း၊ ရပ်ခြင်း၊ Update နှင့် Restore

> Hi.Events Burmese Edition · upstream v2.2.0 · DOC V1.2 · Windows/WSL 2 · `fc199d92` · 2026-12-08 · [မူကွဲ၊ စမ်းသပ်စနစ်နှင့် ဆက်စပ်လမ်းညွှန်များ](../../DOCUMENTATION_MATRIX.md)

နေ့စဉ်အသုံးပြုရန် **မူလ Compose directory နှင့် project name ကို ခိုင်မာစွာ မှတ်ထားပါ**။ Docker Desktop Server အသင့်ဖြစ်မှ `docker compose -p burmese-demo start` ကို သုံးပါ။ `docker compose -p burmese-demo ps` နှင့် login HTTP ကို စစ်ပါ။ `docker compose -p burmese-demo stop` သည် container နှင့် volume များကို သိမ်းထားသည်။ Windows ရှိ မူလ Burmese site တွင် 8123 launcher အသုံးပြုနိုင်သည်။ `-Action Status`၊ `-Action Start`၊ `-Action Stop` တို့ကို သီးခြားရွေးပါ။

| အရာ | သိမ်းဆည်းရန် |
|---|---|
| Database | PostgreSQL custom-format dump၊ version၊ schema/migration အခြေအနေ |
| Storage | `appstorage` archive၊ public/private ဖိုင်လွှာနှင့် byte hashes |
| Secrets | မူလ `.env`၊ APP_KEY၊ JWT/SSR secrets နှင့် ဆက်စပ် key များကို encryption ဖြင့် သီးသန့် |
| Software | Image tag + ID၊ Git SHA/tag၊ Compose config နှင့် checksums |
| Validation | Backup ပြီးချိန်၊ restore စမ်းသပ်မှု၊ မူလစာရင်းနှင့် ပုံများ၏ အရေအတွက် |

မူလ environment file ပါသည့်နေရာမှ Ubuntu terminal တွင် သီးသန့် protected backup directory သုံးပါ။ ဥပမာတွင် database archive ကို ယာယီ restricted folder တွင် သိမ်းသည်။ ကုဒ်နံပါတ်များ၊ customer များပါနိုင်သောကြောင့် off-machine copy မယူမီ ထောက်ခံထားသော encryption သုံးပြီး key ကို သီးခြားသိမ်းပါ။

~~~bash
umask 077
mkdir -p "$HOME/ticket-backup"
docker compose -p burmese-demo exec -T postgres sh -ec 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > "$HOME/ticket-backup/database.dump"
sha256sum "$HOME/ticket-backup/database.dump" > "$HOME/ticket-backup/database.dump.sha256"
~~~

App storage ကို မူလ volume အမည်ဖြင့် backup ယူပါ။ Production consistency အတွက် planned maintenance window သို့မဟုတ် application-consistent snapshot သုံးပါ။ Restore ကို အရင်ဆုံး သီးသန့် project၊ empty PostgreSQL database နှင့် empty storage volume တွင် စမ်းပါ။ `pg_restore --no-owner --exit-on-error` သုံးပါ။ မူလ key၊ Compose environment နှင့် cloned archive တူညီရမည်။ ပုံအတွက် hash/MIME ကို စစ်ပါ။ App ကို ဖွင့်ပြီး users/events/orders စာရင်းမှ အရေအတွက်များ၊ login၊ language၊ ticket နှင့် secure file ကို စစ်ပါ။ Sync မှားယွင်းလျှင် မူလ running site ကို ဆက်ထားပါ။

Update အတွက် release notes နှင့် migration compatibility စစ်ပါ၊ backup checksum တိုက်ပါ၊ clone/test project ပေါ်တွင် target image ပထမစမ်းပါ။ Production change အတည်ပြုပြီးမှ မူလ project ၏ app ကို image override ဖြင့် ပြောင်းပါ။ DB migration ပြန်မရနိုင်လျှင် စမ်းပြီးသား complete restore ကို သုံးရသည်။ Volume ကို ဖျက်သော `down -v` မသုံးပါနှင့်။ [PostgreSQL pg_dump](https://www.postgresql.org/docs/17/app-pgdump.html) · [Burmese backup and restore](../burmese-localization/BACKUP_RESTORE.md) · [Kit update](../../localization-kit/burmese/UPDATE.md)

[Restore အဆင့်များနှင့် command](../examples/local/RESTORE.md)
