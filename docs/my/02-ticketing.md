# 02 · လက်မှတ်ရောင်းချမှုကို အစမှ စမ်းသပ်ရန်

> Hi.Events Burmese Edition · upstream v2.2.0 · DOC V1.2 · Windows/WSL 2 · `fc199d92` · 2026-12-08 · [မူကွဲ၊ စမ်းသပ်စနစ်နှင့် ဆက်စပ်လမ်းညွှန်များ](../../DOCUMENTATION_MATRIX.md)

1. **Sign up** မှ စမ်းသပ်အကောင့်ဖွင့်ပါ။ အတည်ပြုအီးမေးလ် လိုအပ်လျှင် Mailpit ထဲတွင် ဖွင့်ပါ။ **Language → မြန်မာဘာသာ** ရွေးပါ။ အဖွဲ့ဝင်၏ Profile အောက်တွင် ဘာသာစကားကို သတ်မှတ်နိုင်သည်။
2. **Create Organizer** မှ အဖွဲ့အမည်၊ ဆက်သွယ်ရန်အချက်အလက်နှင့် ရှိပြီးသား လိုဂိုကို ထည့်ပါ။ Organizer အောက်မှ **Create Event** ကို ဖွင့်ပြီး အကြမ်းပွဲဖန်တီးပါ။ ပွဲအမည်၊ ကျင်းပမည့်နေရာ သို့မဟုတ် Online အမျိုးအစား၊ စတင်ချိန်နှင့် ပြီးဆုံးချိန် ထည့်ပါ။ Timezone ကို `Asia/Tokyo` ကဲ့သို့ ပွဲကျင်းပရာနေရာနှင့် ကိုက်ညီအောင် ရွေးပါ။ Currency ကို လက်မှတ်ရောင်းမည့် ငွေကြေးအတိုင်း သတ်မှတ်ပါ။
3. **Homepage Designer** သို့မဟုတ် ပွဲဆိုင်ရာ setting မှ cover ပုံထည့်ပါ။ Preview တွင် desktop/mobile နှစ်မျိုးစစ်ပါ။ ပုံကွဲလျှင် အရင်ဆုံး `APP_CDN_URL` ၏ `/storage` နှင့် response MIME ကို စစ်ပါ။
4. **Tickets & Products** တွင် General Admission ကို အခပေး ticket အဖြစ် ဖန်တီးပါ။ Early Bird အတွက် ရောင်းချချိန်၊ အရေအတွက် သို့မဟုတ် pricing tier တိတိကျကျ သတ်မှတ်ပါ။ VIP ကို သီးခြား ticket နှင့် access အကျိုးခံစားခွင့် ရေးပါ။ Free Ticket သီးခြားထည့်ပါ။ Ticket၊ merchandise add-on နှင့် capacity ကို ခွဲပြီး ဈေးနှုန်း၊ ကျန်အရေအတွက်နှင့် ရောင်းချကာလ စစ်ပါ။
5. **Promo Codes** တွင် fixed/percentage ကို ရွေးပြီး သက်ဆိုင်ရာ ticket၊ ကန့်သတ်ချက်နှင့် သက်တမ်း ချိတ်ပါ။ **Registration Questions** တွင် checkout တစ်ခုလျှင်တစ်ကြိမ် သို့မဟုတ် attendee တစ်ဦးချင်း ဖြေရမည့်စာကို ရွေးပါ။ လိုအပ်သော အချက်အလက်ပဲ တောင်းပါ။
6. Public preview ကို ဖွင့်၍ ပွဲအချိန်၊ ငွေကြေး၊ ticket၊ promotion နှင့် မေးခွန်း စစ်ပြီး **Publish** လုပ်ပါ။ သီးခြား browser profile တွင် public link ဖွင့်ပါ။ အခမဲ့ ticket တစ်စောင်ရွေး၊ checkout ဖြည့်ပြီး confirmation၊ order ID နှင့် လက်မှတ်အီးမေးလ်ကို တွဲစစ်ပါ။ အခပေး စမ်းသပ်နည်းများအတွက် [ငွေပေးချေမှုနှင့် အီးမေးလ်](05-payments.md) ကို ကြည့်ပါ။

