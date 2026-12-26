-- Solo las cuentas autorizadas importan canciones. La app es pública y cada análisis
-- ocupa almacenamiento y el worker del dueño: sin esto, cualquiera con una cuenta
-- anónima podía subir audio. Los demás pueden jugar las canciones incluidas.
--
-- Autorizar a alguien (SQL Editor, con la cuenta ya vinculada a su correo):
--   insert into public.importers (user_id)
--   select id from auth.users where email = '<correo>';

create table public.importers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

revoke all on public.importers from anon, authenticated;
grant all on public.importers to service_role;
grant select on public.importers to authenticated;
alter table public.importers enable row level security;

create policy "importers: cada cuenta ve si está autorizada" on public.importers
  for select to authenticated using ((select auth.uid()) = user_id);

-- Las cuentas con correo que ya existían siguen importando
insert into public.importers (user_id)
select id from auth.users where is_anonymous is not true and coalesce(email, '') <> '';

-- Restrictivas: se suman (AND) a las políticas de dueño que ya existen
create policy "songs: solo importan cuentas autorizadas" on public.songs
  as restrictive for insert to authenticated with check (
    exists (select 1 from public.importers i where i.user_id = (select auth.uid()))
  );
create policy "jobs: solo importan cuentas autorizadas" on public.jobs
  as restrictive for insert to authenticated with check (
    exists (select 1 from public.importers i where i.user_id = (select auth.uid()))
  );
create policy "audio: solo suben cuentas autorizadas" on storage.objects
  as restrictive for insert to authenticated with check (
    bucket_id <> 'audio'
    or exists (select 1 from public.importers i where i.user_id = (select auth.uid()))
  );
create policy "audio: solo reemplazan cuentas autorizadas" on storage.objects
  as restrictive for update to authenticated
  using (
    bucket_id <> 'audio'
    or exists (select 1 from public.importers i where i.user_id = (select auth.uid()))
  )
  with check (
    bucket_id <> 'audio'
    or exists (select 1 from public.importers i where i.user_id = (select auth.uid()))
  );
