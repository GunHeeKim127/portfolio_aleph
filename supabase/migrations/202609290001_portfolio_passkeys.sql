-- Run once in the Supabase SQL Editor as the database owner.
-- Public schema is used for the server-only Data API. No browser roles have grants.
begin;

create table public.portfolio_auth_owner (
  id text primary key check (id = 'owner'),
  registered_at timestamptz
);
insert into public.portfolio_auth_owner(id) values ('owner');

create table public.portfolio_passkey_credentials (
  owner_id text primary key references public.portfolio_auth_owner(id),
  credential_id text not null unique,
  public_key text not null,
  counter bigint not null check (counter >= 0),
  transports text[] not null default '{}',
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create table public.portfolio_auth_challenges (
  token_hash text primary key check (length(token_hash) = 64),
  kind text not null check (kind in ('register', 'login')),
  challenge text not null,
  bootstrap_hash text,
  expires_at timestamptz not null
);
create index on public.portfolio_auth_challenges(expires_at);

create table public.portfolio_auth_sessions (
  token_hash text primary key check (length(token_hash) = 64),
  owner_id text not null references public.portfolio_passkey_credentials(owner_id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index on public.portfolio_auth_sessions(expires_at);

create table public.portfolio_auth_rate_buckets (
  bucket text primary key,
  window_start timestamptz not null,
  requests integer not null
);

alter table public.portfolio_auth_owner enable row level security;
alter table public.portfolio_passkey_credentials enable row level security;
alter table public.portfolio_auth_challenges enable row level security;
alter table public.portfolio_auth_sessions enable row level security;
alter table public.portfolio_auth_rate_buckets enable row level security;

revoke all on public.portfolio_auth_owner, public.portfolio_passkey_credentials,
  public.portfolio_auth_challenges, public.portfolio_auth_sessions,
  public.portfolio_auth_rate_buckets from public, anon, authenticated, service_role;

grant select on public.portfolio_auth_owner to service_role;
grant select, update on public.portfolio_passkey_credentials to service_role;
grant select, insert, delete on public.portfolio_auth_challenges, public.portfolio_auth_sessions to service_role;

-- Owner marker and credential insert commit together. Deleting a credential does NOT reopen enrollment.
create function public.portfolio_register_owner(
  p_credential_id text, p_public_key text, p_counter bigint, p_transports text[]
) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.portfolio_auth_owner set registered_at = now()
    where id = 'owner' and registered_at is null;
  if not found then return false; end if;
  insert into public.portfolio_passkey_credentials(owner_id, credential_id, public_key, counter, transports)
    values ('owner', p_credential_id, p_public_key, p_counter, p_transports);
  return true;
end;
$$;

-- Fixed global buckets avoid untrusted proxy/IP headers and unbounded attacker-controlled keys.
create function public.portfolio_auth_rate_limit(p_bucket text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_limit integer;
  v_count integer;
  v_window timestamptz := date_trunc('minute', clock_timestamp());
begin
  if p_bucket in ('register-options', 'register-verify') then v_limit := 10;
  elsif p_bucket in ('login-options', 'login-verify') then v_limit := 60;
  else return false;
  end if;

  insert into public.portfolio_auth_rate_buckets as b(bucket, window_start, requests)
    values(p_bucket, v_window, 1)
  on conflict (bucket) do update set
    window_start = excluded.window_start,
    requests = case when b.window_start < excluded.window_start then 1 else b.requests + 1 end
  where b.window_start < excluded.window_start or b.requests < v_limit
  returning requests into v_count;

  -- Bounded housekeeping; indexes make expiration lookup inexpensive for this single-owner site.
  delete from public.portfolio_auth_challenges where expires_at <= now();
  delete from public.portfolio_auth_sessions where expires_at <= now();
  return v_count is not null;
end;
$$;

revoke all on function public.portfolio_register_owner(text, text, bigint, text[]) from public, anon, authenticated;
revoke all on function public.portfolio_auth_rate_limit(text) from public, anon, authenticated;
grant execute on function public.portfolio_register_owner(text, text, bigint, text[]) to service_role;
grant execute on function public.portfolio_auth_rate_limit(text) to service_role;
commit;
