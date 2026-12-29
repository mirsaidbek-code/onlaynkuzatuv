-- Onlayn Kuzatuv — SPRINT 3: Auth, RLS (Row Level Security) va o'quvchi rozilik vaqti

-- 1. Ishtirokchilar jadvaliga rozilik vaqti ustunini qo'shish
alter table public.ishtirokchilar
  add column if not exists rozilik_vaqti timestamptz;

-- 2. Joriy autentifikatsiya qilingan o'qituvchi ID sini qaytaruvchi yordamchi funksiya
create or replace function public.joriy_oqituvchi_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.oqituvchilar
  where auth_user_id = auth.uid()
    and faol = true
  limit 1;
$$;

-- 3. Joriy foydalanuvchi texnik admin ekanligini tekshiruvchi yordamchi funksiya
create or replace function public.joriy_foydalanuvchi_adminmi()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.oqituvchilar
    where auth_user_id = auth.uid()
      and rol = 'admin'
      and faol = true
  );
$$;

-- 4. Barcha jadvallarda RLS ni yoqish
alter table public.oqituvchilar enable row level security;
alter table public.xonalar enable row level security;
alter table public.ishtirokchilar enable row level security;
alter table public.hodisalar enable row level security;
alter table public.yozuvlar enable row level security;

-- 5. oqituvchilar jadvali qoidalari
drop policy if exists "oqituvchilar_ozini_korish" on public.oqituvchilar;
create policy "oqituvchilar_ozini_korish"
  on public.oqituvchilar
  for select
  to authenticated
  using (auth_user_id = auth.uid() or public.joriy_foydalanuvchi_adminmi());

drop policy if exists "oqituvchilar_admin_boshqaruv" on public.oqituvchilar;
create policy "oqituvchilar_admin_boshqaruv"
  on public.oqituvchilar
  for all
  to authenticated
  using (public.joriy_foydalanuvchi_adminmi())
  with check (public.joriy_foydalanuvchi_adminmi());

-- 6. xonalar jadvali qoidalari — o'qituvchi faqat o'z xonalarini ko'radi va boshqaradi
drop policy if exists "xonalar_oziniki_korish" on public.xonalar;
create policy "xonalar_oziniki_korish"
  on public.xonalar
  for select
  to authenticated
  using (
    oqituvchi_id = public.joriy_oqituvchi_id()
    or public.joriy_foydalanuvchi_adminmi()
  );

drop policy if exists "xonalar_oziniki_yaratish" on public.xonalar;
create policy "xonalar_oziniki_yaratish"
  on public.xonalar
  for insert
  to authenticated
  with check (oqituvchi_id = public.joriy_oqituvchi_id());

drop policy if exists "xonalar_oziniki_yangilash" on public.xonalar;
create policy "xonalar_oziniki_yangilash"
  on public.xonalar
  for update
  to authenticated
  using (
    oqituvchi_id = public.joriy_oqituvchi_id()
    or public.joriy_foydalanuvchi_adminmi()
  )
  with check (
    oqituvchi_id = public.joriy_oqituvchi_id()
    or public.joriy_foydalanuvchi_adminmi()
  );

drop policy if exists "xonalar_oziniki_ochirish" on public.xonalar;
create policy "xonalar_oziniki_ochirish"
  on public.xonalar
  for delete
  to authenticated
  using (
    oqituvchi_id = public.joriy_oqituvchi_id()
    or public.joriy_foydalanuvchi_adminmi()
  );

-- 7. ishtirokchilar jadvali qoidalari — o'qituvchi faqat o'z xonasidagi o'quvchilarni ko'radi
drop policy if exists "ishtirokchilar_oz_xonasi" on public.ishtirokchilar;
create policy "ishtirokchilar_oz_xonasi"
  on public.ishtirokchilar
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.xonalar x
      where x.id = ishtirokchilar.xona_id
        and (
          x.oqituvchi_id = public.joriy_oqituvchi_id()
          or public.joriy_foydalanuvchi_adminmi()
        )
    )
  )
  with check (
    exists (
      select 1
      from public.xonalar x
      where x.id = ishtirokchilar.xona_id
        and (
          x.oqituvchi_id = public.joriy_oqituvchi_id()
          or public.joriy_foydalanuvchi_adminmi()
        )
    )
  );

-- 8. hodisalar jadvali qoidalari — o'qituvchi faqat o'z xonasi hodisalarini ko'radi
drop policy if exists "hodisalar_oz_xonasi" on public.hodisalar;
create policy "hodisalar_oz_xonasi"
  on public.hodisalar
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.xonalar x
      where x.id = hodisalar.xona_id
        and (
          x.oqituvchi_id = public.joriy_oqituvchi_id()
          or public.joriy_foydalanuvchi_adminmi()
        )
    )
  )
  with check (
    exists (
      select 1
      from public.xonalar x
      where x.id = hodisalar.xona_id
        and (
          x.oqituvchi_id = public.joriy_oqituvchi_id()
          or public.joriy_foydalanuvchi_adminmi()
        )
    )
  );

-- 9. yozuvlar jadvali qoidalari — o'qituvchi faqat o'z xonasi video yozuvlarini ko'radi
drop policy if exists "yozuvlar_oz_xonasi" on public.yozuvlar;
create policy "yozuvlar_oz_xonasi"
  on public.yozuvlar
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.xonalar x
      where x.id = yozuvlar.xona_id
        and (
          x.oqituvchi_id = public.joriy_oqituvchi_id()
          or public.joriy_foydalanuvchi_adminmi()
        )
    )
  )
  with check (
    exists (
      select 1
      from public.xonalar x
      where x.id = yozuvlar.xona_id
        and (
          x.oqituvchi_id = public.joriy_oqituvchi_id()
          or public.joriy_foydalanuvchi_adminmi()
        )
    )
  );
