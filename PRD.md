# PRD — Onlayn Kuzatuv

## 1. G'oya bir jumlada

Onlayn dars va imtihon o'tadigan o'qituvchilar uchun o'quvchilarning dars yoki imtihon paytida boshqa manbalardan foydalanishini oldini olish muammosini hal qiladigan, noutbuk va telefonda ochilib guruhli dars o'tish, barcha o'quvchilarning kamerasi va noutbuk ekranini bitta panelda kuzatib turish hamda jarayonni video yozib olish imkonini beradigan platforma.

## 2. Muammo va auditoriya

- **Auditoriya:** Guruhli onlayn dars va imtihon o'tadigan o'qituvchilar (birinchi mijozlar — o'quv markazlari) hamda ularning 5-15 kishilik guruhlardagi o'quvchilari.
- **Muammo:** Onlayn dars va imtihon vaqtida o'quvchilar boshqa manbalardan (ko'chirish, boshqa sahifa va dasturlar) foydalanishini nazorat qilib bo'lmaydi. Hozir o'qituvchilar Telegram video qo'ng'iroq yoki ekranni bittalab ulashib ko'rishga majbur, lekin barcha o'quvchilarning kamerasi va ekranini bir vaqtda ko'rish hamda keyin tekshirish uchun video yozuv olish imkoni yo'q.
- **3 oylik muvaffaqiyat mezoni:** Haftasiga o'tkazilgan dars va imtihon sessiyalari soni.

## 3. Motor amal

> **Kuzatish (xona ochib nazorat qilish):** O'qituvchi dars/imtihon xonasi ochadi, o'quvchilar havola orqali kiradi va o'qituvchi barcha o'quvchilarning kamerasi hamda ekranini bitta panelda real vaqtda kuzatib turadi.

## 4. Rollar va huquqlar

| Rol | Ko'radi | Qila oladi |
|-----|---------|------------|
| **O'qituvchi** (xonada admin) | O'z xonalari ro'yxati, kutish ro'yxati, barcha o'quvchilarning kamerasi va ekrani (bitta panelda), qoidabuzarlik jurnali, o'z darslarining video yozuvlari | Email/telefon bilan kirish, xona ochish va havola ulashish, kutish ro'yxatidan o'quvchini qabul qilish/chiqarish, dars o'tish va o'z ekranini ulashish, video yozuvni boshlash/to'xtatish, videoni yuklab olish, xonani yopish |
| **O'quvchi** | Faqat o'qituvchini va o'qituvchi ulashgan ekranni (boshqa o'quvchilarning kamerasi va ekranini ko'rmaydi) | Ro'yxatdan o'tmasdan havola + ismi bilan kirish, kuzatuv va video yozuvga rozilik berish, kamera va ekranini ulashish, darsda qatnashish |
| **Texnik admin** (tizim egasi) | O'qituvchilar ro'yxati va umumiy sessiyalar holati | O'qituvchi akkauntlarini qo'shish va boshqarish |

## 5. Asosiy oqim

1. O'qituvchi tizimga kiradi va yangi dars/imtihon xonasi ochadi — noyob havola yaratiladi.
2. O'qituvchi havolani o'quvchilarga yuboradi.
3. O'quvchi havolani noutbuk yoki telefon brauzerida ochadi, ismini yozadi, kuzatuv va video yozuvga rozilik tugmasini bosadi hamda kamera va ekran ulashishga ruxsat beradi.
4. O'qituvchi kutish ro'yxatidan o'quvchini xonaga qabul qiladi.
5. Dars/imtihon boshlanadi: o'qituvchi dars o'tadi, barcha o'quvchilarning kamerasi va ekranini bitta panelda kuzatadi, video yozuvni yoqadi; o'quvchi kamera/ekranni o'chirsa yoki boshqa oynaga o'tsa o'qituvchiga qizil ogohlantirish chiqadi va jurnalga yoziladi.
6. Dars tugagach o'qituvchi xonani yopadi va yozilgan video 30 kunlik arxivga saqlanadi.

## 6. Funksiyalar (v1)

