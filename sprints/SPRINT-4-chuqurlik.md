# SPRINT 4 — chuqurlik

**Maqsad:** Kutish ro'yxati, qoidabuzarlik ogohlantirishlari, hodisalar jurnali, sust internetga moslashuv va noutbuk/telefon holatlarini haqiqiy dars sharoitida chidamli qilish.

**Savol:** Haqiqiy hayotda chidaydimi?

## Tasklar

- [x] Kutish ro'yxati oqimi — o'quvchi `kutishda` holatida turadi, o'qituvchi "Qabul qilish", "Rad etish" yoki dars davomida "Chiqarish" tugmasi bilan boshqaradi
- [x] Xona holatlar zanjirini (`yaratildi` -> `kutilmoqda` -> `faol` -> `yakunlandi` -> `yozuv_tayyor`) to'liq qo'llash va yopilgan xonaga qayta kirishni bloklash
- [x] Qoidabuzarlik detektori — o'quvchi kamera/ekranni o'chirsa yoki boshqa tab/oynaga o'tsa (`visibilitychange` / track muted) real vaqtda o'qituvchi panelida qizil belgi + ogohlantirish chiqishi va `hodisalar` jadvaliga yozilishi
- [x] O'qituvchi panelida dars hodisalari jurnali yon paneli va o'quvchi ekranini kattalashtirib (spotlight) ko'rish imkoni
- [x] LiveKit simulcast / adaptive bitrate sozlamasi (5-15 o'quvchi panjarasida past sifat, kattalashtirilganda yuqori sifat) va internet uzilib qayta ulanganda xonaga avtomatik qaytish
- [x] Telefon va noutbuk brauzerlari uchun moslashuvchan interfeys — telefonda ekran ulashish cheklangan brauzerda aniq tushuntirish ko'rsatib kamera bilan ishlashni davom ettirish

## Qabul mezoni

- O'quvchi havolani ochganda avval kutish ekranini ko'radi va o'qituvchi "Qabul qilish" tugmasini bosmaguncha darsga kirmaydi
- O'quvchi boshqa tabga o'tganda yoki kamera/ekranni o'chirganda 2 soniya ichida o'qituvchi panelida o'sha o'quvchi qizil rangda belgilanadi va hodisa jurnalda vaqti bilan chiqadi
- Telefon brauzerida ham, noutbuk brauzerida ham darsga kirish va kuzatish xatosiz ishlaydi

## Hisobot

- 2026-12-29: S4 barcha 6 ta task bajarildi va `npm run build` xatosiz o'tdi (src/lib/supabase.ts, src/lib/livekit.ts, src/app/api/xonalar/[kod]/, src/components/oquvchi-xona.tsx, src/components/kuzatuv-paneli.tsx)

## Handoff

Keyingi: Jonli brauzerda S4 qabul mezonini (kutish ro'yxati, qoidabuzarlik detektori, spotlight va mobil rejim) tekshirish.
Keyin: SPRINT 5 (admin) — `/admin` paneli, o'qituvchi qo'shish/bloklash va haftalik statistika.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
