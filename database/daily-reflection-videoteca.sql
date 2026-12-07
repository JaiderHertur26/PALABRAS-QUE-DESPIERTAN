-- Applied to the canonical PalabrasQueDespiertan project; safe to re-run.
create table if not exists public.daily_reflection_videos (
 reflection_date date primary key,
 title text not null check (char_length(title) between 1 and 160),
 bible_reference text not null check (char_length(bible_reference) between 1 and 120),
 liturgical_day text not null check (char_length(liturgical_day) between 1 and 250),
 reflection text not null check (char_length(reflection) between 1 and 5000),
 youtube_id text unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
 status text not null default 'draft' check (status in ('draft','published','hidden')),
 published_at timestamptz,
 updated_at timestamptz not null default now(),
 updated_by uuid references auth.users(id) on delete set null,
 check (status <> 'published' or (youtube_id is not null and published_at is not null))
);
alter table public.daily_reflection_videos enable row level security;
revoke all on table public.daily_reflection_videos from public, anon, authenticated;
grant select, insert, update on table public.daily_reflection_videos to service_role;
create index if not exists daily_reflection_videos_public_idx on public.daily_reflection_videos (reflection_date desc) where status='published';
