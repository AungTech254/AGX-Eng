# AGX English-Myanmar Dictionary (v3.1.0) — iPhone / iPad (iOS) Guide

## Direct Links
- **Live Web App (Open in Safari):** https://aungtech254.github.io/AGX-Eng/
- **iOS Install Page:** https://aungtech254.github.io/AGX-Eng/ios/ios-install.html
- **1-Tap iOS Install Profile (.mobileconfig):** https://aungtech254.github.io/AGX-Eng/ios/AGX-Dictionary-iPhone.mobileconfig

## နည်းလမ်း (၁) — Safari မှ Add to Home Screen (အလွယ်ဆုံး)
1. **Safari** browser ဖြင့် https://aungtech254.github.io/AGX-Eng/ ကို ဖွင့်ပါ။ (Telegram / Messenger / Viber ထဲမှ ဖွင့်ပါက **Open in Safari** ရွေးပါ။)
2. Safari အောက်ခြေရှိ **Share (`⬆`)** ခလုတ်ကို နှိပ်ပါ (Safari compact bar တွင် `...` သို့မဟုတ် `☰` ကို အရင်နှိပ်ပြီး **Share** ရွေးပါ)။
3. Menu ထဲမှ **Add to Home Screen** ကို ရွေးပါ။
4. နာမည်ကို **AGX Dict** အတိုင်းထားပြီး ညာဘက်အပေါ်မှ **Add** ကို နှိပ်ပါ။
5. Home Screen ပေါ်တွင် **AGX Eng-Myan Dictionary** Icon ပေါ်လာပြီး Full-Screen App အဖြစ် Offline အသုံးပြုနိုင်ပါပြီ။

## နည်းလမ်း (၂) — 1-Tap iPhone Profile (.mobileconfig) ဖြင့် Install လုပ်နည်း
1. Safari ဖြင့် https://aungtech254.github.io/AGX-Eng/ios/AGX-Dictionary-iPhone.mobileconfig ကို ဖွင့်ပြီး **Allow** နှိပ်ပါ။
2. iPhone **Settings → Profile Downloaded → Install** ကို နှိပ်ပါ။
3. Home Screen ပေါ်တွင် **AGX Dict** App Icon အလိုအလျောက် ပေါ်လာပါမည်။

## ပါဝင်သော iOS PWA Meta Tags (verified in `index.html`)
- `apple-touch-icon` (`icons/apple-touch-icon-180.png`, 180x180 opaque PNG)
- `apple-mobile-web-app-capable="yes"`
- `apple-mobile-web-app-status-bar-style="default"`
- `apple-mobile-web-app-title="AGX Dict"`
- Offline Service Worker (`sw.js` — `agx-dict-v310`) caches the complete English-Myanmar dictionary, reverse Myanmar search, Synonyms & Antonyms, and UK/USA voices for instant offline use.
