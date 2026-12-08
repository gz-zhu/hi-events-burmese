# 03 · ကိုယ်ပိုင်အမှတ်တံဆိပ်နှင့် ဝက်ဘ်ဆိုက် ချိတ်ဆက်ခြင်း

> Hi.Events Burmese Edition · upstream v2.2.0 · DOC V1.2 · Windows/WSL 2 · `fc199d92` · 2026-12-08 · [မူကွဲ၊ စမ်းသပ်စနစ်နှင့် ဆက်စပ်လမ်းညွှန်များ](../../DOCUMENTATION_MATRIX.md)

**Level 1** — Organizer profile၊ Homepage Designer နှင့် Ticket Designer မှ logo၊ banner၊ အရောင်နှင့် social links ကို ပြောင်းနိုင်သည်။ မထုတ်ပြန်ရသေးသော ပွဲတွင် ပြင်ပြီး desktop၊ mobile နှင့် အီးမေးလ် preview ကို စစ်ပါ။

**Level 2** — ကိုယ့် private test branch မှ site title၊ logo URL၊ ဒုတိယအရောင်၊ favicon နှင့် email logo ကို Compose override တွင် သတ်မှတ်နိုင်သည်။ `VITE_APP_NAME`၊ `VITE_APP_LOGO_LIGHT`၊ `VITE_APP_LOGO_DARK`၊ `VITE_APP_PRIMARY_COLOR`၊ `VITE_APP_FAVICON` နှင့် `APP_EMAIL_LOGO_URL` တန်ဖိုးများ၏ scope ကို စစ်ပါ။ လက်ခံသူဖတ်နိုင်သော အီးမေးလ် logo URL သုံးပါ။ မူလ setting backup ထားပြီး app တစ်ခုတည်းကို သတ်မှတ်ထားသည့် project တွင် ပြန်ဖန်တီးပါ။ Public asset URL သည် private Storage ကို မညွှန်ရပါ။

**Level 3** — Source editor ဖြင့် style နှင့် layout ပြောင်းမည်ဆိုလျှင် သီးခြား branch သုံးပါ။ Myanmar fallback font၊ text contrast၊ keyboard focus၊ widget နှင့် checkout ကို စမ်းပါ။ Favicon တွင် browser tab PNG/ICO၊ Apple Touch Icon နှင့် Web Manifest ထဲမှ 192/512 px ပုံများ၏ path၊ MIME နှင့် cache version ကို တွဲပြောင်းပါ။ TypeScript၊ Lingui၊ SSR Client/Server နှင့် screenshot ကို စစ်ပြီးမှ image tag အသစ်ထုတ်ပါ။ [အပြည့်အစုံနှင့် neutral assets](../../localization-kit/burmese/CUSTOMIZATION.md)

### ဝက်ဘ်ဆိုက်နှင့် ချိတ်ဆက်ခြင်း

- **Link** — Publish ပြီး Public Event URL ကို ကိုယ့်ဝက်ဘ်ဆိုက်ရှိ “Get tickets” ခလုတ်တွင် ထည့်ပါ။ Incognito မှ ဖွင့်၍ ပွဲ၊ ငွေကြေးနှင့် လက်မှတ် ပုံစံစစ်ပါ။ ဧည့်သည်က သူ့စက်မှ ဖွင့်ရန် public/စမ်းသပ် domain လိုသည်။
- **Widget** — ပွဲ၏ Widget editor မှ create/preview လုပ်ပြီး ပေးထားသည့် embed snippet ကို ကိုယ့် HTML/Website Builder ၏ custom HTML block ထဲ မူရင်းအတိုင်း ထည့်ပါ။ HTTPS စမ်းသပ်စာမျက်နှာ၊ mobile နှင့် embedded checkout စစ်ပါ။ Widget script၊ iframe၊ CSP သို့မဟုတ် cookies ပြဿနာရှိလျှင် Console/Network ကို သုံးပြီး တောင်းဆိုသော origin ကို စစ်ပါ။ ပထမဆုံး link နည်းဖြင့် အစားထိုးနိုင်သည်။
- **API** — Local browser မှ key မလိုသော instance အချက်အလက်ကို စမ်းပါ။ Account ချိတ်ဆက်ရန် **My Profile → API keys** မှ Read-only Key နှင့် သက်တမ်းတိုရွေးပါ။ **API Reference** မှ ဒီဗားရှင်း၏ route၊ payload နှင့် permission စစ်ပါ။ Key ကို ကိုယ့် server ထဲသိမ်းပြီး server-to-server request သာ လုပ်ပါ။

~~~bash
curl -fsS -H 'Accept: application/json' http://localhost:8123/api/public/instance
curl -fsS -H 'Accept: application/json' -H "Authorization: Bearer $HIEVENTS_API_KEY" http://localhost:8123/api/events
~~~

ပထမ command သည် public ဖြစ်သည်။ ဒုတိယ command ကို သီးခြား စမ်းသပ်ခွင့်ပြုချက်ရှိသော key ကို environment ထဲ ထည့်ထားမှ သုံးပါ။ 401/403 တွင် key နှင့် permission ကို စစ်ပါ။ 429 တွင် `Retry-After` ကို လိုက်နာပါ။ အသုံးမပြုတော့သည့် key ကို revoke လုပ်ပါ။ [Hi.Events API](https://hi.events/docs/getting-started/api)

- **Webhook/ERP** — Organizer သို့မဟုတ် event settings မှ သက်ဆိုင်ရာ event type များကို ချိတ်ပါ။ HTTPS receiver က raw body ၏ signature ကို လက်ခံရရှိသော secret ဖြင့် တိုက်စစ်ရမည်။ Duplicate များအတွက် idempotency သတ်မှတ်ပါ။ လက်ခံစာမျက်နှာတွင် PII ကို log မလုပ်ပါနှင့်။ Webhook spec ကို ကိုယ့် version ၏ API Reference မှ ကူးယူပါ။ ပထမဆုံး synthetic order တစ်ခုဖြင့် စမ်းပါ။

[Local widget နမူနာ](../examples/local/widget.html) ကို သီးခြား စမ်းသပ် host ပေါ်တွင်အသုံးပြုပါ။ သတ်မှတ်ထားသည့် public origin နှင့် synthetic ပွဲ ID ကို ကိုက်ညီအောင် ပြောင်းပါ။
