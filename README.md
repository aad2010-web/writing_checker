# Writing Checker: mustaqil versiya

## Kompyuteringizda sinab ko'rish
1. Node.js (18 yoki yangi) o'rnating: nodejs.org
2. https://aistudio.google.com saytida Google hisobingiz bilan kirib, "Get API key" orqali bepul kalit oling.
3. Papka ichida terminal oching:
   - Windows (PowerShell): `$env:AI_API_KEY="AIza..."; node server.js`
   - Mac/Linux: `AI_API_KEY=AIza... node server.js`
4. Brauzerda http://localhost:3000 oching.

## Internetga chiqarish (o'z domeningiz bilan)
Render.com yoki Railway.app (Node.js xizmati) ishlating:
1. Papkani GitHub'ga yuklang (`.env` faylini YUKLAMANG).
2. Hostingda yangi "Web Service" yarating, start buyrug'i: `node server.js`
3. Environment Variables bo'limiga `AI_API_KEY` ni kiriting.
4. Sozlamalardan o'z domeningizni (masalan, writingchecker.uz) ulang.

## Eslatma
- Model nomi `MODEL` o'zgaruvchisida (standart: gemini-flash-latest). Ishlamasa, aistudio.google.com'dagi hozirgi model nomini yozing.
- API kalitni hech qachon index.html ichiga yozmang. U faqat serverda turadi.
- Hisoblar va tarix hozircha foydalanuvchining brauzerida saqlanadi.
- Har bir IP uchun soatiga 20 ta tekshiruv limiti bor (server.js ichida o'zgartirish mumkin).
