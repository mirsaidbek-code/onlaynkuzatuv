# Ishga tushirish (Production Deploy) va Sinov Cheklisti

## 1. Vercel'ga deploy va muhit o'zgaruvchilari

Vercel Project Settings -> **Environment Variables** bo'limiga quyidagilarni kiriting (Production va Preview uchun):

| O'zgaruvchi | Vazifasi |
|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase loyiha URL'i (`https://....supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public kaliti |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role kaliti (admin va cron uchun) |
| `NEXT_PUBLIC_LIVEKIT_URL` | LiveKit Cloud WebSocket manzili (`wss://....livekit.cloud`) |
| `LIVEKIT_API_KEY` | LiveKit API kaliti |
| `LIVEKIT_API_SECRET` | LiveKit API maxfiy kaliti |
| `R2_ACCOUNT_ID` | Cloudflare hisob ID'si |
| `R2_ACCESS_KEY_ID` | R2 API token access key |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret key |
| `R2_BUCKET_NAME` | R2 bucket nomi (masalan: `onlayn-kuzatuv-yozuvlar`) |
| `CRON_SECRET` | Kamida 32 belgili tasodifiy kalit (Vercel Cron himoyasi uchun) |

### Cloudflare R2 CORS sozlamasi (video yuklash uchun majburiy)
R2 Bucket -> **Settings -> CORS Policy**:
```json
[
  {
    "AllowedOrigins": ["https://sizning-domeningiz.vercel.app"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["Content-Type"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

## 2. 30 kunlik video tozalash (Vercel Cron)

- `vercel.json` har kuni **03:00 Toshkent vaqti**da (`0 22 * * *` UTC) `/api/cron/yozuv-tozalash` endpointini chaqiradi.
- Deploydan so'ng **Vercel -> Settings -> Crons** bo'limida jadval ko'rinishini tekshiring.
- Qo'lda sinash:
  ```bash
  curl -H "Authorization: Bearer <CRON_SECRET>" https://sizning-domeningiz.vercel.app/api/cron/yozuv-tozalash
  ```

## 3. Monitoring va Supabase baza zaxira nusxasi (Backup)

- **Sog'liq tekshiruvi:** `GET https://sizning-domeningiz.vercel.app/api/health` — Supabase ping, LiveKit, R2 va Cron holatini qaytaradi (`200 OK`).
- **Xatolar logi:** LiveKit ulanish xatolari, R2 video yuklash xatolari va sahifa xatolari `/api/diagnostika/xato` orqali **Vercel Logs** ga JSON formatda yoziladi (`turi: "klient_diagnostika_xato"`).
- **Supabase zaxira nusxasi:**
  - Supabase Dashboard -> **Database -> Backups** bo'limini tekshiring.
  - Bepul (Free) tarifda avtomatik kunlik backup yoqilmagan bo'lsa, har hafta `pg_dump` yoki Supabase CLI (`supabase db dump -f backup.sql`) orqali qo'lda zaxira oling; Pro tarifda kunlik avtomatik backup yoqilganini tasdiqlang.

## 4. 5-15 kishilik real sinov darsi cheklisti

1. HTTPS domenda `/api/health` -> barcha xizmatlar `sozlangan: true`, `supabase.holat: "ulangan"`.
2. `/admin` orqali birinchi o'quv markazi o'qituvchilarini qo'shish va `/kirish` bilan kirishni sinash.
3. 5-15 nafar ishtirokchi (noutbuk Chrome/Edge + Android/iOS telefon aralash):
   - O'quvchilar rozilik berib kutish ro'yxatiga tushadi -> o'qituvchi qabul qiladi.
   - Barcha noutbuklarda kamera + ekran, telefonlarda frontal kamera qotmasdan ko'rinadi.
   - Bitta o'quvchi boshqa tabga o'tganda va kamerani o'chirganda qizil ramka + hodisalar jurnali darhol ishlaydi.
   - Video yozuv boshlanib to'xtatiladi -> R2 ga yuklanadi -> `/arxiv` dan yuklab olinadi.
4. Sinovdan so'ng **LiveKit Cloud -> Usage** va **Cloudflare R2 -> Metrics** bo'limida bepul tarif sarfini qayd eting.
5. Bazada bitta sinov yozuvining `muddati_tugash_vaqti` ni o'tgan sanaga o'zgartirib `/api/cron/yozuv-tozalash` ni chaqiring — R2'dan o'chishi va `muddati_otdi` bo'lishini tasdiqlang.
