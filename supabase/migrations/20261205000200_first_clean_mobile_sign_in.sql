begin;

alter table first_clean.customers
  add column firebase_identity text unique,
  add column phone text,
  add column supabase_user_id uuid references auth.users(id) on delete cascade;

update first_clean.customers set supabase_user_id = id;

alter table first_clean.customers
  drop constraint customers_id_fkey,
  add constraint first_clean_customer_identity check (
    (firebase_identity is null and phone is null and supabase_user_id is not null and supabase_user_id = id)
    or
    (firebase_identity is not null and coalesce(phone ~ '^[6-9][0-9]{9}$', false) and supabase_user_id is null)
  );
create index first_clean_customers_supabase_user on first_clean.customers(supabase_user_id);

-- Keep the Auth user relationship for existing Google and email sign-in.
create function first_clean.set_supabase_user_id()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.firebase_identity is null then
    new.supabase_user_id := new.id;
  end if;
  return new;
end;
$$;
create trigger first_clean_bind_supabase_user
before insert on first_clean.customers
for each row execute function first_clean.set_supabase_user_id();

create table first_clean.sms_requests (
  reservation text primary key,
  phone_key text not null,
  reserved_at timestamptz not null
);

create function public.first_clean_phone_store(p_action text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  mobile_customer_id uuid;
  profile jsonb;
  profile_phone text;
  reservation_time timestamptz;
begin
  if p_action = 'reserve_sms' then
    -- Serialize reservations across all Netlify instances and keep a rolling cap.
    perform pg_advisory_xact_lock(hashtextextended('first_clean.sms_requests', 0));
    reservation_time := clock_timestamp();
    delete from first_clean.sms_requests where reserved_at <= reservation_time - interval '24 hours 1 minute';
    if (select count(*) from first_clean.sms_requests) >= 10 then
      raise sqlstate 'PT429' using message = 'The store has reached its text message limit. Try again later or use another sign-in option.';
    end if;
    if exists (select from first_clean.sms_requests where phone_key = p_data->>'phoneKey' and reserved_at > reservation_time - interval '60 seconds') then
      raise sqlstate 'PT429' using message = 'Wait a minute before requesting another text code.';
    end if;
    insert into first_clean.sms_requests(reservation, phone_key, reserved_at)
      values (p_data->>'reservation', p_data->>'phoneKey', reservation_time);
    return jsonb_build_object('reserved', true);
  elsif p_action = 'release_sms' then
    delete from first_clean.sms_requests where reservation = p_data->>'reservation';
    return jsonb_build_object('released', found);
  elsif p_action = 'create_session' then
    insert into first_clean.customers(id, email, name, phone, firebase_identity)
      values (gen_random_uuid(), '', '', p_data->>'phone', p_data->>'identity')
      on conflict (firebase_identity) do update set phone = excluded.phone
      returning id into mobile_customer_id;
    delete from first_clean.sessions
      where expires_at <= now() or (role = 'customer' and token_hash = p_data->>'previous');
    insert into first_clean.sessions(token_hash, customer_id, role, expires_at)
      values (p_data->>'session', mobile_customer_id, 'customer', now() + interval '8 hours');
    return jsonb_build_object('signedIn', true);
  elsif p_action = 'customer_session' then
    profile := public.first_clean_store('customer_session', p_data);
    select phone into profile_phone
      from first_clean.customers
      where id = (profile->'customer'->>'id')::uuid;
    if profile_phone is not null then
      profile := jsonb_set(profile, '{customer,phone}', to_jsonb(profile_phone));
    end if;
    return profile;
  end if;
  raise sqlstate 'PT404' using message = 'This address could not be found.';
end;
$$;

revoke all on function public.first_clean_phone_store(text, jsonb) from public, anon, authenticated;
grant execute on function public.first_clean_phone_store(text, jsonb) to service_role;

commit;