![စမ်းသပ် ticket checkout ပုံစံ](images/checkout.png)

7. **Orders** တွင် order ID ဖြင့် ရှာပါ။ Pending / Awaiting payment / Paid / Refunded ကို ဖတ်ပြီး ငွေမှတ်တမ်းနှင့် တိုက်စစ်ပါ။ Offline payment ကို လက်ခံထားကြောင်း အတည်ပြုပြီးမှ paid အဖြစ် မှတ်ပါ။ Refund အတွက် order details မှ သင့်လျော်သော အပြည့်/တစ်စိတ်တစ်ပိုင်းလုပ်ဆောင်ချက်၊ အခွင့်အရေးနှင့် payment provider မှ တကယ် ပြန်အမ်းပြီးဖြစ်မှုကို စစ်ပါ။ Offline refund ကို provider က အလိုအလျောက် မပို့ပါ။
8. **Attendees** တွင် ticket ပိုင်ရှင်စာရင်း၊ စာရင်းအခြေအနေ၊ resend ticket နှင့် export ကို အခွင့်အရေးရှိသည့်အခါ သုံးပါ။ CSV တွင် ကိုယ်ရေးအချက်အလက် ပါနိုင်သောကြောင့် ကာကွယ်ထားသည့်နေရာသို့သာ သိမ်းပါ။
9. **Check-in Lists** မှ သက်ဆိုင်ရာ ticket များဖြင့် စာရင်းဖန်တီးပါ။ Check-in link ကို သက်ဆိုင်ရာ ဝန်ထမ်းထံ လုံခြုံစွာပေးပါ။ ဖုန်း browser တွင် ကင်မရာခွင့်ပြု၍ QR ဖတ်ပါ။ ကင်မရာရရှိရန် HTTPS လိုနိုင်သည်။ Offline/မှားယွင်း ticket နှင့် ထပ်ဖတ်ခြင်းကို စမ်းသပ်ပြီး QR မဖတ်နိုင်လျှင် ခွင့်ပြုထားသော manual lookup သုံးပါ။ စစ်ဆေးပြီး လက်မှတ်ကို ဝင်ပြီးအခြေအနေဖြင့် ပြသရမည်။
10. **Team Access** မှ အဖွဲ့ဝင်ဖိတ်၍ လိုအပ်သလောက်သာ role/permissions ပေးပါ။ Dashboard တွင် Revenue၊ Orders၊ Attendees ကို filter နှင့် currency ဆိုင်ရာအတိုင်း ဖတ်ပါ။ ပွဲပြီးလျှင် လက်မှတ်ရောင်းချမှုရပ်၊ ဖော်ပြနိုင်သည့် report များထုတ်၊ backup ယူပြီး retention မူဝါဒအတိုင်း တက်ရောက်သူအချက်အလက် ထိန်းသိမ်းပါ။

~~~mermaid
flowchart LR
  A[Publish] --> B[Public event]
  B --> C[Checkout]
  C --> D[Order and ticket email]
  D --> E[QR / Check-in list]
~~~

အသုံးပြုသည့် font သည် Myanmar Unicode ဖြစ်ရမည်။ PDF ပြေစာအတွက် Dompdf ၏ မြန်မာစာလုံးပေါင်းစပ်ပုံ ပြဿနာ ကျန်ရှိသည်။ HTML ticket နှင့် email ကို သီးခြား စမ်းသပ်ထားသည်။ Camera ပါသော ဖုန်းအစစ်၊ ပြင်ပ SMTP၊ Stripe live ငွေကောက်ခံမှုနှင့် live refund တို့ကို ယခု handoff တွင် အတည်မပြုထားပါ။ [Hi.Events အသုံးပြုမှု](https://hi.events/docs)
