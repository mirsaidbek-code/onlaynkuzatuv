# ROADMAP — Onlayn Kuzatuv

## 1. Magistral

| Sprint | Savol | Natija (Onlayn Kuzatuv'da) |
|--------|-------|----------------------------|
| S1 — kesim | Ishlaydimi? | O'qituvchi xona ochadi, o'quvchi havola bilan kirib kamera va ekranini ulashadi, o'qituvchi bitta panelda ko'radi |
| S2 — xotira | Eslab qoladimi? | Xonalar, ishtirokchilar, hodisalar jurnali Supabase'da saqlanadi; dars videosi yozilib Cloudflare R2'ga yuklanadi va ro'yxatdan yuklab olinadi |
| S3 — auth | Kim kirdi? | O'qituvchi email/telefon bilan kiradi, o'quvchi esa rozilik va ismi bilan kutish ro'yxatiga tushadi; har o'qituvchi faqat o'z xonasi va videolarini ko'radi |
| S4 — chuqurlik | Haqiqiy hayotda chidaydimi? | Kutish ro'yxatidan qabul/chiqarish, kamera/ekran o'chganda yoki boshqa oynaga o'tganda qizil ogohlantirish + jurnal, sust internetda sifat moslashuvi va telefon ekraniga moslashuv ishlaydi |
| S5 — admin | Boshqarib bo'ladimi? | Tizim egasi admin paneli orqali o'qituvchi akkauntlarini kod yozmasdan qo'shadi, bloklaydi va sessiyalar statistikasini ko'radi |
| S6 — ishga-tushirish | Odamlar foydalana oladimi? | Vercel'da HTTPS/domen bilan ishga tushadi, 30 kunlik video avtomatik tozalanadi, xatolar monitoringi ulanadi va birinchi o'quv markazi bilan jonli sinov o'tkaziladi |

## 2. Tarmoqlar

- **Sust internetda moslashuvchan oqim (Adaptive Bitrate / Simulcast)** — 5-15 o'quvchi bir vaqtda kamera va ekran ulashganda asosiy ekran qotmasligi uchun kichik kataklarda past sifat, kattalashtirilganda yuqori sifat berish.
  *Sabab:* Blok 5'da eng katta xavf sifatida sust internetda 10-15 ta video+ekran oqimi qotib qolishi ko'rsatilgan.
- **30 kunlik video arxivni avtomatik tozalash** — muddati 30 kundan oshgan video yozuvlarni Cloudflare R2 va bazadan o'chirish.
  *Sabab:* Blok 3'da videolar 30 kungacha saqlanishi, Blok 6'da esa byudjet imkon qadar bepul bo'lishi aytilgan.
- **Telefon va noutbuk brauzer mosligi** — noutbukda to'liq kamera+ekran, telefonda brauzer imkoniyati darajasida uzluksiz ishlash.
  *Sabab:* Blok 3 va Blok 6'da noutbuk va telefonda hech narsa o'rnatmasdan brauzerda ochilishi belgilangan.

## 3. Kelajak (v2+)

- **To'lov va obuna tizimi** — o'quv markazlari va o'qituvchilar uchun oylik tariflar hamda Payme/Click integratsiyasi (Blok 4'da v2'ga qoldirilgan).
- **O'quv markazi admin paneli** — har markaz o'z o'qituvchilari va guruhlarini mustaqil boshqarishi (Blok 2 va 5'da v1'dan chiqarilgan).
- **AI yordamida avtomatik ko'chirishni aniqlash** — ko'z harakati, yuz tanish va ortiqcha ovozlarni avtomatik belgilash (Blok 5'da v1'ga kirmaydi deb belgilangan).
- **Telegram bildirishnomalar** — xona havolasini yuborish va dars hisobotini Telegram orqali olish (Blok 6'da hozircha yo'q).
- **Mobil ilova** — App Store va Play Market uchun alohida ilova (agar brauzerda ekran ulashish cheklovlari muammo tug'dirsa).

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
