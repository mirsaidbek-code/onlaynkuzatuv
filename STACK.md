# STACK — Onlayn Kuzatuv

Bu stack loyihaning grill javoblariga qarab tavsiya qilingan va 2026-12-26da tasdiqlangan.
O'zgartirish kerak bo'lsa — avval DECISIONS.md'ga sababi bilan yozing.

## Loyiha talablari (stackni nima belgiladi)

- **Platforma** — veb-brauzer, noutbuk va telefondan hech narsa o'rnatmasdan ochiladi.
- **Quruvchi tajribasi** — loyiha egasi o'zi, AI yordamida (yangi/o'rta daraja) -> bitta til, hujjati ko'p va sozlashi kam xizmatlar.
- **Real-time va asosiy xavf** — 5-15 o'quvchining kamerasi va ekranini bir vaqtda uzatish, sust internetda qotmasligi -> SFU arxitekturali boshqariladigan WebRTC xizmati.
- **Video yozuv va saqlash** — o'qituvchi ko'rgan panjarani bitta video qilib yozish va 30 kungacha saqlash, yuklab olish.
- **Yuklama va byudjet** — birinchi yilda yuztagacha foydalanuvchi, byudjet imkon qadar bepul.
- **Tashqi integratsiyalar** — v1'da to'lov, Telegram bot va SMS yo'q.

## Stack

| Qatlam | Texnologiya | Nega aynan shu |
|--------|-------------|----------------|
| Frontend + Backend/API | Next.js (TypeScript, App Router) | Faqat veb-brauzer va yakka AI bilan qurish uchun bitta til hamda bitta loyiha eng sodda yo'l |
| Real-time kamera va ekran | LiveKit Cloud (SFU) | 5-15 o'quvchining kamera va ekrani sust internetda qotmasligi uchun SFU va moslashuvchan sifat (adaptive bitrate); bepul tarifi bor (limitlarini tekshirish kerak) |
| Video yozuv | Brauzer MediaRecorder API | O'qituvchi ko'rib turgan panjarani server xarajatlarisiz bitta video qilib yozib olish uchun |
| Video ombori | Cloudflare R2 | 30 kunlik video yozuvlarni saqlash va yuklab olish (egress) uchun bepul limiti yuqori, eng tejamkor ombor |
| Ma'lumotlar bazasi | Supabase (PostgreSQL) | Xonalar, ishtirokchilar, hodisalar jurnali va videolar ro'yxati uchun relyatsion baza; yuztagacha foydalanuvchiga bepul tarifi yetarli |
| Ma'lumot bilan ishlash | Supabase JS Client | Alohida ORM sozlamasdan baza va qator darajasidagi ruxsatlar (RLS) bilan to'g'ridan-to'g'ri ishlash |
| Autentifikatsiya | Supabase Auth | O'qituvchi email/telefon bilan kirishi va texnik admin o'qituvchi qo'shishi uchun tayyor tizim |
| Dizayn / UI | Tailwind CSS + shadcn/ui | Noutbuk va telefon ekranlariga moslashuvchan interfeysni tez yig'ish uchun |
| Hosting va deploy | Vercel | Next.js uchun 1 tugmada deploy, bepul tarif va kamera/ekran uchun majburiy bo'lgan avtomatik HTTPS |

## Arxitektura

**Bitta ilova (Next.js full-stack)** — v1'da faqat bitta mijoz (veb-brauzer: noutbuk va telefon) bor, alohida mobil ilova yoki Telegram bot yo'q. Shu sababli interfeys va API yo'llari (xona yaratish, LiveKit token berish, R2 yuklash havolasi olish) bitta Next.js loyihasida bo'ladi.

## Ko'rib chiqilgan muqobillar

| Muqobil | Nega tanlanmadi |
|---------|-----------------|
| Oddiy peer-to-peer WebRTC (SFU'siz) | 5-15 o'quvchining kamera va ekranini bir vaqtda uzatishda internet va brauzer tez qotib qoladi (Blok 5'dagi asosiy xavf) |
| Python (FastAPI) + alohida React frontend | Ikki xil til va ikki alohida serverni boshqarish AI bilan yakka qurishda ortiqcha murakkablik qo'shadi |
| Server tomonida video yozish (LiveKit Egress) | Bepul byudjetda server yozuvi limiti tez tugaydi; brauzerda yozib R2'ga yuklash v1 uchun ancha tejamkor |

## Nima QO'SHILMAYDI (v1)

- Mikroservislar va Docker/Kubernetes — yuztagacha foydalanuvchi uchun ortiqcha murakkablik.
- Alohida kesh (Redis) va xabar navbati (Queue) — Supabase va Next.js v1 yuklamasini bemalol ko'taradi.
- GraphQL — REST/API route'lar va Supabase Client yetarli.
- O'z-o'zidan boshqariladigan (self-hosted) LiveKit/TURN server — v1'da LiveKit Cloud bepul tarifi vaqtni tejaydi.

## Ishga tushirish (lokal)

Loyihani kompyuterda ishga tushirish uchun kerak bo'ladigan dasturlar va akkauntlar:

- Node.js (LTS versiyasi)
- Git
- Supabase akkaunti (baza va auth uchun)
- LiveKit Cloud akkaunti (real-time kamera va ekran uchun)
- Cloudflare R2 akkaunti (video yozuvlarni saqlash uchun)
- Vercel akkaunti (deploy va HTTPS uchun)

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
