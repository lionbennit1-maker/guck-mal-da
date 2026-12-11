-- Guck mal da! – Datenbank (im Supabase SQL-Editor ausführen)
-- Datensparsam: kein Name des Kindes, keine Standorte, nur Spielstand.
-- Anmeldung: anonyme Supabase-Anmeldung (Authentication > Providers > Anonymous aktivieren).

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  stork_name text not null default 'Storch',
  feathers int not null default 0,
  outfit text not null default 'keins',
  owned_outfits text[] not null default '{keins}',
  owned_games text[] not null default '{}',
  city text not null default 'kiel',
  updated_at timestamptz not null default now()
);

create table if not exists public.discoveries (
  user_id uuid not null references auth.users(id) on delete cascade,
  sight_id text not null,
  city_id text not null,
  quiz_correct int not null default 0,
  found_at timestamptz not null default now(),
  primary key (user_id, sight_id)
);

alter table public.profiles enable row level security;
alter table public.discoveries enable row level security;

create policy "eigenes Profil" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "eigene Funde" on public.discoveries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
