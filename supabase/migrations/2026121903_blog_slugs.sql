begin;
alter table public.journal add column if not exists slug text;
create unique index if not exists journal_slug_key on public.journal(slug);

-- Um título editado não deve invalidar links já compartilhados.
create or replace function public.assign_blog_slug() returns trigger
language plpgsql set search_path = '' as $$
declare
  base text;
  candidate text;
  suffix integer := 1;
begin
  if tg_op = 'UPDATE' and old.slug is not null then
    new.slug := old.slug;
    return new;
  end if;
  if new.category = 'Estudei para te explicar' then
    new.slug := null;
    return new;
  end if;
  base := translate(lower(normalize(coalesce(new.title,''), NFC)),
    'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn');
  base := trim(both '-' from left(regexp_replace(base, '[^a-z0-9]+', '-', 'g'), 105));
  if base = '' or base ~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then
    base := 'conversa-' || left(new.id::text, 8);
  end if;
  perform pg_advisory_xact_lock(hashtext('entreluar-blog-slug'));
  candidate := base;
  while exists(select 1 from public.journal where slug = candidate) loop
    suffix := suffix + 1;
    candidate := base || '-' || suffix;
  end loop;
  new.slug := candidate;
  return new;
end;
$$;
create or replace trigger assign_blog_slug before insert or update of title, category, slug on public.journal
for each row execute function public.assign_blog_slug();
update public.journal set slug = null where slug is null and category is distinct from 'Estudei para te explicar';
commit;
