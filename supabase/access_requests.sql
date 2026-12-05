-- Meu Púlpito: pedidos de autorização de acesso
-- Execute no Supabase > SQL Editor > New query.
-- A aprovação administrativa é restrita ao e-mail do proprietário definido abaixo.

create table if not exists public.access_requests (
  id bigint generated always as identity primary key,
  full_name text not null,
  email text not null,
  device text not null default 'Não informado',
  message text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text
);

-- Permite suspender temporariamente um usuário já aprovado.
alter table public.access_requests drop constraint if exists access_requests_status_check;
alter table public.access_requests
  add constraint access_requests_status_check
  check (status in ('pending','approved','rejected','suspended'));

alter table public.access_requests enable row level security;

drop policy if exists "Anyone can request Meu Pulpito access" on public.access_requests;
create policy "Anyone can request Meu Pulpito access"
  on public.access_requests for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and length(trim(full_name)) between 2 and 120
    and length(trim(email)) between 5 and 254
    and length(trim(device)) <= 120
    and length(trim(message)) <= 1000
  );

drop policy if exists "Owner can read access requests" on public.access_requests;
create policy "Owner can read access requests"
  on public.access_requests for select
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com');

drop policy if exists "Owner can review access requests" on public.access_requests;
create policy "Owner can review access requests"
  on public.access_requests for update
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com')
  with check (
    lower(coalesce(auth.jwt() ->> 'email','')) = 'ade1000r2010@gmail.com'
    and status in ('approved','rejected','suspended')
  );


drop policy if exists "Users can read their own access request" on public.access_requests;
create policy "Users can read their own access request"
  on public.access_requests for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email','')));

grant insert on public.access_requests to anon, authenticated;
grant select, update on public.access_requests to authenticated;
