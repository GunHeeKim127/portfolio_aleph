-- Allow only the server role to manage each authenticated account's private items.
begin;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'portfolio_private_items_category_length') then
    alter table public.portfolio_private_items add constraint portfolio_private_items_category_length
      check (char_length(category) between 2 and 40);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'portfolio_private_items_title_length') then
    alter table public.portfolio_private_items add constraint portfolio_private_items_title_length
      check (char_length(title) between 2 and 80);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'portfolio_private_items_description_length') then
    alter table public.portfolio_private_items add constraint portfolio_private_items_description_length
      check (char_length(description) between 2 and 500);
  end if;
end $$;

revoke all on public.portfolio_private_items from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.portfolio_private_items to service_role;
grant usage, select on sequence public.portfolio_private_items_id_seq to service_role;

commit;
