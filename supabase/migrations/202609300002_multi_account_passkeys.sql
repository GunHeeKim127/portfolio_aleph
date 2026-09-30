-- Upgrade the original single-owner schema to two demo accounts with multiple Passkeys.
-- Run once after 202609290001_portfolio_passkeys.sql.
begin;

drop function if exists public.portfolio_register_owner(text, text, bigint, text[]);

-- The original schema inserted an empty owner marker before registration.
-- Remove only that unused placeholder so a fresh installation still has two account slots.
delete from public.portfolio_auth_owner o
where o.registered_at is null
  and not exists (select 1 from public.portfolio_passkey_credentials c where c.owner_id = o.id);

alter table public.portfolio_auth_owner drop constraint if exists portfolio_auth_owner_id_check;
alter table public.portfolio_auth_owner rename to portfolio_auth_accounts;
alter table public.portfolio_auth_accounts rename column registered_at to created_at;
alter table public.portfolio_auth_accounts add column display_name text;
alter table public.portfolio_auth_accounts add column user_handle text;
update public.portfolio_auth_accounts
set display_name = coalesce(display_name, '기존 소유자'),
    user_handle = coalesce(user_handle, 'cG9ydGZvbGlvLW93bmVy'),
    created_at = coalesce(created_at, now());
alter table public.portfolio_auth_accounts alter column display_name set not null;
alter table public.portfolio_auth_accounts alter column user_handle set not null;
alter table public.portfolio_auth_accounts alter column created_at set default now();
alter table public.portfolio_auth_accounts alter column created_at set not null;
alter table public.portfolio_auth_accounts add constraint portfolio_auth_accounts_user_handle_key unique(user_handle);

alter table public.portfolio_auth_sessions drop constraint if exists portfolio_auth_sessions_owner_id_fkey;
alter table public.portfolio_passkey_credentials drop constraint portfolio_passkey_credentials_pkey;
alter table public.portfolio_passkey_credentials rename column owner_id to account_id;
alter table public.portfolio_passkey_credentials add column name text not null default '기존 Passkey';
alter table public.portfolio_passkey_credentials add primary key (credential_id);
alter table public.portfolio_passkey_credentials add constraint portfolio_passkey_name_length check (char_length(name) between 2 and 40);
create index portfolio_passkey_credentials_account_idx on public.portfolio_passkey_credentials(account_id);

alter table public.portfolio_auth_sessions rename column owner_id to account_id;
alter table public.portfolio_auth_sessions add constraint portfolio_auth_sessions_account_id_fkey
  foreign key (account_id) references public.portfolio_auth_accounts(id) on delete cascade;

alter table public.portfolio_auth_challenges add column account_id text;
alter table public.portfolio_auth_challenges add column display_name text;
alter table public.portfolio_auth_challenges add column user_handle text;
alter table public.portfolio_auth_challenges add column credential_name text;

create table public.portfolio_private_items (
  id bigint generated always as identity primary key,
  account_id text not null references public.portfolio_auth_accounts(id) on delete cascade,
  category text not null,
  title text not null,
  description text not null,
  created_at timestamptz not null default now()
);
create index portfolio_private_items_account_idx on public.portfolio_private_items(account_id);
alter table public.portfolio_private_items enable row level security;

insert into public.portfolio_private_items(account_id, category, title, description)
select a.id, v.category, v.title, a.display_name || ' 계정에 속한 시연용 ' || v.suffix
from public.portfolio_auth_accounts a
cross join (values
  ('PROJECT NOTES', '준비 중인 프로젝트 메모', '프로젝트 메모입니다.'),
  ('APPLICATION LIST', '지원하려는 곳 목록', '지원 목록입니다.'),
  ('RETROSPECTIVE', '스스로 쓰는 회고', '회고입니다.')
) as v(category, title, suffix)
where not exists (select 1 from public.portfolio_private_items i where i.account_id = a.id);

revoke all on public.portfolio_auth_accounts, public.portfolio_passkey_credentials,
  public.portfolio_auth_challenges, public.portfolio_auth_sessions,
  public.portfolio_auth_rate_buckets, public.portfolio_private_items
  from public, anon, authenticated, service_role;

grant select on public.portfolio_auth_accounts to service_role;
grant select, insert, update, delete on public.portfolio_passkey_credentials to service_role;
grant select, insert, delete on public.portfolio_auth_challenges, public.portfolio_auth_sessions to service_role;
grant select on public.portfolio_private_items to service_role;

create function public.portfolio_register_account(
  p_account_id text, p_display_name text, p_user_handle text, p_credential_name text,
  p_credential_id text, p_public_key text, p_counter bigint, p_transports text[]
) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  lock table public.portfolio_auth_accounts in exclusive mode;
  if (select count(*) from public.portfolio_auth_accounts) >= 2 then return false; end if;
  if char_length(p_display_name) not between 2 and 40 or char_length(p_credential_name) not between 2 and 40 then return false; end if;
  insert into public.portfolio_auth_accounts(id, display_name, user_handle)
    values (p_account_id, p_display_name, p_user_handle);
  insert into public.portfolio_passkey_credentials(account_id, name, credential_id, public_key, counter, transports)
    values (p_account_id, p_credential_name, p_credential_id, p_public_key, p_counter, p_transports);
  insert into public.portfolio_private_items(account_id, category, title, description) values
    (p_account_id, 'PROJECT NOTES', '준비 중인 프로젝트 메모', p_display_name || ' 계정에 속한 시연용 프로젝트 메모입니다.'),
    (p_account_id, 'APPLICATION LIST', '지원하려는 곳 목록', p_display_name || ' 계정에 속한 시연용 지원 목록입니다.'),
    (p_account_id, 'RETROSPECTIVE', '스스로 쓰는 회고', p_display_name || ' 계정에 속한 시연용 회고입니다.');
  return true;
end;
$$;

create function public.portfolio_add_passkey(
  p_account_id text, p_name text, p_credential_id text, p_public_key text,
  p_counter bigint, p_transports text[]
) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if char_length(p_name) not between 2 and 40 then return false; end if;
  if not exists (select 1 from public.portfolio_auth_accounts where id = p_account_id) then return false; end if;
  insert into public.portfolio_passkey_credentials(account_id, name, credential_id, public_key, counter, transports)
    values (p_account_id, p_name, p_credential_id, p_public_key, p_counter, p_transports);
  return true;
end;
$$;

create function public.portfolio_delete_passkey(p_account_id text, p_credential_id text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  perform 1 from public.portfolio_auth_accounts where id = p_account_id for update;
  select count(*) into v_count from public.portfolio_passkey_credentials where account_id = p_account_id;
  if v_count <= 1 then return false; end if;
  delete from public.portfolio_passkey_credentials
    where account_id = p_account_id and credential_id = p_credential_id;
  return found;
end;
$$;

revoke all on function public.portfolio_register_account(text,text,text,text,text,text,bigint,text[]) from public, anon, authenticated;
revoke all on function public.portfolio_add_passkey(text,text,text,text,bigint,text[]) from public, anon, authenticated;
revoke all on function public.portfolio_delete_passkey(text,text) from public, anon, authenticated;
grant execute on function public.portfolio_register_account(text,text,text,text,text,text,bigint,text[]) to service_role;
grant execute on function public.portfolio_add_passkey(text,text,text,text,bigint,text[]) to service_role;
grant execute on function public.portfolio_delete_passkey(text,text) to service_role;

commit;
