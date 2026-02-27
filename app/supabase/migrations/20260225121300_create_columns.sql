create table if not exists public.columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  position double precision not null,
  created_at timestamptz not null default now()
);
