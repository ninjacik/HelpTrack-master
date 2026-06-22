create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'donatur', 'relawan', 'pelapor')),
  nama_lengkap text not null,
  nomor_hp text,
  kabupaten text,
  organisasi text,
  keahlian text,
  relawan_status text check (relawan_status in ('pending', 'active', 'rejected')),
  foto_ktp_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_role text := lower(coalesce(new.raw_user_meta_data->>'role', 'pelapor'));
begin
  if user_role not in ('admin', 'donatur', 'relawan', 'pelapor') then
    user_role := 'pelapor';
  end if;

  insert into public.profiles (
    id,
    role,
    nama_lengkap,
    relawan_status
  )
  values (
    new.id,
    user_role,
    coalesce(new.raw_user_meta_data->>'nama_lengkap', new.email),
    case when user_role = 'relawan' then 'pending' else null end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table if not exists public.laporan_bencana (
  id uuid primary key default gen_random_uuid(),
  kode text unique not null,
  dis_id text,
  reporter_id uuid references auth.users(id) on delete set null,
  reporter_nama text not null,
  reporter_peran text not null default 'pelapor',
  kabupaten text not null,
  kecamatan text not null,
  desa text not null,
  type text not null,
  waktu timestamptz not null,
  tingkat text not null check (tingkat in ('kuning', 'oranye', 'merah')),
  ppl integer not null default 0,
  anak integer not null default 0,
  lansia integer not null default 0,
  difabel integer not null default 0,
  bumil integer not null default 0,
  deskripsi text not null,
  needs text[] not null default '{}',
  dokumentasi text[] not null default '{}',
  akses text not null default 'normal',
  status text not null default 'BARU' check (status in ('BARU', 'DIREVIEW', 'DISETUJUI', 'DITOLAK')),
  admin_notes text not null default '',
  koordinator text not null default '',
  posko text not null default '',
  nama_resmi text not null default '',
  lat double precision,
  lng double precision,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.laporan_bencana enable row level security;

create policy "Authenticated users can read reports"
  on public.laporan_bencana
  for select
  to authenticated
  using (true);

create policy "Pelapor can create reports"
  on public.laporan_bencana
  for insert
  to authenticated
  with check (auth.uid() = reporter_id);

create policy "Authenticated users can update reports"
  on public.laporan_bencana
  for update
  to authenticated
  using (true)
  with check (true);

drop trigger if exists set_laporan_bencana_updated_at on public.laporan_bencana;
create trigger set_laporan_bencana_updated_at
before update on public.laporan_bencana
for each row execute function public.set_updated_at();

create table if not exists public.donasi (
  id uuid primary key default gen_random_uuid(),
  kode text unique not null,
  dis_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  nama text not null,
  type text not null check (type in ('dana', 'barang')),
  jumlah numeric,
  method text,
  items jsonb not null default '[]'::jsonb,
  total_items integer not null default 0,
  status text not null default 'menunggu_konfirmasi',
  waktu timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.donasi enable row level security;

create policy "Authenticated users can read donations"
  on public.donasi
  for select
  to authenticated
  using (true);

create policy "Authenticated users can create donations"
  on public.donasi
  for insert
  to authenticated
  with check (auth.uid() = user_id or user_id is null);

create policy "Authenticated users can update donations"
  on public.donasi
  for update
  to authenticated
  using (true)
  with check (true);

drop trigger if exists set_donasi_updated_at on public.donasi;
create trigger set_donasi_updated_at
before update on public.donasi
for each row execute function public.set_updated_at();
