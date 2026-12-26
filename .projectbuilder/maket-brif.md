# Maket brifi — Onlayn Kuzatuv

## Maqsad va platforma
Onlayn dars va imtihon o'tadigan o'qituvchilar uchun guruhli kuzatuv platformasi.
- **Platforma o'lchami:** Keng ekran (`1280px`, o'qituvchi paneli va noutbuk) + telefon ko'rinishi (`390px`, telefonli o'quvchi kirish va dars ekranlari).
- **Qoida:** Faqat quyidagi 6 ta ekran chiziladi, ortiqcha ekran (admin, login, sozlamalar) qo'shilmaydi. Rang, shrift va radius faqat `DESIGN.md`dan olinadi.

## Dizayn tizimi (DESIGN.md — Variant A: Sokin Akademiya)
- **Taassurot:** Sokin, ko'zni charchatmaydigan, ishonchli akademik kuzatuv muhiti. Miltillovchi qizil rang yo'q — faqat yumshoq ramka va qisqa nishon.
- **Ranglar:**
  - Fon: `#F8F9FA` | Sirt: `#FFFFFF` | Chegara: `1px solid #E5E7EB`
  - Asosiy matn: `#111827` | Ikkinchi matn: `#4B5563`
  - Asosiy tugma: `#1E3A5F` | Urg'u/ogohlantirish: `#B45309` | Muvaffaqiyat: `#15803D` | Xato: `#B91C1C`
- **Shriftlar:** Sarlavha `Plus Jakarta Sans`, matn `Inter` (`tabular-nums`).
- **Radius:** Tugma/input `6px`, karta/panel `8px`, modal `12px`.

## Ekranlar va o'tishlar (dizayn-tz.md)
1. **Xonalar ro'yxati (1280px):** Top bar (`Xonalar` / `Arxiv`), `"Yangi xona"` tugmasi, 4 ta sinov xonasi kartalari (nomi, `Dars`/`Imtihon`, holat, ishtirokchilar, `"Havolani nusxalash"`, `"Panelga kirish"`).
   - O'tish: `"Yangi xona"` → 2; `"Panelga kirish"` → 5; `"Arxiv"` → 6.
2. **Yangi xona yaratish (1280px):** Xona nomi, `Dars`/`Imtihon` tanlovi, `"Xona ochish"`, yaratilgach noyob havola + `"Havolani nusxalash"` + `"Kuzatuv panelini ochish"`.
   - O'tish: `"Bekor qilish"` → 1; `"Kuzatuv panelini ochish"` → 5.
3. **O'quvchi kirish va rozilik ekrani (1280px va 390px):** Xona nomi/turi, ism maydoni, kamera/ekran tekshiruvi (telefonda frontal kamera + oyna nazorati eslatmasi), rozilik checkbox, `"Xonaga kirish"` → kutish holati (`"O'qituvchi tasdig'i kutilmoqda..."`).
   - O'tish: qabul qilingach → 4.
4. **O'quvchi dars ekrani (1280px va 390px):** Faqat o'qituvchi kamerasi va ulashgan ekrani (boshqa o'quvchilar yo'q), tepada kuzatuv/yozuv indikatori, pastda o'z kamera/ekran holati va `"Darsdan chiqish"`.
   - O'tish: `"Darsdan chiqish"` → 3.
5. **O'qituvchi kuzatuv paneli (1280px):**
   - Top bar: guruh nomi, jonli taymer (`00:42:18`), `14/15 faol`, `Panjara`/`Ro'yxat` almashtirgich, `"Yozuvni boshlash/to'xtatish"`, `"Xonani yopish"`.
   - Tezkor filtrlar: `Barchasi (15)`, `Ogohlantirish bor (2)`, `Uzilganlar (1)`.
   - Asosiy panjara: o'quvchi kartochkalari (kamera + ekran tasviri, ism, internet holati, holat nishoni; e'tibor/uzilishda `2px` yumshoq ramka).
   - O'ng yon panel (`320px`): tanlangan o'quvchi batafsil ko'rinishi, Kutish ro'yxati (`Qabul qilish`/`Rad etish`), Hodisalar jurnali (`19:12 — Sardor boshqa oynaga o'tdi (18 soniya)`).
   - O'tish: `"Xonani yopish"` → 6; `"Xonalar"` → 1.
6. **Dars yakuni va yozuvlar arxivi (1280px):** Tasdiq banneri, sana/xona bo'yicha qidiruv, yozuvlar ro'yxati (`"Jurnalni ko'rish"`, `"Videoni yuklab olish"`).
   - O'tish: `"Xonalarga qaytish"` → 1.

## Soxta ma'lumotlar (4–5 namuna)
- Xonalar: `Matematika — 9-A guruh` (Imtihon, faol, 14/15), `IELTS Writing Mock` (Imtihon, kutilmoqda, 0/12), `Ingliz tili — B1 guruh` (Dars, faol, 9/10), `Fizika — Oraliq nazorat` (Imtihon, yakunlandi, 11/11).
- O'quvchilar: `Sardor Karimov` (Oynani almashtirdi · 18s), `Malika Rustamova` (Faol), `Jasur Toshmatov` (Uzildi), `Aziza Norova` (Faol), `Bekzod Alimov` (Faol).

## Holatlar (bitta misolda ko'rsatilsin)
- Bo'sh ro'yxat, yuklanmoqda (skelet) va xato (kamera/tarmoq xatosi) holatlarini almashtirib ko'rish imkoni.
