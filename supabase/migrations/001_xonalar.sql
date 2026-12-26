-- Onlayn Kuzatuv — SPRINT 1: xonalar jadvali va 4 ta sinov xonasi (seed)

create table if not exists public.xonalar (
  id uuid primary key default gen_random_uuid(),
  nomi text not null,
  turi text not null check (turi in ('dars', 'imtihon')),
  kod text not null unique,
  holat text not null default 'kutilmoqda' check (
    holat in (
      'yaratildi',
      'kutilmoqda',
      'faol',
      'yakunlandi',
      'yozuv_tayyor',
      'muddati_otdi'
    )
  ),
  yaratilgan_vaqt timestamptz not null default now()
);

create index if not exists idx_xonalar_kod on public.xonalar (kod);

-- 4 ta sinov xonasi (seed)
insert into public.xonalar (nomi, turi, kod, holat)
values
  ('Matematika — 9-sinf guruhi', 'dars', 'mat-901a', 'faol'),
  ('Ingliz tili — IELTS Writing imtihoni', 'imtihon', 'iel-204b', 'kutilmoqda'),
  ('Fizika — Mexanika bo''yicha nazorat ishi', 'imtihon', 'fiz-318c', 'kutilmoqda'),
  ('Frontend asoslari — 4-guruh amaliyot', 'dars', 'frt-412d', 'yakunlandi')
on conflict (kod) do nothing;
