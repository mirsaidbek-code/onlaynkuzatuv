# SPRINT 2 — xotira

**Maqsad:** To'liq ma'lumot modelini yaratish, dars jarayonini video yozib Cloudflare R2'ga saqlash va oldingi darslar ro'yxatini filtrlab ko'rish.

**Savol:** Eslab qoladimi?

## Tasklar

- [x] Supabase'da qolgan jadvallarni (`oqituvchilar`, `ishtirokchilar`, `hodisalar`, `yozuvlar`) migratsiya bilan qo'shish va `xonalar` bilan bog'lash (S1 yozuvlari omon qolsin)
- [x] O'qituvchi panelida brauzer `MediaRecorder` API orqali dars panjarasini bitta video qilib yozishni boshlash va to'xtatish tugmasini qo'shish
- [x] Cloudflare R2'ga video yuklash va yuklab olish uchun imzolangan havola (presigned URL) API yo'llari (`POST /api/yozuvlar/upload-url`, `GET /api/yozuvlar/[id]/download`)
- [x] Dars tugagach yozilgan videoni R2'ga yuklash va `yozuvlar` jadvaliga 30 kunlik amal qilish muddati bilan saqlash
- [x] Yakunlangan darslar va videolar ro'yxati sahifasi — sana va xona nomi bo'yicha qidiruv, filtr hamda videoni yuklab olish tugmasi

## Qabul mezoni

- O'qituvchi dars paytida "Yozuvni boshlash" tugmasini bosib, dars tugagach to'xtatganda video Cloudflare R2'ga yuklanadi va sahifa yangilanganda ham ro'yxatda turadi
- Darslar tarixida xona nomi yoki sana bo'yicha qidirish ishlaydi va saqlangan videoni kompyuterga yuklab olish mumkin

## Hisobot

- 2026-12-28: S2 barcha 5 ta task bajarildi va `npm run build` xatosiz o'tdi (supabase/migrations/002_toliq_model.sql, src/lib/r2.ts, src/hooks/use-dars-yozuv.ts, src/app/api/yozuvlar/, src/app/arxiv/page.tsx)

## Handoff

Keyingi: `.env.local` ga Cloudflare R2 kalitlarini qo'shib, Supabase'da `002_toliq_model.sql` migratsiyasini ishga tushirish va yozuv/arxivni jonli tekshirish.
Keyin: SPRINT 3 (auth) — `/kirish` sahifasi, Supabase RLS, auth middleware va o'quvchi rozilik katakchasi.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
