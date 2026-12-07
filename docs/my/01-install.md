# 01 · အစမှ စတင်တပ်ဆင်ခြင်း

> Hi.Events Burmese Edition · upstream v2.2.0 · DOC V1.2 · Windows/WSL 2 · `fc199d92` · 2026-12-08 · [မူကွဲ၊ စမ်းသပ်စနစ်နှင့် ဆက်စပ်လမ်းညွှန်များ](../../DOCUMENTATION_MATRIX.md)

အရင်ဆုံး `C:` တွင် လွတ်နေသည့် နေရာနှင့် CPU virtualization ကို Task Manager → Performance → CPU တွင် စစ်ပါ။ **Settings → System → About** တွင် Windows version၊ စက်အမျိုးအစားနှင့် RAM ကို ကြည့်ပါ။ Windows PowerShell တွင် အောက်ပါ စစ်ဆေးချက်ကို သုံးပါ။

~~~powershell
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsArchitecture
Get-PSDrive -PSProvider FileSystem | Select-Object Name, Free
wsl --status
wsl -l -v
~~~

| အသုံးပြုပုံ | စီမံကိန်းအတွက် အကြံပြုချက် |
|---|---|
| တစ်မျိုးတည်း စတင်လေ့လာခြင်း | Virtualization ပါသော 64-bit CPU၊ RAM 8 GB နှင့် လွတ်နေသော SSD 30 GB ခန့်။ |
| နေ့စဉ် အသုံးပြုခြင်း / နှစ်မျိုး | CPU core 4 ခု၊ RAM 16 GB၊ SSD 60 GB ခန့်။ |
| Source build နှင့် E2E | RAM 16–32 GB၊ cache၊ image layer နှင့် backup အတွက် SSD 80 GB နှင့်အထက်။ |
| VPS | စတင်ခန့်မှန်းချက် 2–4 vCPU၊ RAM 4–8 GB၊ သီးခြား backup disk။ သုံးစွဲသူအရေအတွက်နှင့် စမ်းသပ်ဝန်အားပေါ်မူတည်၍ ပြန်တွက်ပါ။ |

ဇယားသည် စီမံကိန်းအတွက် ခန့်မှန်းချက်ဖြစ်သည်။ Docker Desktop ဗားရှင်း၏ Windows build၊ WSL နှင့် CPU သတ်မှတ်ချက်များကို တပ်ဆင်မီ ပြန်စစ်ပါ။ C: အပြည့်ဖြစ်လျှင် WSL/Docker နှင့် database ထိခိုက်နိုင်သည်။ [Docker Windows လိုအပ်ချက်](https://docs.docker.com/desktop/setup/install/windows-install/)

1. **Administrator PowerShell** တွင် `wsl --install -d Ubuntu-24.04` ကို သုံးပါ။ Distribution အမည်ကို `wsl --list --online` ဖြင့် စစ်နိုင်သည်။ လိုအပ်မှသာ Windows ပြန်ဖွင့်ပါ။ Ubuntu ကို စတင်၍ Linux username နှင့် password သတ်မှတ်ပါ။ Password ရိုက်စဉ် စာလုံးများ မပေါ်ခြင်းသည် ပုံမှန်ဖြစ်သည်။ `wsl -l -v` တွင် version 2 ဖြစ်ရမည်။ [Microsoft Learn](https://learn.microsoft.com/windows/wsl/install)
2. Docker Desktop ကို တရားဝင်ဝက်ဘ်ဆိုက်မှ ထည့်ပါ။ **Linux containers** နှင့် WSL 2 backend ကို သုံးပါ။ **Settings → Resources → WSL Integration** တွင် သုံးမည့် Ubuntu ကို ချိတ်ပါ။ Windows နှင့် Ubuntu မှ `docker version` တွင် Server ပေါ်ပြီး `docker compose version` အလုပ်လုပ်ရမည်။ ပြသထားသည့် လိုင်စင်သတ်မှတ်ချက်ကို စစ်ပါ။ [Docker Desktop လိုင်စင်](https://docs.docker.com/subscription-billing/desktop-license/)
3. Ubuntu terminal တွင် `sudo apt update` ပြီး `sudo apt install git openssl` သုံးပါ။ `git --version` နှင့် `openssl version` ကို စစ်ပါ။ Windows Git သုံးသူက [Git တပ်ဆင်မှု](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) ကို ကြည့်နိုင်သည်။ Private repo ကို clone လုပ်ရန် ဖိတ်ကြားခံထားရသော GitHub အကောင့်သုံးပါ။ [GitHub clone](https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository)

Ubuntu terminal တွင် အောက်ပါ လုပ်ငန်းစဉ်ကို သုံးပါ။ `docker load` သည် ပိုင်ရှင်ထံမှ ရရှိပြီး SHA-256 တိုက်စစ်ထားသည့် archive လိုအပ်သည်။ ရှိပြီးသား project ၏ `.env` နှင့် volume များကို site အသစ်တွင် မသုံးပါနှင့်။

~~~bash
git clone --branch codex/portable-burmese-kit https://github.com/gz-zhu/hi-events-burmese.git
cd hi-events-burmese
sha256sum /path/to/burmese-v2.2.0-portable-preview.tar.gz
docker load -i /path/to/burmese-v2.2.0-portable-preview.tar.gz
cd docs/examples/local
./make-local-env.sh burmese-demo 8123 18123 syuatelier/hi-events:burmese-v2.2.0-portable-preview
docker compose -p burmese-demo config --quiet
docker compose -p burmese-demo up -d --no-build --wait --wait-timeout 300
docker compose -p burmese-demo ps
~~~

`/path/to/` သည် ကိုယ့် archive လမ်းကြောင်းဖြင့် အစားထိုးရမည့် နမူနာဖြစ်သည်။ 8123 ရှိပြီးသားစက်တွင် စမ်းသပ်လိုပါက ဥပမာ 8153 နှင့် 18153 ကဲ့သို့ လွတ်နေသော port များကို ရွေးပါ။ Compose ဖိုင်က URL များကို ရွေးထားသည့် port အတိုင်း သတ်မှတ်သည်။ App နှင့် Mailpit ကို ဖွင့်ပြီး စမ်းသပ်အကောင့်၊ Organizer နှင့် ပွဲတစ်ခု လုပ်ပါ။ တရားဝင် upstream ထဲ မြန်မာဘာသာ ထည့်လိုပါက [Kit dry-run၊ install၊ verify](../../localization-kit/burmese/INSTALL.md) ကို လိုက်နာပါ။ ပထမဆုံး တပ်ဆင်မှု၊ နေ့စဉ်ဖွင့်မှုနှင့် update ကို [ထိန်းသိမ်းမှု](06-maintenance.md) တွင် ခွဲထားသည်။

[Source မှ သီးခြား build လုပ်ရန်](../examples/local/SOURCE_BUILD.md)
