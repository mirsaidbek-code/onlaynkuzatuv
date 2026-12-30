# DESIGN — Onlayn Kuzatuv

Bu fayl loyihaning doimiy dizayn tizimi. Har yangi ekran va komponent shu qoidalar
bilan quriladi. O'zgartirish — avval DECISIONS.md'ga sababi bilan yoziladi.

## Taassurot
Sokin, ko'zni charchatmaydigan va ishonchli akademik kuzatuv muhiti. Ranglar tejamkor: asosiy interfeys neytral, faqat diqqat talab qiladigan holatlarda (oyna almashuvi, kamera/ekran uzilishi) yumshoq va aniq urg'u rangi ishlatiladi.

## Ranglar
| Token | Hex | Vazifasi |
|-------|-----|----------|
| fon | #F8F9FA | asosiy sahifa foni |
| sirt | #FFFFFF | karta, jadval va yon panel foni |
| matn | #111827 | asosiy matn va sarlavhalar (kontrast ~16.8:1) |
| matn-ikkinchi | #4B5563 | izoh, vaqt belgilari va yordamchi matn (kontrast ~7.1:1) |
| asosiy | #1E3A5F | asosiy tugma, faol filtr va navigatsiya holati |
| urg'u | #B45309 | e'tibor/ogohlantirish (oyna almashuvi, yumshoq ramka va nishon) |
| muvaffaqiyat | #15803D | faol aloqa, qabul qilindi, yozuv saqlandi |
| xato | #B91C1C | jiddiy uzilish, kamera/ekran o'chishi, xato xabari (miltillashsiz) |
| chegara | #E5E7EB | 1px chiziq, karta va panel ajratgichi |

