# SPRINT 5 — admin

**Maqsad:** Tizim egasi (texnik admin) o'qituvchi akkauntlarini kod yozmasdan qo'sha, bloklaya va umumiy sessiyalar holatini ko'ra olsin.

**Savol:** Boshqarib bo'ladimi?

## Tasklar

- [x] Faqat texnik admin rolidagi foydalanuvchi kira oladigan `/admin` boshqaruv paneli va ruxsat tekshiruvi
- [x] Yangi o'qituvchi qo'shish formasi (ism, email/telefon, boshlang'ich parol) — Supabase Auth va `oqituvchilar` jadvaliga bir vaqtda yaratadi
- [x] O'qituvchilar ro'yxati — qidiruv, faol/bloklangan holatni o'zgartirish va parolni tiklash imkoni
- [x] Oddiy statistika paneli — haftalik o'tkazilgan dars/imtihon sessiyalari soni, faol o'qituvchilar va R2'dagi saqlangan videolar soni

## Qabul mezoni

- Tizim egasi `/admin` sahifasidan yangi o'qituvchi qo'shadi va o'sha o'qituvchi darhol `/kirish` sahifasidan tizimga kirib xona ocha oladi
- Bloklangan o'qituvchi tizimga kira olmaydi va yangi xona ocha olmaydi
- Statistika sahifasida haftalik o'tkazilgan sessiyalar soni to'g'ri ko'rinadi

## Hisobot

- 2026-12-29: S5 barcha 4 ta task bajarildi va `npm run build` xatosiz o'tdi (src/app/admin/page.tsx, src/components/admin-panel.tsx, src/app/api/admin/oqituvchilar/, src/app/api/admin/statistika/route.ts)

## Handoff

Keyingi: Jonli brauzerda S5 qabul mezonini (`/admin` orqali o'qituvchi qo'shish, bloklash, parol tiklash va statistika) tekshirish.
Keyin: SPRINT 6 (ishga-tushirish) — Vercel deploy, 30 kunlik R2 video tozalash cron'i va xatolar monitoringi.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
