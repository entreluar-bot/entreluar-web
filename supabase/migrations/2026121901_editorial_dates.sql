-- Preserve unknown historical dates. Only record real editorial changes.
begin;
create or replace function public.track_editorial_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.updated_at := new.created_at;
  elsif (to_jsonb(new) - array['updated_at','slug','is_most_viewed','is_most_purchased','is_new','is_featured'])
     is distinct from (to_jsonb(old) - array['updated_at','slug','is_most_viewed','is_most_purchased','is_new','is_featured']) then
    new.updated_at := now();
  end if;
  return new;
end;
$$;
do $$
declare tbl text;
begin
  foreach tbl in array array['journal','products','quotes','drops'] loop
    execute format('alter table public.%I add column if not exists updated_at timestamptz', tbl);
    execute format('create or replace trigger track_editorial_change before insert or update on public.%I
      for each row execute function public.track_editorial_change()', tbl);
  end loop;
end;
$$;
commit;
