# SPRINT 3 — auth

**Maqsad:** O'qituvchi email/telefon bilan tizimga kirsin, o'quvchi esa rozilik va ismi bilan kirsin, har o'qituvchi faqat o'z xonalari va videolarini ko'rsin.

**Savol:** Kim kirdi?

## Tasklar

- [ ] Supabase Auth orqali o'qituvchi kirish sahifasini (`/kirish`) va sessiya saqlanishini sozlash (ochiq ro'yxatdan o'tish yopiq — o'qituvchini admin qo'shadi)
- [ ] Supabase RLS (Row Level Security) qoidalarini yoqish — o'qituvchi faqat o'zi yaratgan xonalar, hodisalar jurnali va video yozuvlarni ko'ra olsin
- [ ] Himoyalangan sahifalar va API yo'llarini (xona yaratish, o'qituvchi paneli, video yuklab olish) auth middleware bilan yopish
- [ ] O'quvchi kirish oynasiga "Kamera, ekran kuzatiladi va video yoziladi" rozilik katakchasini majburiy qilish va rozilik vaqtini `ishtirokchilar` jadvaliga yozish
- [ ] LiveKit token API'sida rol tekshiruvini qo'shish — o'quvchi tokeni faqat o'qituvchi oqimini ko'ra olsin, boshqa o'quvchilarning oqimini ololmasin

## Qabul mezoni

- Tizimga kirmagan odam `/panel` yoki xona yaratish sahifasiga o'tsa `/kirish` sahifasiga yo'naltiriladi
- Bitta o'qituvchi boshqa o'qituvchining xonasi, hodisalar jurnali yoki video yozuvini ko'ra olmaydi va yuklab ololmaydi
- O'quvchi rozilik katakchasini belgilamasdan xonaga kira olmaydi

## Hisobot

<!-- reporter to'ldiradi -->

## Handoff

<!-- reporter to'ldiradi -->

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
