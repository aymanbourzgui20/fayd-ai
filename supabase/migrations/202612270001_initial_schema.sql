create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  educational_level text not null default '2BAC' check (educational_level = '2BAC'),
  track text not null check (track in ('PC', 'SM')),
  preferred_language text not null default 'fr' check (preferred_language in ('fr', 'ar', 'darija')),
  learning_goal text check (learning_goal is null or char_length(learning_goal) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Nouvelle séance' check (char_length(title) between 1 and 120),
  subject text not null check (subject in ('Mathématiques', 'Physique-Chimie')),
  chapter text check (chapter is null or char_length(chapter) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index conversations_user_updated_idx on public.conversations(user_id, updated_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 20000),
  reply_to_message_id uuid references public.messages(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint messages_parent_role_check check ((role = 'user' and reply_to_message_id is null) or role = 'assistant')
);
create index messages_conversation_created_idx on public.messages(conversation_id, created_at asc);
create unique index messages_one_reply_per_user_message on public.messages(reply_to_message_id) where reply_to_message_id is not null;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger conversations_set_updated_at before update on public.conversations for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "Students read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Students create own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Students update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Students read own conversations" on public.conversations for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create own conversations" on public.conversations for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Students update own conversations" on public.conversations for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Students delete own conversations" on public.conversations for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Students read own messages" on public.messages for select to authenticated using (
  (select auth.uid()) = user_id and exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid()))
);
create policy "Students create own messages" on public.messages for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid()))
);
