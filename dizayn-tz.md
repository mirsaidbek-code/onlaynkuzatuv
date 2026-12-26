# Dizayn-TZ — Onlayn Kuzatuv

**Platforma:** Veb-brauzer — keng ekran (1280px, o'qituvchi va noutbukli o'quvchi) + telefon ko'rinishi (390px, telefonli o'quvchi).

## 1. Xonalar ro'yxati (O'qituvchi bosh sahifasi)
**Vazifasi:** O'qituvchiga o'zining faol va yakunlangan dars/imtihon xonalarini ko'rsatish hamda yangi xona ochishga kirish nuqtasi berish.
**Elementlar:** Yuqori navigatsiya (Xonalar / Arxiv), "Yangi xona" asosiy tugmasi, xonalar ro'yxati kartalari (xona nomi, turi: Dars/Imtihon, holat nishoni: `kutilmoqda`/`faol`/`yakunlandi`, ishtirokchilar soni, havolani nusxalash tugmasi, "Panelga kirish" tugmasi).
**O'tishlar:** "Yangi xona" → Yangi xona yaratish; "Panelga kirish" → O'qituvchi kuzatuv paneli; "Arxiv" → Dars yakuni va yozuvlar arxivi

## 2. Yangi xona yaratish
**Vazifasi:** Dars yoki imtihon uchun yangi xona ochish va o'quvchilarga yuboriladigan noyob havolani yaratish.
**Elementlar:** Xona nomi maydoni, tur tanlovi (`Dars` / `Imtihon`), "Xona ochish" asosiy tugmasi; yaratilgach — noyob havola maydoni, "Havolani nusxalash" tugmasi va "Kuzatuv panelini ochish" tugmasi.
**O'tishlar:** "Bekor qilish" → Xonalar ro'yxati; "Kuzatuv panelini ochish" → O'qituvchi kuzatuv paneli

## 3. O'quvchi kirish va rozilik ekrani
**Vazifasi:** O'quvchini ro'yxatdan o'tmasdan havola orqali xonaga kiritish, kuzatuv va video yozuvga rozilik olish hamda kamera/ekran ruxsatini tekshirish.
**Elementlar:** Xona nomi va turi, ism kiritish maydoni, kamera/ekran tekshiruvi holati (noutbukda kamera + ekran ulashish; telefonda frontal kamera + oyna nazorati haqida eslatma), kuzatuv va video yozuvga majburiy rozilik belgilagichi, "Xonaga kirish" tugmasi, qabul qilinishini kutish holati ("O'qituvchi tasdig'i kutilmoqda...").
**O'tishlar:** "Xonaga kirish" (o'qituvchi qabul qilgach) → O'quvchi dars ekrani

## 4. O'quvchi dars ekrani
**Vazifasi:** Qabul qilingan o'quvchiga faqat o'qituvchini va o'qituvchi ulashgan ekranni ko'rsatish, boshqa o'quvchilarni yashirgan holda darsda qatnashishini ta'minlash.
**Elementlar:** O'qituvchi kamerasi va ulashgan ekrani oynasi, tepada kuzatuv va video yozuv faolligi indikatori, o'quvchining o'z kamera/ekran/mikrofon holat paneli, "Darsdan chiqish" tugmasi.
**O'tishlar:** "Darsdan chiqish" → O'quvchi kirish va rozilik ekrani (chiqish tasdig'i bilan)

## 5. O'qituvchi kuzatuv paneli
**Vazifasi:** Barcha o'quvchilarning kamerasi va ekranini bitta panjarada real vaqtda kuzatish, kutish ro'yxatini boshqarish, video yozish va qoidabuzarliklarni ko'rish.
**Elementlar:** Yuqori boshqaruv paneli (xona nomi, havolani nusxalash, o'qituvchi ekranini ulashish, "Yozuvni boshlash/to'xtatish" tugmasi, "Xonani yopish" tugmasi), asosiy kuzatuv panjarasi (har bir o'quvchi kartasida kamera + ekran tasviri, ismi, qoidabuzarlikda qizil chegara va ogohlantirish nishoni, kartani kattalashtirish va chiqarish amali), yig'iladigan yon panel (Kutish ro'yxati — "Qabul qilish" / "Rad etish" tugmalari; Hodisalar jurnali — vaqt, o'quvchi ismi va qoidabuzarlik turi).
**O'tishlar:** "Xonani yopish" → Dars yakuni va yozuvlar arxivi; "Xonalar" → Xonalar ro'yxati

## 6. Dars yakuni va yozuvlar arxivi
**Vazifasi:** Yakunlangan dars natijasini tasdiqlash hamda saqlangan video yozuvlar va hodisalar jurnallarini topib yuklab olish.
**Elementlar:** Dars yakunlangani va yozuv saqlangani haqida tasdiq banneri (xonani yopgandan keyin), sana va xona nomi bo'yicha qidiruv/filtr, yozuvlar ro'yxati (xona nomi, sana, davomiyligi, qoidabuzarliklar soni, muddat eslatmasi, "Jurnalni ko'rish" va "Videoni yuklab olish" tugmalari).
**O'tishlar:** "Xonalarga qaytish" → Xonalar ro'yxati

## Holatlar
- **Bo'sh ro'yxat:**
  - *Xonalar ro'yxati:* "Hali xona ochilmagan" matni va "Birinchi xonani ochish" tugmasi.
  - *O'qituvchi kuzatuv paneli:* panjara o'rnida "O'quvchilar kutilmoqda" xabari va havolani nusxalash tugmasi; kutish ro'yxati va hodisalar jurnalida qisqa bo'sh holat matni.
  - *Dars yakuni va yozuvlar arxivi:* "Hali saqlangan yozuvlar yo'q" xabari.
- **Yuklanmoqda:**
  - *Xonalar ro'yxati va Arxiv:* ro'yxat kartalari uchun skelet yuklanish (shimmer).
  - *O'quvchi kirish va Kuzatuv paneli:* kamera/ekranga ulanish va kutish ro'yxatida tasdiq kutish indikatori.
- **Xato:**
  - *O'quvchi kirish:* kamera yoki ekran ruxsati rad etilganda sabab va qayta ruxsat berish yo'riqnomasi; noto'g'ri yoki yopilgan xona havolasida "Xona topilmadi yoki yopilgan" xabari.
  - *O'qituvchi kuzatuv paneli:* internet uzilganda qayta ulanish banneri va video yozuv bo'lagini saqlashda xato ogohlantirishi.
  - *Yangi xona yaratish / Arxiv:* tarmoq xatosi va "Qayta urinib ko'ring" tugmasi.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
