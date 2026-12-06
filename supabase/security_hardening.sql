-- Meu Púlpito: reforço de acesso aos backups após aprovação/suspensão
-- Revise este arquivo e execute no Supabase > SQL Editor somente no projeto correto.
-- Não apaga usuários, solicitações ou backups existentes.
-- Usuários suspensos deixam de acessar backups e histórico pela API; reativação restaura o acesso.

begin;

-- Backups: somente o próprio usuário aprovado ou o administrador pode ler/gravar.
drop policy if exists "Users can read their own backup" on public.user_backups;
create policy "Approved users can read their own backup"
  on public.user_backups for select
  to authenticated
  using (
    auth.uid() = user_id
    and (
      lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com'
      or coalesce((
        select ar.status
        from public.access_requests ar
        where lower(ar.email) = lower(coalesce(auth.jwt() ->> 'email',''))
        order by ar.created_at desc, ar.id desc
        limit 1
      ), '') = 'approved'
    )
  );

drop policy if exists "Users can insert their own backup" on public.user_backups;
create policy "Approved users can insert their own backup"
  on public.user_backups for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and (
      lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com'
      or coalesce((
        select ar.status
        from public.access_requests ar
        where lower(ar.email) = lower(coalesce(auth.jwt() ->> 'email',''))
        order by ar.created_at desc, ar.id desc
        limit 1
      ), '') = 'approved'
    )
  );

drop policy if exists "Users can update their own backup" on public.user_backups;
create policy "Approved users can update their own backup"
  on public.user_backups for update
  to authenticated
  using (
    auth.uid() = user_id
    and (
      lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com'
      or coalesce((
        select ar.status
        from public.access_requests ar
        where lower(ar.email) = lower(coalesce(auth.jwt() ->> 'email',''))
        order by ar.created_at desc, ar.id desc
        limit 1
      ), '') = 'approved'
    )
  )
  with check (
    auth.uid() = user_id
    and (
      lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com'
      or coalesce((
        select ar.status
        from public.access_requests ar
        where lower(ar.email) = lower(coalesce(auth.jwt() ->> 'email',''))
        order by ar.created_at desc, ar.id desc
        limit 1
      ), '') = 'approved'
    )
  );

-- Histórico: mesma regra de aprovação para leitura.
drop policy if exists "Users can read their own backup history" on public.user_backup_history;
create policy "Approved users can read their own backup history"
  on public.user_backup_history for select
  to authenticated
  using (
    auth.uid() = user_id
    and (
      lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com'
      or coalesce((
        select ar.status
        from public.access_requests ar
        where lower(ar.email) = lower(coalesce(auth.jwt() ->> 'email',''))
        order by ar.created_at desc, ar.id desc
        limit 1
      ), '') = 'approved'
    )
  );

-- RPC de backup diário: impede chamada direta por usuário sem autorização.
create or replace function public.create_daily_user_backup_snapshot()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  current_email text := lower(coalesce(auth.jwt() ->> 'email',''));
  current_payload jsonb;
  last_snapshot timestamptz;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  if current_email <> 'ade1000r2010@gmail.com'
     and coalesce((
       select ar.status
       from public.access_requests ar
       where lower(ar.email) = current_email
       order by ar.created_at desc, ar.id desc
       limit 1
     ), '') <> 'approved' then
    raise exception 'Approved access required';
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
        select id
        from public.user_backup_history
        where user_id = current_user_id
        order by created_at desc, id desc
        limit 30
      );
  end if;
end;
$$;

revoke all on function public.create_daily_user_backup_snapshot() from public;
grant execute on function public.create_daily_user_backup_snapshot() to authenticated;

commit;
