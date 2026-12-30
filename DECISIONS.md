# DECISIONS — Onlayn Kuzatuv

Loyiha bo'yicha qabul qilingan barcha mahsulot va texnik qarorlar jurnali.

| Sana | Qaror | Sabab |
|------|-------|-------|
| 2026-12-26 | **Motor amal:** dars/imtihon xonasi ochish va o'quvchilarni kuzatish | Grill Blok 1: butun mahsulot bitta panelda kamera va ekranni kuzatish atrofida quriladi |
| 2026-12-26 | **Stack tanlovi:** Next.js + LiveKit Cloud + MediaRecorder/Cloudflare R2 + Supabase + Vercel | Grill Blok 5 va 6: yakka AI bilan qurish, faqat brauzer, 5-15 o'quvchi sust internetda qotmasligi va bepul start (batafsil: `STACK.md`) |
| 2026-12-26 | **Arxitektura:** bitta ilova (Next.js full-stack) | V1'da faqat bitta mijoz (veb-brauzer) bor, alohida mobil ilova yoki Telegram bot yo'q |
| 2026-12-26 | **S5 va S6 sprintlari:** `admin` + `ishga-tushirish` | Blok 2'da texnik admin o'qituvchilarni qo'shishi aytilgan; real o'quv markazlari bilan ishga tushirish uchun monitoring va 30 kunlik video tozalash zarur |
| 2026-12-26 | **O'quvchilar ro'yxatdan o'tmaydi** — havola + ismi bilan kiradi | Blok 2: darsga kirishni soddalashtirish va vaqt yo'qotmaslik uchun |
| 2026-12-26 | **O'quvchi boshqa o'quvchilarni ko'rmaydi** | Blok 2: chalg'imaslik va maxfiylik uchun o'quvchi faqat o'qituvchini va o'qituvchi ekranini ko'radi |
| 2026-12-26 | **Video yozuv turi:** o'qituvchi ko'rgan dars panjarasi bitta video qilib yoziladi va 30 kun saqlanadi | Blok 3: har o'quvchini alohida yozishdan ko'ra arzon, tekshirishga qulay va bepul tarifga mos |
| 2026-12-26 | **Qoidabuzarlik reaksiyasi:** bloklash emas, qizil ogohlantirish + hodisalar jurnali | Blok 3 va 5: internet uzilganda dars buzilmasligi, nizoni esa o'qituvchi video va jurnal asosida hal qilishi uchun |
| 2026-12-26 | **V1 to'liq bepul** | Blok 4: birinchi o'quv markazlari bilan tez sinovdan o'tkazish; to'lov va obuna v2'ga qoldiriladi |
| 2026-12-26 | **V1 chegaralari:** AI ko'chirish aniqlash, to'lov/obuna, markaz admin paneli, mobil ilova kirmaydi | Blok 5: v1'ni murakkablashtirmasdan tez ishga tushirish |
| 2026-12-26 | **Pozitsiyalash va va'da:** "ko'chirishni 100% oldini olish" emas, "qiyinlashtirish va darhol fosh qilish" (Vertical SaaS ta'lim paneli); QR Side-cam v2'ga qoldiriladi | Critic Raund 1: telefondan ko'chirishni 100% to'xtatib bo'lmaydi, Side-cam v1 trafik limitini oshirib yuboradi |
| 2026-12-26 | **Trafik va video saqlash:** panjara oqimlari 360p/480p (10-15 FPS); video saqlash 30 kun o'rniga 7 kun (yoki faqat belgilangan shubhali qism) | Critic Raund 2: bepul tarif limitlarini tejash va shaxsiy ma'lumot xavfini kamaytirish |
| 2026-12-26 | **Mobil brauzer rejimi:** to'liq ekran nazorati noutbukda (Desktop Chrome/Edge/Firefox); telefonda Page Visibility API + frontal kamera | Critic Raund 2 (CTO): iOS Safari'da `getDisplayMedia` ishlamaydi |
| 2026-12-26 | **Video yozuv barqarorligi:** `MediaRecorder.start(timeslice)` bilan har 5-10 soniyada bo'laklab (chunking) IndexedDB/R2'ga yuborish | Critic Raund 2 (CTO): 1,5 soatlik video sahifa yopilganda yo'qolib ketmasligi uchun |
| 2026-12-26 | **Operatsion himoya:** kirishdan oldin avtomatik Pre-flight check, uzilishda local cache va zaxira kanalga (Telegram/Zoom) o'tish rejasi | Critic Raund 2 (Operatsion direktor): yakka yuritishda texnik yordam yukini kamaytirish |
| 2026-12-26 | **Huquqiy mas'uliyat:** o'quv markazi Data Controller (ota-onadan shartnoma orqali rozilik oladi), platforma Data Processor | Critic Raund 2 (Yurist-riskchi): voyaga yetmagan o'quvchilar videosi bo'yicha javobgarlikni aniq ajratish |
| 2026-12-26 | **Maket vositasi:** `prototip.html` | Google Stitch MCP ulanmagan, foydalanuvchi bitta faylda darhol bosib ko'riladigan prototipni tanladi |
| 2026-12-26 | **Dizayn tizimi tasdiqlandi:** Variant A — Sokin Akademiya | Foydalanuvchi tanlovi: sokin `#F8F9FA`/`#E5E7EB` neytral asos, chuqur ko'k `#1E3A5F` tugma va miltillashsiz yumshoq ogohlantirishlar uzoq dars/imtihon kuzatuviga mos |
| 2026-12-28 | **Cloudflare R2 imzolash:** tashqi AWS SDK o'rniga Node `crypto` bilan AWS SigV4 presigned URL | Bog'liqliklarni kamaytirish, build hajmini kichik tutish va R2 PUT/GET havolalarini yengil yaratish |
| 2026-12-29 | **O'qituvchi kirish ekrani (`/kirish`) va HttpOnly cookie sessiya:** `DESIGN.md` tokenlari bilan markazlashtirilgan kirish kartasi; Supabase Auth tokenlari `HttpOnly` cookie'da saqlanadi | Ochiq ro'yxatdan o'tish yopiq, middleware va Server Component'lar sessiyani xavfsiz tekshirishi hamda Supabase RLS foydalanuvchi JWT'si bilan ishlashi uchun |
| 2026-12-29 | **Texnik admin paneli (`/admin`):** `DESIGN.md` tokenlari asosida 3 ta statistika kartasi + 2 ustunli o'qituvchi qo'shish va boshqarish paneli; Supabase Auth Admin API + `oqituvchilar` jadvaliga bir vaqtda yozish | Tizim egasi kod yozmasdan o'qituvchilarni qo'shishi, bloklashi, parolini tiklashi va haftalik sessiyalarni kuzatishi uchun |
| 2026-12-29 | **O'quvchi to'g'ridan-to'g'ri xonaga kiradi:** ism va rozilik yuborilganda `qabul_qilindi` holati bilan darhol xonaga ulanadi (kutish tasdig'i talab qilinmaydi) | Foydalanuvchi talabi: ism kiritilgandan keyin o'quvchi kutib qolmasdan darhol darsga kirib ketishi uchun |
| 2026-12-30 | **Ochiq email ro'yxatdan o'tish (`/kirish`):** oddiy foydalanuvchilar ham, admin ham (`turgunovmirsaidbek010@gmail.com` yoki `ADMIN_EMAILS`) o'z emaili va paroli bilan ro'yxatdan o'tib kirishi mumkin; xona havolasini olgan o'quvchilar esa emailsiz faqat ismi bilan kiradi | Foydalanuvchi talabi: har kim o'z emaili bilan akkaunt ochib foydalana olishi uchun |

## OCHIQ SAVOLLAR

- **Tasdiqlangan pilot o'quv markazlari va v2 narxi** — *Mo'ljal:* S1'dan oldin/parallel 10 ta o'quv markazi bilan Customer Discovery suhbatlari orqali aniqlanadi.
- **LiveKit Cloud va Cloudflare R2 bepul limitlarini real guruhda tekshirish** — *Mo'ljal:* S2 (video saqlash) va S6 (ishga tushirish) sprintlarida 5-15 kishilik guruh bilan sinab ko'riladi.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
