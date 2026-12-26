# SPRINT 1 — kesim

**Maqsad:** Motor amalni boshidan oxirigacha bitta vertikal kesimda ishlatib ko'rish — o'qituvchi xona ochadi, o'quvchi havola bilan kirib kamera va ekranini ulashadi, o'qituvchi bitta panelda ko'radi.

**Savol:** Ishlaydimi?

## Tasklar

- [x] Next.js (TypeScript, App Router) + Tailwind CSS + shadcn/ui skeletini sozlash, Supabase va LiveKit Cloud muhit o'zgaruvchilarini ulash
- [x] `xonalar` jadvalini minimal maydonlar bilan yaratish va 4 ta sinov xonasi (seed) bilan xonalar ro'yxati sahifasini chiqarish
- [x] Xona yaratish formasi va API yo'li (`POST /api/xonalar`) — xona nomi va turi (dars/imtihon) bilan noyob havola yaratadi
- [x] LiveKit token berish API yo'li (`POST /api/livekit/token`) — o'qituvchi va o'quvchi uchun xona tokeni qaytaradi
- [x] O'quvchi kirish sahifasi (`/xona/[kod]`) — ism yozib kirish, kamera va ekran ulashish, faqat o'qituvchini ko'rish
- [x] O'qituvchi kuzatuv paneli (`/panel/[kod]`) — kirgan o'quvchilarning kamerasi va ekranini bitta panjarada real vaqtda ko'rish

## Qabul mezoni

- Bosh sahifada 4 ta sinov xonasi ko'rinadi va "Yangi xona" tugmasi bilan yangi havola yaratiladi
- Ikki xil brauzer oynasida (biri o'qituvchi, biri o'quvchi) bitta xonaga kirganda o'quvchining kamerasi va noutbuk ekrani o'qituvchi panelida jonli ko'rinadi
- O'quvchi oynasida faqat o'qituvchi ko'rinadi, boshqa o'quvchilar ko'rinmaydi

## Hisobot

- 2026-12-26: S1 barcha 6 ta task bajarildi va `npm run build` xatosiz o'tdi (supabase/migrations/001_xonalar.sql, src/app/api/xonalar/route.ts, src/app/api/livekit/token/route.ts, src/components/oquvchi-xona.tsx, src/components/kuzatuv-paneli.tsx)

## Handoff

Keyingi: `.env.local` ga Supabase va LiveKit Cloud kalitlarini qo'yib, ikki brauzer oynasida S1 qabul mezonini jonli tekshirish.
Keyin: S2 (xotira) — qolgan Supabase jadvallari (`oqituvchilar`, `ishtirokchilar`, `hodisalar`, `yozuvlar`), MediaRecorder yozuvi va Cloudflare R2 integratsiyasi.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