1. **Guruhli dars/imtihon xonasi va nazorat paneli:** 5-15 nafar o'quvchili xona ochish, kutish ro'yxatidan qabul qilish, noutbuk va telefonda kamera hamda ekran ulashish, o'qituvchi panelida barcha o'quvchilarni bir vaqtda ko'rish.
2. **Qoidabuzarlik ogohlantirishi va hodisalar jurnali:** O'quvchi kamerani/ekranni o'chirganda yoki boshqa oynaga o'tganda o'qituvchi panelida qizil belgi bilan ogohlantirish ko'rsatish va hodisani dars jurnaliga yozib borish.
3. **Video yozuv va 30 kunlik arxiv:** O'qituvchi ko'rib turgan dars panjarasini bitta video qilib yozib olish, 30 kungacha saqlash, sana va xona nomi bo'yicha topish hamda yuklab olish.

## 7. Ma'lumot modeli

- `oqituvchilar` — tizimga kiradigan va xona ochadigan o'qituvchilar ma'lumoti.
- `xonalar` — o'qituvchi ochgan dars/imtihon xonalari, havolasi va joriy holati.
- `ishtirokchilar` — xonaga ismi bilan kirgan o'quvchilar, rozilik holati va qabul qilinishi.
- `hodisalar` — dars paytida kamera/ekran o'chishi yoki boshqa oynaga o'tish haqidagi qoidabuzarlik jurnali.
- `yozuvlar` — yakunlangan darslarning 30 kun saqlanadigan video fayllari havolalari.

## 8. Qoidalar

- **Narx va to'lov:** V1 to'liq bepul. To'lov va obuna tizimi v2'ga qoldiriladi.
- **Rozilik va maxfiylik:** O'quvchi xonaga kirishdan oldin kamera, ekran kuzatuvi va video yozuvga rozilik tugmasini bosishi shart. Video yozuvlar, kamera/ekran tasviri va hodisalar jurnali faqat shu darsning o'qituvchisiga ko'rinadi.
- **Holatlar zanjiri (xona):** `yaratildi` -> `kutilmoqda` -> `faol` -> `yakunlandi` -> `yozuv_tayyor` (30 kundan keyin `muddati_otdi`).
- **Holatlar zanjiri (o'quvchi):** `kutishda` -> `qabul_qilindi` -> `chiqdi` (yoki `rad_etildi` / `chiqarildi`).
- **Nizo hal qilish:** Nizo chiqsa o'qituvchi saqlangan video yozuv va hodisalar jurnalini ko'rib o'zi qaror qiladi.
- **Zaxira kanal:** Yo'q — tizim ishlamay qolsa tiklanguncha kutiladi.

## 9. Platforma va sharoit

- **Platforma:** Veb-brauzer — noutbuk va telefonda hech narsa o'rnatmasdan ochiladi (kamera va ekran ulashish qurilma/brauzer imkoniyati darajasida).
- **Quruvchi:** Loyiha egasi o'zi, AI yordamida (dasturlashda yangi/o'rta daraja).
- **Kutilgan yuklama:** Birinchi yilda yuztagacha foydalanuvchi (bir nechta o'quv markazi, 5-15 kishilik guruhlar).
- **Byudjet:** Imkon qadar bepul (bepul tarif va limitlardan boshlash).
- **Tashqi xizmatlar:** Hozircha alohida integratsiya yo'q (faqat dars xonasi va video saqlash).

## 10. Ochiq savollar

- Grill bosqichida ochiq savol qolmadi.
- *Texnik aniqlashtirish (S1/S2da):* LiveKit Cloud va Cloudflare R2 bepul tariflarining amaldagi oylik limitlarini real 5-15 kishilik guruh sinovida tekshirish.

## 11. V1'ga kirmaydiganlar

- AI yordamida avtomatik ko'chirishni aniqlash (ko'z harakati, yuz tanish).
- To'lov va obuna tizimi (Payme/Click/tariflar).
- Alohida o'quv markazi admin paneli.
- Telefonga o'rnatiladigan alohida mobil ilova (App Store / Play Market).
- Telegram bot yoki SMS bildirishnoma integratsiyasi.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
