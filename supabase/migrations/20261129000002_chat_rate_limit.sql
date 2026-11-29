create table public.chat_rate_events (
  id bigint generated always as identity primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);
create index chat_rate_events_bucket_created_idx on public.chat_rate_events (bucket, created_at);
create index chat_rate_events_created_idx on public.chat_rate_events (created_at);

alter table public.chat_rate_events enable row level security;
revoke all on public.chat_rate_events from anon, authenticated;

create function public.consume_chat_quota(p_bucket text, p_limit integer, p_window interval)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  used integer;
begin
  if p_window > interval '1 day' then
    raise exception 'chat quota window must be at most 1 day';
  end if;
  perform pg_advisory_xact_lock(hashtext(p_bucket));
  -- Skip rows another call is deleting, so two calls never wait on each other's rows.
  delete from public.chat_rate_events
  where id in (
    select id from public.chat_rate_events
    where created_at < now() - interval '1 day'
    for update skip locked
  );
  select count(*) into used from public.chat_rate_events
  where bucket = p_bucket and created_at >= now() - p_window;
  if used >= p_limit then
    return false;
  end if;
  insert into public.chat_rate_events (bucket) values (p_bucket);
  return true;
end;
$$;

revoke all on function public.consume_chat_quota(text, integer, interval) from public, anon, authenticated;
grant execute on function public.consume_chat_quota(text, integer, interval) to service_role;
