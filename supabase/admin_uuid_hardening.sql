-- Meu Púlpito: restringe ações administrativas ao UUID da conta proprietária.
-- Execute no Supabase > SQL Editor após confirmar que o painel atualizado está publicado.
-- Não altera nem apaga solicitações, usuários ou backups.

begin;

drop policy if exists "Owner can read access requests" on public.access_requests;
create policy "Only owner UUID can read all access requests"
  on public.access_requests
  for select
  to authenticated
  using (auth.uid() = 'ae970030-1d26-4f48-b2bd-c8464589d7b3'::uuid);

drop policy if exists "Owner can review access requests" on public.access_requests;
create policy "Only owner UUID can review access requests"
  on public.access_requests
  for update
  to authenticated
  using (auth.uid() = 'ae970030-1d26-4f48-b2bd-c8464589d7b3'::uuid)
  with check (
    auth.uid() = 'ae970030-1d26-4f48-b2bd-c8464589d7b3'::uuid
    and status in ('approved', 'rejected', 'suspended')
  );

commit;
