-- Onlayn Kuzatuv — SPRINT 2: to'liq ma'lumot modeli
-- S1 dagi xonalar jadvali va 4 ta sinov xonasi omon qoladi.

-- 1. O'qituvchilar jadvali
create table if not exists public.oqituvchilar (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  ism text not null,
  email text unique,
  telefon text unique,
  rol text not null default 'oqituvchi' check (rol in ('oqituvchi', 'admin')),
  faol boolean not null default true,
  yaratilgan_vaqt timestamptz not null default now()
);

-- 2. Xonalar jadvalini o'qituvchilar bilan bog'lash (S1 qatorlari buzilmaydi)
alter table public.xonalar
  add column if not exists oqituvchi_id uuid references public.oqituvchilar(id) on delete set null;

alter table public.xonalar
  add column if not exists yakunlangan_vaqt timestamptz;

create index if not exists idx_xonalar_oqituvchi_id on public.xonalar (oqituvchi_id);

-- 3. Ishtirokchilar jadvali
create table if not exists public.ishtirokchilar (
  id uuid primary key default gen_random_uuid(),
  xona_id uuid not null references public.xonalar(id) on delete cascade,
  ism text not null,
  livekit_identity text,
  rozilik_berdi boolean not null default false,
  holat text not null default 'kutishda' check (
    holat in ('kutishda', 'qabul_qilindi', 'chiqdi', 'rad_etildi', 'chiqarildi')
  ),
  qurilma_turi text not null default 'noutbuk' check (qurilma_turi in ('noutbuk', 'telefon')),
  kirgan_vaqt timestamptz not null default now(),
  chiqqan_vaqt timestamptz
);

create index if not exists idx_ishtirokchilar_xona_id on public.ishtirokchilar (xona_id);

-- 4. Qoidabuzarlik hodisalari jurnali
create table if not exists public.hodisalar (
  id uuid primary key default gen_random_uuid(),
  xona_id uuid not null references public.xonalar(id) on delete cascade,
  ishtirokchi_id uuid references public.ishtirokchilar(id) on delete set null,
  ishtirokchi_ismi text not null,
  turi text not null check (
    turi in ('kamera_ochdi', 'ekran_ochdi', 'oyna_almashdi', 'internet_uzildi', 'chiqarildi')
  ),
  tafsilot text,
  yaratilgan_vaqt timestamptz not null default now()
);

create index if not exists idx_hodisalar_xona_id on public.hodisalar (xona_id);
create index if not exists idx_hodisalar_vaqt on public.hodisalar (yaratilgan_vaqt desc);

-- 5. Video yozuvlar jadvali (30 kunlik amal qilish muddati bilan)
create table if not exists public.yozuvlar (
  id uuid primary key default gen_random_uuid(),
  xona_id uuid not null references public.xonalar(id) on delete cascade,
  fayl_kaliti text not null unique,
  fayl_nomi text not null,
  hajm_bayt bigint not null default 0,
  davomiylik_soniya integer not null default 0,
  mime_turi text not null default 'video/webm',
  holat text not null default 'tayyor' check (
    holat in ('yuklanmoqda', 'tayyor', 'muddati_otdi', 'xato')
  ),
  yaratilgan_vaqt timestamptz not null default now(),
  muddati_tugash_vaqti timestamptz not null default (now() + interval '30 days')
);

create index if not exists idx_yozuvlar_xona_id on public.yozuvlar (xona_id);
create index if not exists idx_yozuvlar_yaratilgan_vaqt on public.yozuvlar (yaratilgan_vaqt desc);
create index if not exists idx_yozuvlar_muddati on public.yozuvlar (muddati_tugash_vaqti);

-- Sinov o'qituvchi (idempotent)
insert into public.oqituvchilar (ism, email, rol)
values ('Demo O''qituvchi', 'oqituvchi@onlaynkuzatuv.uz', 'oqituvchi')
on conflict (email) do nothing;
