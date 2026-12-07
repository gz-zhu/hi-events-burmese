# 07 · ပြဿနာရှာဖွေခြင်း၊ လုံခြုံရေးနှင့် Developer အခြေခံ

> Hi.Events Burmese Edition · upstream v2.2.0 · DOC V1.0 · Windows/WSL 2 · `fc199d92` · 2026-12-08 · [မူကွဲ၊ စမ်းသပ်စနစ်နှင့် ဆက်စပ်လမ်းညွှန်များ](../../DOCUMENTATION_MATRIX.md)

| လက္ခဏာ | စစ်ဆေးရန်နှင့် ဖြေရှင်းရန် |
|---|---|
| `docker.sock: no such file` | Windows Docker Desktop အဆင်သင့်ဖြစ်မဖြစ် `docker version` ၏ Server ကို အရင်စစ်ပါ။ Windows အဆင်ပြေ၍ WSL မရလျှင် WSL Integration၊ `docker context show` နှင့် `command -v docker` ကို စစ်ပါ။ Socket အတုမဖန်တီးပါနှင့်။ |
| Command တွင် `^[[200~` သို့ `~` ပါလာ | လိုင်းကို အရင်ရှင်းပြီး command code block ထဲမှ စာသားသက်သက်ကို paste လုပ်ပါ။ |
| Port already in use | `docker ps --format '{{.Names}} {{.Ports}}'` မြင်ပြီး မည်သည့် project ဖြစ်ကြောင်း စစ်ပါ။ စမ်းသပ် site ကို လွတ်နေသော host port သို့သာ ပြောင်းပါ။ |
| Login တစ်ခုကြောင့် အခြားတစ်ခု ထွက် | `localhost` ၏ browser auth cookie `token` က port အလိုက် မခွဲပါ။ သီးခြား browser profile သို့မဟုတ် browser နှစ်မျိုး သုံးပါ။ မြန်မာဘာသာရွေးမှု cookie နှင့် DB keys သီးခြားဖြစ်သည်။ |
| ပုံ broken၊ 404 သို့ MIME မှား | Public origin + `/storage`၊ volume အမည်၊ public disk နှင့် HTTP status / Content-Type ကို အတူစစ်ပါ။ |
| Desktop က နှေး၊ disk ပြည့် | Windows C: နှင့် Docker disk ရှိ နေရာ၊ WSL RAM ကို စစ်ပါ။ သမိုင်းဝင် volume၊ backup၊ image ကို အလိုအလျောက် မဖျက်ပါနှင့်။ |
| မြန်မာစာပေါင်းစပ်မှုမှား | မြန်မာ Unicode နှင့် Noto Sans Myanmar သုံးပါ။ Zawgyi font အစားထိုးခြင်း မလုပ်ပါနှင့်။ Dompdf issue ကို [PDF မှတ်တမ်း](../burmese-localization/PDF_RENDERING.md) တွင် ကြည့်ပါ။ |
| အီးမေးလ် မရ | `mailpit` ကို app က SMTP 1025 ဖြင့် ဆက်သွယ်ခြင်း၊ queue နှင့် browser Mailpit port ကို စစ်ပါ။ စမ်းသပ် mail နှင့် external SMTP ကို ခွဲစစ်ပါ။ |

Developer များသည် authorized branch၊ pinned commit နှင့် သီးခြား Compose project သုံးပါ။ Clean build မစမီ `git status -sb`၊ lockfile hashes၊ image label နှင့် environment template ကို စစ်ပါ။ Runtime အပြောင်းအလဲရှိလျှင် Lingui compile၊ TypeScript၊ SSR client/server၊ Composer platform၊ domain tests၊ API smoke နှင့် Playwright ကို သက်ဆိုင်သလို စစ်ပါ။ Docs က build ကို လုပ်ရန်မလိုဘဲ command အပြောင်းအလဲကို test environment မှ အတည်ပြုနိုင်သည်။ source → branch → review → candidate → acceptance → release အစဉ်ကို လိုက်ပါ။

Secrets ကို logs၊ commit သို့ screenshot မထည့်ပါနှင့်။ ထုတ်ဝေမည့် installation တွင် HTTPS၊ ခွင့်ပြုချက်နည်းသည့် user၊ access logs ကန့်သတ်မှု၊ နှစ်ဆင့်အတည်ပြုမှုနှင့် အချိန်မှန် backup ကို ပြင်ပါ။ Hi.Events attribution၊ သက်ဆိုင်ရာ source ရယူခွင့်၊ မူပိုင်ခွင့်၊ font licenses နှင့် Enterprise အင်္ဂါရပ်များ၏ သီးခြား လိုင်စင်ကို ထိန်းသိမ်းပါ။ [Upstream လိုင်စင်](../../LICENCE) · [Hi.Events licensing](https://hi.events/licensing) · [ဝေါဟာရစာရင်း](../../TRANSLATION_GLOSSARY.md)
