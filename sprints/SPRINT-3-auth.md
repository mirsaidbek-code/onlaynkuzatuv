# SPRINT 3 — auth

**Maqsad:** O'qituvchi email/telefon bilan tizimga kirsin, o'quvchi esa rozilik va ismi bilan kirsin, har o'qituvchi faqat o'z xonalari va videolarini ko'rsin.

**Savol:** Kim kirdi?

## Tasklar

- [x] Supabase Auth orqali o'qituvchi kirish sahifasini (`/kirish`) va sessiya saqlanishini sozlash (ochiq ro'yxatdan o'tish yopiq — o'qituvchini admin qo'shadi)
- [x] Supabase RLS (Row Level Security) qoidalarini yoqish — o'qituvchi faqat o'zi yaratgan xonalar, hodisalar jurnali va video yozuvlarni ko'ra olsin
- [x] Himoyalangan sahifalar va API yo'llarini (xona yaratish, o'qituvchi paneli, video yuklab olish) auth middleware bilan yopish
- [x] O'quvchi kirish oynasiga "Kamera, ekran kuzatiladi va video yoziladi" rozilik katakchasini majburiy qilish va rozilik vaqtini `ishtirokchilar` jadvaliga yozish
- [x] LiveKit token API'sida rol tekshiruvini qo'shish — o'quvchi tokeni faqat o'qituvchi oqimini ko'ra olsin, boshqa o'quvchilarning oqimini ololmasin

## Qabul mezoni

- Tizimga kirmagan odam `/panel` yoki xona yaratish sahifasiga o'tsa `/kirish` sahifasiga yo'naltiriladi
- Bitta o'qituvchi boshqa o'qituvchining xonasi, hodisalar jurnali yoki video yozuvini ko'ra olmaydi va yuklab ololmaydi
- O'quvchi rozilik katakchasini belgilamasdan xonaga kira olmaydi

## Hisobot

- 2026-12-29: S3 barcha 5 ta task bajarildi va `npm run build` xatosiz o'tdi (src/app/kirish/page.tsx, src/lib/auth.ts, src/middleware.ts, supabase/migrations/003_auth_rls.sql, src/app/api/livekit/token/route.ts, src/components/oquvchi-xona.tsx)

## Handoff

Keyingi: Supabase'da `003_auth_rls.sql` migratsiyasini ishga tushirib `/kirish`, RLS va o'quvchi roziligini jonli tekshirish.
Keyin: SPRINT 4 (chuqurlik) — kutish ro'yxati, qoidabuzarlik detektori, hodisalar jurnali va LiveKit simulcast.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
