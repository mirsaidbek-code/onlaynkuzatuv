# CRITIC — Onlayn Kuzatuv

## Raund: 2026-12-26

**Panel:** 6 doimiy + 🎭 CTO / arxitektor (5-15 o'quvchi real-time kamera/ekran, mobil brauzer cheklovlari va video yozuvni bepul tarifda ko'tarish texnik jihatdan og'ir bo'lgani uchun)

### Yopilgan e'tirozlar
- **Bozor farqi (Zoom/Discord'dan ustunlik)** -> Shunchaki video qo'ng'iroq emas, avtomatik qoidabuzarlik ogohlantirishi, davomat/tab-switch jurnali va ota-onalarga ishonch sotadigan Vertical SaaS ta'lim paneli.
- **Operatsion yuk va uzilishlar** -> Kirishdan oldin avtomatik Pre-flight check (kamera/mikrofon/internet tekshiruvi), uzilishda local cache va zaxira kanalga o'tish (fallback) rejasi.
- **Voyaga yetmaganlar videosi bo'yicha javobgarlik** -> O'quv markazi (Data Controller) ota-ona bilan shartnomada rozilik oladi, platforma (Data Processor); video saqlash muddati 7 kunga qisqartiriladi va kirishda ota-ona roziligi ogohlantirishi qo'yiladi.
- **Mobil Safari ekran ulashish cheklovi va 1,5 soatlik video yo'qolishi** -> To'liq ekran nazorati noutbuk brauzerida, telefonda Page Visibility API + frontal kamera; `MediaRecorder.start(timeslice)` bilan har 5-10 soniyada bo'laklab (chunking) saqlash/yuklash.

### Ochiq xavflar
- **Tasdiqlangan birinchi mijozlar (pilot guruh) hali yo'q** — S1'dan oldin yoki S1 bilan parallel: 1 haftada 10 ta o'quv markazi/o'qituvchi bilan suhbat va 2-3 ta pilot guruh kelishuvi olish.
- **V2 narx va to'lashga tayyorlik tekshirilmagan** — Customer Discovery suhbatlarida o'quv markazlari oylik obunaga qancha to'lashini aniqlash.
- **PRD'dagi ayrim bandlar critic qarorlariga moslab yangilanishi kerak** — S1'dan oldin: va'dani yumshatish ("qiyinlashtirish va fosh qilish"), video saqlash muddatini 30 kundan 7 kunga tushirish, Pre-flight check va telefon rejimini aniqlashtirish.

### Ovozlar
| Ekspert | Ovoz | Sabab |
|---------|------|-------|
| 🔍 Bozor tahlilchisi | ✅ GO | Vertical SaaS va avtomatik ogohlantirish farqi aniq va mahalliy bozorga mos |
| 💰 VC tanqidchi | ⚠️ SHARTLI | 360p/480p va cheklangan saqlash xarajatlarni pasaytiradi, lekin v2 narxi suhbatda tasdiqlanmagan |
| 😈 Advokat dyavola | ⚠️ SHARTLI | Va'da to'g'rilandi, lekin Side-cam v2'da qolishi va PRD bandlari yangilanishi shart |
| 📣 O'sish marketologi | ⚠️ SHARTLI | Customer Discovery rejasi yaxshi, lekin qo'lda hali bitta ham tasdiqlangan pilot markaz yo'q |
| ⚙️ Operatsion direktor | ✅ GO | Pre-flight check, local cache va zaxira rejasi yakka operatsion xavfni yopdi |
| ⚖️ Yurist-riskchi | ✅ GO | Data Controller/Processor ajratilishi va 7 kunlik saqlash huquqiy xavfni pasaytirdi |
| 🎭 CTO / arxitektor | ✅ GO | Telefon rejimi cheklovini tan olish va MediaRecorder chunking texnik xavflarni yopdi |

### Qaror
**GO** — 4 GO · 3 SHARTLI · 0 NO-GO. Loyiha qurishga tayyor; 3 ta shart (10 ta o'quv markazi bilan suhbat + 2-3 pilot kelishuvi, narxni tekshirish va PRD'dagi 7 kunlik saqlash/va'da bandlarini yangilash) S1 bilan parallel bajarilishi tavsiya etiladi.

### Keyingi qadamlar
1. Hujjat emas, jonli tekshiruv: 1 haftada 10 ta o'quv markazi/o'qituvchi bilan suhbat o'tkazib, 2-3 ta pilot guruh kelishuvi va v2 narx mo'ljalini olish.
2. S1'dan oldin: `PRD.md`dagi video saqlash muddatini 7 kunga, telefon rejimini Page Visibility + kameraga va va'dani "ko'chirishni qiyinlashtirish va fosh qilish"ga yangilash.
3. S2'da: `MediaRecorder.start(timeslice)` bo'laklab yuklash (chunking) va 360p/480p (10-15 FPS) trafik tejash sozlamasini kiritish.
4. S4'da: darsdan oldingi avtomatik Pre-flight check (kamera/mikrofon/internet tekshiruvi) va uzilishda local cache qo'shish.

---

*Onlayn Kuzatuv · projectbuilder plugin bilan yaratilgan*
