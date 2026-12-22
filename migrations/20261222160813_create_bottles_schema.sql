-- create bottles schema
-- Access model: the browser never talks to the Data API. Every read and write goes
-- through Next.js route handlers (/api/*), which connect as amplify_admin via db-js.
-- So each table enables RLS and grants nothing to anon/authenticated: the Data API
-- cannot reach these rows at all.

create table public.bottles (
  id              uuid primary key default gen_random_uuid(),
  sender_hash     text not null,
  body            text not null check (char_length(body) between 1 and 500),
  lang            text,
  origin_tz       text not null,
  origin_city     text not null,
  origin_country  text not null,
  origin_lat      double precision not null,
  origin_lng      double precision not null,
  status          text not null default 'drifting'
                  check (status in ('drifting', 'held', 'retired')),
  retired_reason  text check (retired_reason in ('sunk', 'hidden')),
  held_by         text,
  held_at         timestamptz,
  arrives_at      timestamptz not null,
  hop_count       int not null default 0,
  is_lighthouse   boolean not null default false,
  hidden          boolean not null default false,
  lighthouse_replied boolean not null default false,
  created_at      timestamptz not null default now()
);

create index bottles_pickup_idx on public.bottles (status, arrives_at) where hidden = false;
create index bottles_sender_idx on public.bottles (sender_hash, created_at desc);
alter table public.bottles enable row level security;

create table public.hops (
  id          bigint generated always as identity primary key,
  bottle_id   uuid not null references public.bottles (id) on delete cascade,
  reader_hash text not null,
  city        text not null,
  country     text not null,
  lat         double precision not null,
  lng         double precision not null,
  action      text check (action in ('replied', 'threw_back')),
  note        text check (note is null or char_length(note) <= 100),
  read_at     timestamptz not null default now(),
  acted_at    timestamptz,
  unique (bottle_id, reader_hash)
);

create index hops_reader_idx on public.hops (reader_hash, read_at desc);
create index hops_recent_idx on public.hops (read_at desc);
alter table public.hops enable row level security;

create table public.replies (
  id          uuid primary key default gen_random_uuid(),
  bottle_id   uuid not null references public.bottles (id) on delete cascade,
  reader_hash text,                       -- null for the lighthouse keeper (AI)
  author_kind text not null default 'human' check (author_kind in ('human', 'lighthouse')),
  city        text,
  country     text,
  body        text not null check (char_length(body) between 1 and 500),
  arrives_at  timestamptz not null,
  seen        boolean not null default false,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);

create index replies_bottle_idx on public.replies (bottle_id, arrives_at);
alter table public.replies enable row level security;

create table public.reports (
  id            bigint generated always as identity primary key,
  target_type   text not null check (target_type in ('bottle', 'reply')),
  target_id     uuid not null,
  reporter_hash text not null,
  reason        text,
  created_at    timestamptz not null default now(),
  unique (target_type, target_id, reporter_hash)
);

alter table public.reports enable row level security;