## Shriftlar
- Sarlavha: `Plus Jakarta Sans` (zaxira: `system-ui, sans-serif`)
- Matn: `Inter` (raqamlar va taymer uchun `font-variant-numeric: tabular-nums`; o'zbek lotin `o'` va `g'` to'g'ri chiqadi)
- O'lchamlar zinapoyasi (px):
  - `24px` (600) — sahifa sarlavhasi
  - `18px` (600) — bo'lim va yon panel sarlavhasi
  - `15px` (500) — karta nomi va tugma matni
  - `14px` (400) — asosiy matn, ro'yxat qatori, input
  - `12px` (500) — holat nishoni, taymer izohi, vaqt belgilari

## O'lchamlar
- Bo'shliq qadami: `4px` asosida (`4 / 8 / 12 / 16 / 24 / 32`)
- Burchak radiusi: kichik `6px` (tugma, input, nishon), o'rta `8px` (karta, o'quvchi oynasi, panel), katta `12px` (modal oyna)
- Soya: deyarli yo'q — ajratish `1px solid #E5E7EB` chegara orqali; faqat modal va faol yon panelda juda yengil soya (`0 4px 16px rgba(17, 24, 39, 0.08)`)
- Platforma: keng ekran `1280px` (o'qituvchi paneli va noutbuk) + telefon ko'rinishi `390px` (telefonli o'quvchi)

## Komponentlar
- **Tugma** — asosiy (`#1E3A5F` fon, `#FFFFFF` matn), ikkinchi darajali (`#FFFFFF` fon, `1px solid #E5E7EB`, `#111827` matn), xavfli/yopish (`#FFFFFF` fon, `#B91C1C` matn/chegara); holatlar: oddiy, hover (10% to'qroq), bosilgan, o'chirilgan (opacity 0.5), yuklanmoqda (spinner).
- **Input** — `#FFFFFF` fon, `1px solid #E5E7EB`, `6px` radius, balandlik `40px`; holatlar: oddiy, fokus (`#1E3A5F` chegara), xato (`#B91C1C` chegara + ostida qisqa xato matni), o'chirilgan (`#F3F4F6` fon).
- **Karta / O'quvchi kartochkasi (Student Tile)** — `#FFFFFF` sirt, `1px solid #E5E7EB`, `8px` radius. Ichida kamera/ekran tasviri, pastki satrda faqat zarur belgilar: ism-familiya, internet holati va holat nishoni (`Faol`, `Oynani almashtirdi`, `Uzildi`). Holat o'zgarganda yorqin miltillash o'rniga `2px` yumshoq `#B45309` yoki `#B91C1C` ramka va qisqa nishon chiqadi.
- **Ro'yxat qatori / Hodisalar tasmasi** — `1px` pastki chegara (`#E5E7EB`), chapda `tabular-nums` vaqt (`19:12`), o'rtada o'quvchi ismi va qisqa hodisa matni; bosilganda o'sha o'quvchining batafsil ko'rinishiga o'tadi.
- **Sarlavha va navigatsiya (Top Bar)** — balandlik `56px`, `#FFFFFF` fon, pastki chegara `#E5E7EB`. Kuzatuv panelida: guruh nomi, jonli taymer, faol o'quvchilar (`14/15 faol`), ko'rinish almashtirgich (`Panjara` / `Ro'yxat`), video yozuv tugmasi va `Xonani yopish`.
- **Tezkor filtrlar (Quick Filters)** — panjara tepasida ixcham tugmalar: `Barchasi (15)`, `Ogohlantirish bor (2)`, `Uzilganlar (1)`; faol filtr `#1E3A5F` fonda.
- **Yon panel (Right Inspector Drawer)** — kenglik `320px`, `#FFFFFF` fon, chap chegarasi `#E5E7EB`. Ichida 3 bo'lim: Tanlangan o'quvchi (katta tasvir + tezkor amal), Kutish ro'yxati (`Qabul qilish` / `Rad etish`), Hodisalar jurnali.
- **Holatlar** — bo'sh ro'yxat (markazda qisqa matn + 1 ta asosiy tugma), yuklanmoqda (och kulrang `#E5E7EB` skelet bloklar), xato (och qizil `#FEF2F2` fon, `#B91C1C` chegara va matn, "Qayta urinib ko'ring" tugmasi), muvaffaqiyat banneri (`#F0FDF4` fon, `#15803D` matn) va qisqa toast xabarnoma (`#111827` fon, oq matn).

## Ekran qoidalari
- Oldindan bashorat qilinadigan joylashuv: yuqori boshqaruv satri va yon panel dars davomida joyini o'zgartirmaydi.
- Har ekranda bitta asosiy amal (`#1E3A5F` tugma); qolgan amallar ikkinchi darajali ko'rinishda.
- Uzun tushuntirish o'rniga qisqa holat nomi, vaqt va raqamlar beriladi.
- **Kirish ekrani (`/kirish`):** markazlashtirilgan `420px` kenglikdagi `#FFFFFF` karta (`1px solid #E5E7EB`, `8px` radius), `#F8F9FA` fon, tepasida `Kirish` / `Ro'yxatdan o'tish` almashtirgichi, email/telefon + parol (+ ro'yxatdan o'tishda ism) `Input` maydonlari va bitta asosiy `#1E3A5F` tugma.
- **Texnik admin paneli (`/admin`):** tepada 3 ta statistika kartasi (`tabular-nums`: haftalik sessiyalar, faol o'qituvchilar, saqlangan videolar), pastda 2 ustunli tuzilma — chapda yangi o'qituvchi qo'shish kartasi (bitta `#1E3A5F` asosiy tugma), o'ngda qidiruv, tezkor holat filtrlari, parolni tiklash va bloklash/faollashtirish amallari bilan o'qituvchilar ro'yxati.

## Matn ohangi
- Sokin, aniq va rasmiy-do'stona; murojaat: **siz**; qisqa jumlalar.
- Misol: tugma `"Xona ochish"`, holat `"Oynani almashtirdi · 18 soniya"`, xato `"Internet uzildi. Qayta ulanilmoqda..."`.

## Maket
- Vosita: `prototip.html` (bitta fayl, tashqi kutubxonasiz, `1280px` + `390px`)
- Manzil: `prototip.html` (loyiha ildizida)

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
