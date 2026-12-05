begin;

create schema if not exists first_clean;
revoke all on schema first_clean from public, anon, authenticated;

create table if not exists first_clean.products (
  id text primary key,
  position bigint generated always as identity,
  data jsonb not null,
  version integer not null default 1
);

create table if not exists first_clean.customers (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  address jsonb
);

create table if not exists first_clean.sessions (
  token_hash text primary key,
  customer_id uuid not null references first_clean.customers(id) on delete cascade,
  role text not null check (role in ('customer', 'admin')),
  expires_at timestamptz not null
);
create index if not exists first_clean_sessions_expiry on first_clean.sessions(expires_at);

create table if not exists first_clean.orders (
  id text primary key,
  customer_id uuid references first_clean.customers(id) on delete set null,
  request_key text not null,
  data jsonb not null,
  status text not null default 'placed' check (status in ('placed', 'accepted', 'delivered')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, request_key)
);
create index if not exists first_clean_customer_orders on first_clean.orders(customer_id, created_at desc);

create table if not exists first_clean.photos (
  name text primary key,
  mime text not null check (mime in ('image/jpeg', 'image/png', 'image/webp')),
  bytes bytea not null check (octet_length(bytes) <= 2097152)
);

-- The browser never calls this function directly. Netlify validates input and uses
-- a server-only key, and protected actions separately check the stored session.
create or replace function public.first_clean_store(p_action text, p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  active first_clean.sessions%rowtype;
  customer first_clean.customers%rowtype;
  product first_clean.products%rowtype;
  placed first_clean.orders%rowtype;
  entry jsonb;
  variant text;
  stock integer;
  quantity integer;
  price numeric;
  total numeric := 0;
  items jsonb := '[]'::jsonb;
  product_data jsonb;
  picture jsonb;
  next_status text;
begin
  if p_action = 'catalog' then
    insert into first_clean.products (id, data)
      select seed.value->>'id', seed.value from jsonb_array_elements(p_data->'seed') with ordinality as seed(value, ordinal)
      where not exists (select from first_clean.products where id = seed.value->>'id')
      order by seed.ordinal
      on conflict (id) do nothing;
    return coalesce((select jsonb_agg(data || jsonb_build_object('version', version) order by position) from first_clean.products), '[]'::jsonb);
  elsif p_action = 'photo' then
    return (select jsonb_build_object('mime', mime, 'data', encode(bytes, 'base64')) from first_clean.photos where name = p_data->>'name');
  elsif p_action = 'create_session' then
    if p_data->>'role' = 'admin' and lower(p_data->>'email') is distinct from p_data->>'adminEmail' then
      raise sqlstate 'PT403' using message = 'That Google account is not approved for admin access.';
    end if;
    insert into first_clean.customers (id, email, name)
      values ((p_data->>'id')::uuid, p_data->>'email', p_data->>'name')
      on conflict (id) do update set email = excluded.email;
    delete from first_clean.sessions where expires_at <= now() or token_hash = p_data->>'previous';
    insert into first_clean.sessions (token_hash, customer_id, role, expires_at)
      values (p_data->>'session', (p_data->>'id')::uuid, p_data->>'role', now() + interval '8 hours');
    return jsonb_build_object('signedIn', true);
  end if;

  select * into active from first_clean.sessions
    where token_hash = p_data->>'session' and expires_at > now();
  if found then
    select * into customer from first_clean.customers where id = active.customer_id;
  end if;

  if p_action = 'logout' then
    delete from first_clean.sessions where token_hash = p_data->>'session' and role = p_data->>'role';
    return jsonb_build_object('signedIn', false);
  elsif p_action = 'customer_session' then
    if active.role = 'customer' then
      return jsonb_build_object('customer', jsonb_build_object('id', customer.id, 'name', customer.name, 'email', customer.email, 'address', customer.address));
    end if;
    return jsonb_build_object('customer', null);
  elsif p_action = 'admin_session' then
    return jsonb_build_object('signedIn', coalesce(active.role = 'admin' and lower(customer.email) = p_data->>'adminEmail', false));
  end if;

  if p_action in ('customer_orders', 'place_order') then
    if active.role is distinct from 'customer' then
      raise sqlstate 'PT401' using message = 'Sign in to your customer account first.';
    end if;
  elsif p_action in ('admin_orders', 'save_product', 'order_status') then
    if active.role is distinct from 'admin' or lower(customer.email) is distinct from p_data->>'adminEmail' then
      raise sqlstate 'PT401' using message = 'Sign in as an admin first.';
    end if;
  else
    raise sqlstate 'PT404' using message = 'This address could not be found.';
  end if;

  if p_action = 'customer_orders' or p_action = 'admin_orders' then
    return coalesce((select jsonb_agg(data || jsonb_build_object('status', status, 'statusUpdatedAt', updated_at) order by created_at desc)
      from first_clean.orders where p_action = 'admin_orders' or customer_id = active.customer_id), '[]'::jsonb);
  elsif p_action = 'save_product' then
    select * into product from first_clean.products where id = p_data->>'id' for update;
    if p_data->>'version' is not null then
      if product.id is null then raise sqlstate 'PT404' using message = 'The product could not be found.'; end if;
      if product.version <> (p_data->>'version')::integer then
        raise sqlstate 'PT409' using message = 'This product changed since you opened it. Reload it and try again.';
      end if;
    elsif product.id is not null then
      raise sqlstate 'PT409' using message = 'The product already exists.';
    end if;
    product_data := coalesce(product.data, '{}'::jsonb) || (p_data->'product');
    if product.data->>'name' is distinct from product_data->>'name' then
      product_data := product_data || '{"customName":true}'::jsonb;
    end if;
    picture := p_data->'photo';
    if picture->>'name' is not null then
      insert into first_clean.photos (name, mime, bytes) values (picture->>'name', picture->>'mime', decode(picture->>'data', 'base64'));
      product_data := product_data || jsonb_build_object('imageUrl', '/media/' || (picture->>'name'));
    end if;
    insert into first_clean.products (id, data) values (p_data->>'id', product_data)
      on conflict (id) do update set data = excluded.data, version = first_clean.products.version + 1
      returning * into product;
    return product.data || jsonb_build_object('version', product.version);
  elsif p_action = 'order_status' then
    select * into placed from first_clean.orders where id = p_data->>'id' for update;
    if not found then raise sqlstate 'PT404' using message = 'The order could not be found.'; end if;
    next_status := p_data->>'status';
    if placed.status <> next_status then
      if not ((placed.status = 'placed' and next_status = 'accepted') or (placed.status = 'accepted' and next_status = 'delivered')) then
        raise sqlstate 'PT409' using message = 'Accept the order before marking it delivered.';
      end if;
      update first_clean.orders set status = next_status, updated_at = now() where id = placed.id returning * into placed;
    end if;
    return placed.data || jsonb_build_object('status', placed.status, 'statusUpdatedAt', placed.updated_at);
  end if;

  -- Serialize duplicate checkout requests, then lock every product in a consistent order.
  perform pg_advisory_xact_lock(hashtext(active.customer_id::text), hashtext(p_data->>'requestKey'));
  select * into placed from first_clean.orders where customer_id = active.customer_id and request_key = p_data->>'requestKey';
  if found then return placed.data || jsonb_build_object('status', placed.status, 'statusUpdatedAt', placed.updated_at); end if;
  perform p.id from first_clean.products p
    where p.id in (select value->>'id' from jsonb_array_elements(p_data->'items'))
    order by p.id for update;

  for entry in select value from jsonb_array_elements(p_data->'items') loop
    select * into product from first_clean.products where id = entry->>'id';
    variant := entry->>'size';
    quantity := (entry->>'qty')::integer;
    price := (product.data->'sizes'->>variant)::numeric;
    if price is null or price <> (entry->>'price')::numeric then
      raise sqlstate 'PT409' using message = 'A price or size in your cart changed. Review the updated cart and submit again.', detail = 'catalog_changed';
    end if;
    stock := (product.data->'stock'->>variant)::integer;
    if stock is not null and stock < quantity then
      raise sqlstate 'PT409' using message = format('%s (%s) has only %s left. Review the updated cart.', product.data->>'name', variant, stock), detail = 'catalog_changed';
    end if;
    if stock is not null then
      update first_clean.products set data = jsonb_set(data, array['stock', variant], to_jsonb(stock - quantity)), version = version + 1 where id = product.id;
    end if;
    total := total + price * quantity;
    items := items || jsonb_build_array(jsonb_build_object('id', product.id, 'name', product.data->>'name', 'size', variant, 'qty', quantity, 'amount', price * quantity));
  end loop;

  insert into first_clean.orders (id, customer_id, request_key, data)
    values (p_data->>'id', active.customer_id, p_data->>'requestKey', jsonb_build_object('id', p_data->>'id', 'date', now(),
      'items', items, 'total', total, 'addr', p_data->'addr', 'payment', 'Cash on Delivery'))
    returning * into placed;
  update first_clean.customers set address = p_data->'addr' where id = active.customer_id;
  return placed.data || jsonb_build_object('status', placed.status, 'statusUpdatedAt', placed.updated_at);
end;
$$;

revoke all on function public.first_clean_store(text, jsonb) from public, anon, authenticated;
grant execute on function public.first_clean_store(text, jsonb) to service_role;

commit;
