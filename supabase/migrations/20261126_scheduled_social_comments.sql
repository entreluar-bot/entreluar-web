alter table public.journal_comments add column if not exists origin text not null default 'reader';
alter table public.journal_comments add column if not exists scheduled_at timestamptz;
create index if not exists journal_comments_pending_scheduled_idx on public.journal_comments(status, scheduled_at);

drop policy if exists "Leitoras veem comentarios aprovados" on public.journal_comments;
create policy "Leitoras veem comentarios aprovados" on public.journal_comments
  for select to anon, authenticated using (status = 'approved' and (scheduled_at is null or scheduled_at <= now()));

drop policy if exists "Luana administra comentarios" on public.journal_comments;
create policy "Luana administra comentarios" on public.journal_comments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Leitoras enviam comentarios pendentes" on public.journal_comments;
create policy "Leitoras enviam comentarios pendentes" on public.journal_comments
  for insert to anon, authenticated with check (
    status = 'pending' and origin = 'reader' and scheduled_at is null
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    and char_length(email) <= 180 and char_length(body) between 8 and 1200
    and (reader_name is null or char_length(reader_name) <= 80)
  );

create table if not exists public.editorial_settings (
  key text primary key,
  enabled boolean not null
);
alter table public.editorial_settings enable row level security;
drop policy if exists "Administradores gerenciam configuracoes editoriais" on public.editorial_settings;
create policy "Administradores gerenciam configuracoes editoriais" on public.editorial_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.editorial_settings(key, enabled) values ('automatic_social_comments', true) on conflict (key) do nothing;
