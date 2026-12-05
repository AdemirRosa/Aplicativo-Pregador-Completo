-- Meu Púlpito: armazenamento privado de backup por usuário
-- Execute este arquivo no Supabase > SQL Editor > New query.

create table if not exists public.user_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_backups enable row level security;

drop policy if exists "Users can read their own backup" on public.user_backups;
create policy "Users can read their own backup"
  on public.user_backups for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own backup" on public.user_backups;
create policy "Users can insert their own backup"
  on public.user_backups for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own backup" on public.user_backups;
create policy "Users can update their own backup"
  on public.user_backups for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.user_backups to authenticated;

create or replace function public.set_user_backups_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_backups_updated_at on public.user_backups;
create trigger user_backups_updated_at
before update on public.user_backups
for each row execute procedure public.set_user_backups_updated_at();
