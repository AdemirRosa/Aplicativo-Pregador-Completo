-- Meu Púlpito: histórico e backup diário (migração para projeto já configurado)
-- Execute no Supabase > SQL Editor > New query.

create table if not exists public.user_backup_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,
  snapshot_reason text not null default 'Antes de alteração',
  created_at timestamptz not null default now()
);

create index if not exists user_backup_history_user_created_idx
  on public.user_backup_history (user_id, created_at desc);

alter table public.user_backup_history enable row level security;

drop policy if exists "Users can read their own backup history" on public.user_backup_history;
create policy "Users can read their own backup history"
  on public.user_backup_history for select
  to authenticated
  using (auth.uid() = user_id);

grant select on public.user_backup_history to authenticated;

create or replace function public.keep_user_backup_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.payload is distinct from new.payload then
    insert into public.user_backup_history (user_id, payload, snapshot_reason)
    values (old.user_id, old.payload, 'Antes de alteração');

    delete from public.user_backup_history
    where user_id = old.user_id
      and id not in (
        select id from public.user_backup_history
        where user_id = old.user_id
        order by created_at desc, id desc
        limit 30
      );
  end if;
  return new;
end;
$$;

drop trigger if exists user_backups_keep_history on public.user_backups;
create trigger user_backups_keep_history
before update on public.user_backups
for each row execute procedure public.keep_user_backup_history();

create or replace function public.create_daily_user_backup_snapshot()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  current_payload jsonb;
  last_snapshot timestamptz;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select payload into current_payload
  from public.user_backups
  where user_id = current_user_id;

  if current_payload is null then
    return;
  end if;

  select max(created_at) into last_snapshot
  from public.user_backup_history
  where user_id = current_user_id
    and snapshot_reason = 'Backup diário';

  if last_snapshot is null or last_snapshot < now() - interval '24 hours' then
    insert into public.user_backup_history (user_id, payload, snapshot_reason)
    values (current_user_id, current_payload, 'Backup diário');

    delete from public.user_backup_history
    where user_id = current_user_id
      and id not in (
        select id from public.user_backup_history
        where user_id = current_user_id
        order by created_at desc, id desc
        limit 30
      );
  end if;
end;
$$;

revoke all on function public.create_daily_user_backup_snapshot() from public;
grant execute on function public.create_daily_user_backup_snapshot() to authenticated;
