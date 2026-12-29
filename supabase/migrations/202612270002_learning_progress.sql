create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter_id text not null check (char_length(chapter_id) between 1 and 80),
  subject text not null check (subject in ('Mathématiques', 'Physique-Chimie')),
  lesson_read boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);

create table if not exists public.flashcard_reviews (
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter_id text not null check (char_length(chapter_id) between 1 and 80),
  card_id text not null check (char_length(card_id) between 1 and 100),
  status text not null check (status in ('learning', 'mastered')),
  streak integer not null default 0 check (streak >= 0),
  next_review_at timestamptz not null default now(),
  last_reviewed_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create index if not exists flashcard_reviews_user_due_idx on public.flashcard_reviews(user_id, next_review_at asc);

create table if not exists public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter_id text not null check (char_length(chapter_id) between 1 and 80),
  exercise_id text not null check (char_length(exercise_id) between 1 and 100),
  is_correct boolean not null,
  attempt_text text check (attempt_text is null or char_length(attempt_text) <= 4000),
  hints_used integer not null default 0 check (hints_used >= 0),
  created_at timestamptz not null default now()
);
create index if not exists exercise_attempts_user_idx on public.exercise_attempts(user_id, created_at desc);

create trigger lesson_progress_set_updated_at before update on public.lesson_progress
  for each row execute function public.set_updated_at();

alter table public.lesson_progress enable row level security;
alter table public.flashcard_reviews enable row level security;
alter table public.exercise_attempts enable row level security;

create policy "Students read own lesson progress" on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create own lesson progress" on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Students update own lesson progress" on public.lesson_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Students read own flashcard reviews" on public.flashcard_reviews
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create own flashcard reviews" on public.flashcard_reviews
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Students update own flashcard reviews" on public.flashcard_reviews
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Students read own exercise attempts" on public.exercise_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students create own exercise attempts" on public.exercise_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);
