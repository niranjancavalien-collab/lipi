-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.wishes (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.reactions (
  verse_id text not null,
  emoji text not null,
  count integer not null default 0,
  primary key (verse_id, emoji)
);

-- Only the server (service role key) touches these tables.
alter table public.wishes enable row level security;
alter table public.reactions enable row level security;

create or replace function public.bump_reaction(v text, e text, d integer)
returns void language sql security definer set search_path = public as $$
  insert into reactions (verse_id, emoji, count) values (v, e, greatest(d, 0))
  on conflict (verse_id, emoji) do update set count = greatest(reactions.count + d, 0);
$$;
revoke all on function public.bump_reaction(text, text, integer) from public, anon, authenticated;

-- Public bucket for poster images (read by WhatsApp previews and the wish page).
insert into storage.buckets (id, name, public) values ('posters', 'posters', true)
on conflict (id) do nothing;

-- Wish web pages (public/page.html): the page settings, plus up to 6 photos in the 'photos' bucket at <id>/<n>.jpg.
create table if not exists public.wish_pages (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.wish_pages enable row level security;

insert into storage.buckets (id, name, public) values ('photos', 'photos', true)
on conflict (id) do nothing;
