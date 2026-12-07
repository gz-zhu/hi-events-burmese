# 04 · Localhost၊ LAN၊ Domain နှင့် HTTPS

> Hi.Events Burmese Edition · upstream v2.2.0 · DOC V1.0 · Windows/WSL 2 · `fc199d92` · 2026-12-08 · [မူကွဲ၊ စမ်းသပ်စနစ်နှင့် ဆက်စပ်လမ်းညွှန်များ](../../DOCUMENTATION_MATRIX.md)

| နည်းလမ်း | သုံးရမည့်အချိန် | အရေးကြီးသော ကန့်သတ်ချက် |
|---|---|---|
| Localhost | စက်တစ်လုံးပေါ်တွင် ကိုယ်တိုင်သုံး | `127.0.0.1` bind ဆက်ထားပါ။ DB၊ Redis နှင့် Mailpit ကို အင်တာနက်သို့ မဖွင့်ပါနှင့်။ |
| LAN | ယုံကြည်ရသော ကွန်ရက်တွင် ဖုန်း/စမ်းသပ်စက် | ဒုတိယ စမ်းသပ် project မှ app port ကို သတ်မှတ်ထားသော LAN interface သို့သာ bind လုပ်ပြီး firewall ကို LAN subnet ဖြင့် ကန့်သတ်ပါ။ |
| Tunnel | အချိန်ကန့်သတ်ထားသော စမ်းသပ်မှု | ကိုယ်ပိုင်အတည်ပြုထားသော test data နှင့် အခွင့်အရေးသတ်မှတ်ထားသော HTTPS hostname သုံးပါ။ ယာယီ public URL ကို လုပ်ငန်းသုံးအဖြစ် မသုံးပါနှင့်။ |
| VPS / Cloud | သီးခြား production ပြင်ဆင်မှု | Docker Compose သို့မဟုတ် managed container + PostgreSQL + Redis + persistent storage သုံးနိုင်သည်။ TLS၊ backup၊ firewall၊ SMTP၊ monitoring နှင့် update ကို အရင်ပြင်ပါ။ |

LAN မှာ `localhost` သည် ဖုန်းကိုယ်တိုင်ကို ရည်ညွှန်းသည်။ Browser origin ကို LAN name/IP သို့ ပြောင်းပြီး app၊ client API၊ CDN နှင့် CORS ကို တပြိုင်နက် ပြင်ပါ။ Cookie က host နှင့် path ပေါ်မူတည်သည်။ Port တစ်ခုတည်းက ခွဲခြားမပေးနိုင်ပါ။ အကောင့်နှစ်မျိုးကို တပြိုင်နက် သုံးရန် browser profile သီးခြားသုံးပါ။

VPS တွင် `tickets.example.com` အတွက် DNS A/AAAA ကို မိမိ VPS သို့ ချိတ်ပါ။ `example.com` သည် ပြောင်းရမည့် နမူနာဖြစ်သည်။ Firewall မှ HTTPS အတွက် TCP 443၊ လိုအပ်သော HTTP redirect/ACME အတွက် TCP 80 တို့ကို proxy သို့သာ ခွင့်ပြုပါ။ App ကို ဥပမာ `127.0.0.1:8123` ဖြင့် host ပေါ်ရှိ Caddy သို့မဟုတ် Nginx reverse proxy အနောက်တွင် ထားပါ။

~~~caddyfile
tickets.example.com {
    reverse_proxy 127.0.0.1:8123
}
~~~

Caddy သည် လိုအပ်သော DNS နှင့် ဝင်ရောက်နိုင်သော port များရှိလျှင် certificate ရယူနိုင်သည်။ Proxy ကို သီးခြား container ထည့်ထားပါက `127.0.0.1` က proxy container ကိုယ်တိုင် ဖြစ်သည်။ သီးခြား private Docker network နှင့် app service name ကို သုံးပါ။ Nginx တွင် HTTPS certificate နှင့် forward headers ကို ပြင်ပြီး proxy hop များကို APP_TRUSTED_PROXIES လမ်းညွှန်အတိုင်း စစ်ပါ။ [Caddy HTTPS](https://caddyserver.com/docs/automatic-https) · [Nginx reverse proxy](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)

External origin တစ်ခုတည်းအတွက် `APP_URL`၊ `APP_FRONTEND_URL`၊ `VITE_FRONTEND_URL` နှင့် CORS origin ကို `https://tickets.example.com`၊ `VITE_API_URL_CLIENT` ကို `https://tickets.example.com/api`၊ disk သုံးလျှင် `APP_CDN_URL` ကို `https://tickets.example.com/storage` သတ်မှတ်ပါ။ Compose ၏ `VITE_API_URL_SERVER` သည် SSR အတွင်းသုံး API ဖြစ်သည်။ Frontend URL နှင့် ပြောင်းလဲမထားဘဲ template ၏ အတွင်း route ကို စစ်ပါ။

DNS/TLS မှန်မမှန် စစ်ပြီး လော့ဂ်အင်၊ public event၊ ပုံ၊ လက်မှတ် checkout၊ webhook၊ အီးမေးလ် link ကို HTTPS origin အပြည့်ဖြင့် စမ်းပါ။ Production စီမံကိန်းတွင် Mailpit နှင့် private DB ကို ထုတ်မပြပါနှင့်။ Tunnel၊ DNS နှင့် VPS လမ်းညွှန်သည် နမူနာများဖြစ်ပြီး ယခုလက်ခံစစ်ဆေးမှုတွင် အပြင်သို့ မဖွင့်ထားပါ။ [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) · [Hi.Events deployment](https://hi.events/docs/getting-started/deploying)
