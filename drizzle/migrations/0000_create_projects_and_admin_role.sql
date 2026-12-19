create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  summary text not null,
  category text not null default '',
  version text not null default '',
  stack text[] not null default '{}',
  preview_url text,
  url text,
  repo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_created_at_idx on public.projects (created_at, id);
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;

create policy "Visitors can read projects" on public.projects
  for select to anon using (true);
create policy "Signed-in users can read projects" on public.projects
  for select to authenticated using (true);
create policy "Admins can add projects" on public.projects
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can edit projects" on public.projects
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete projects" on public.projects
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can upload project previews" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-previews' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can replace project previews" on storage.objects
  for update to authenticated
  using (bucket_id = 'project-previews' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'project-previews' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete project previews" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-previews' and (select public.has_role((select auth.uid()), 'admin')));

insert into public.user_roles (user_id, role)
values ('7d1c1d90-f6f4-46f1-be40-05f05170979a', 'admin')
on conflict (user_id, role) do nothing;

insert into public.projects (name, summary, category, version, stack, created_at) values
  ('Alcateia', 'Painel para times pequenos acompanharem tarefas, prazos e entregas em um só lugar.', 'Aplicação web', 'v0.4.0-beta', array['React','TypeScript','PostgreSQL'], now() - interval '6 minutes'),
  ('Rastro', 'Registro de hábitos e treinos com gráficos de constância semana a semana.', 'Aplicativo', 'v0.2.1-alpha', array['React Native','Expo','SQLite'], now() - interval '5 minutes'),
  ('Uivo', 'Serviço de avisos que dispara alertas quando um site sai do ar ou fica lento.', 'Ferramenta', 'v0.9.0-rc', array['Node.js','Redis','Docker'], now() - interval '4 minutes'),
  ('Presa', 'Extensão de navegador que bloqueia distrações durante blocos de foco.', 'Extensão', 'v0.3.0-beta', array['TypeScript','Chrome API'], now() - interval '3 minutes'),
  ('Trilha', 'Gerador de documentação a partir de comentários no código, pronto para publicar.', 'Linha de comando', 'v0.1.5-alpha', array['Go','Markdown'], now() - interval '2 minutes'),
  ('Matilha UI', 'Conjunto de componentes escuros e minimalistas usado nos meus próprios projetos.', 'Biblioteca', 'v0.6.0-beta', array['React','Tailwind CSS','Storybook'], now() - interval '1 minute');