create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references public.columns (id) on delete cascade,
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 255),
  description text not null default '',
  due_date timestamptz,
  position double precision not null,
  created_at timestamptz not null default now(),
  created_by uuid not null references auth.users (id) on delete restrict
);
