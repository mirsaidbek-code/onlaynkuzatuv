# SPRINT 6 — ishga-tushirish

**Maqsad:** Platformani Vercel'da HTTPS bilan ishga tushirish, 30 kunlik video tozalash va xatolar monitoringini sozlash hamda birinchi o'quv markazi bilan real sinov o'tkazish.

**Savol:** Odamlar foydalana oladimi?

## Tasklar

- [ ] Loyihani Vercel'ga deploy qilish, barcha ishlab chiqarish (production) muhit o'zgaruvchilari va HTTPS domenini sozlash
- [x] 30 kundan oshgan video yozuvlarni Cloudflare R2'dan o'chirib, bazada `muddati_otdi` holatiga o'tkazadigan kundalik avtomatik vazifa (Vercel Cron)
- [x] Xatolar monitoringi va asosiy diagnostika (LiveKit ulanish xatolari, video yuklash xatolari) hamda Supabase baza zaxira nusxasi sozlamasini tekshirish
- [ ] 5-15 nafar ishtirokchi (noutbuk va telefon aralash) bilan real sharoitda sinov darsi o'tkazish — sust internet, video yozuv va LiveKit/R2 bepul limitlarini tekshirish
- [ ] Birinchi o'quv markazi o'qituvchilarini `/admin` orqali qo'shib, qisqa foydalanish yo'riqnomasini tayyorlash

## Qabul mezoni

- Platforma HTTPS domenda ochiladi, noutbuk va telefonda kamera/ekran ruxsatlari muammosiz ishlaydi
- 5-15 kishilik jonli sinov darsida o'qituvchi hamma o'quvchini qotmasdan ko'radi, qoidabuzarlik jurnali ishlaydi va yakuniy video yuklab olinadi
- 30 kundan eski sinov yozuvi cron vazifasi bilan avtomatik tozalanadi

## Hisobot

- 2026-12-29: 30 kunlik R2 video tozalash cron'i, xatolar diagnostikasi, `/api/health` hamda deploy va foydalanish qo'llanmalari qo'shildi (vercel.json, src/app/api/cron/yozuv-tozalash/route.ts, src/app/api/health/route.ts, src/app/api/diagnostika/xato/route.ts, docs/qollanma.md, docs/ishga-tushirish.md)

## Handoff

Keyingi: `docs/ishga-tushirish.md` asosida loyihani Vercel'ga deploy qilish, production muhit o'zgaruvchilari va R2 CORS'ni sozlash.
Keyin: `/admin` orqali birinchi o'quv markazi o'qituvchilarini qo'shib, `docs/qollanma.md` bilan 5-15 kishilik jonli sinov darsi o'tkazish.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
