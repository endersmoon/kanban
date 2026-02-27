create table if not exists public.card_members (
  card_id uuid not null references public.cards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (card_id, user_id)
);
