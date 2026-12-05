-- Access corrections for the marketplace schema in 0001_marketplace.sql.
-- A food request is still only a submitted snapshot. Customers cannot insert one directly.
-- Apply on Supabase. This is not run by the Next.js app.

-- Sold-out dishes stay readable. Dishes of inactive cooks do not.
drop policy if exists dishes_public_read on public.dishes;
create policy dishes_public_read on public.dishes
  for select
  to anon, authenticated
  using (public.cook_is_active(cook_id));

revoke all on public.dishes from anon, authenticated;
grant select on public.dishes to anon, authenticated;

revoke all on public.cooks from anon, authenticated;

revoke all on public.customers from anon, authenticated;
grant select, update on public.customers to authenticated;

drop policy if exists food_requests_insert_own on public.food_requests;

revoke all on public.food_requests from anon, authenticated;
grant select on public.food_requests to authenticated;

revoke all on public.food_request_lines from anon, authenticated;
grant select on public.food_request_lines to authenticated;

alter table public.food_requests enable row level security;
alter table public.food_request_lines enable row level security;

alter table public.food_requests
  add column if not exists idempotency_key text,
  add column if not exists body_sha256 text;

alter table public.food_requests
  drop constraint if exists food_requests_idempotency_key_check;

alter table public.food_requests
  add constraint food_requests_idempotency_key_check
  check (
    idempotency_key is null
    or (
      char_length(idempotency_key) between 8 and 80
      and idempotency_key ~ '^req_[A-Za-z0-9-]+$'
    )
  );

create unique index if not exists food_requests_customer_idempotency_idx
  on public.food_requests (customer_id, idempotency_key);

create index if not exists food_requests_customer_created_idx
  on public.food_requests (customer_id, created_at desc);

-- Public columns for one cook, including inactive cooks. No phone number.
-- Executable only by the service role so the Data API cannot list inactive cooks.
create or replace function public.read_cook_public(target_cook_id text)
returns table (
  id text,
  slug text,
  display_name text,
  bio_pt text,
  bio_en text,
  neighborhood text,
  city text,
  image_path text,
  active boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    cooks.id,
    cooks.slug,
    cooks.display_name,
    cooks.bio_pt,
    cooks.bio_en,
    cooks.neighborhood,
    cooks.city,
    cooks.image_path,
    cooks.active
  from public.cooks
  where cooks.id = target_cook_id;
$$;

revoke all on function public.read_cook_public(text) from public, anon, authenticated;
grant execute on function public.read_cook_public(text) to service_role;

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Inserts the snapshot and its lines in one transaction.
-- The caller must be the server (service role). Customer id is an argument, never taken from a browser column grant.
create or replace function public.create_food_request(
  p_id text,
  p_customer_id uuid,
  p_cook_id text,
  p_locale text,
  p_note text,
  p_idempotency_key text,
  p_lines jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_note text;
  v_existing public.food_requests%rowtype;
  v_hash text;
  v_canonical text;
  v_cook_active boolean;
  v_total integer := 0;
  v_line_count integer := 0;
  v_inserted integer := 0;
  v_unavailable text[] := '{}';
  v_mixed boolean := false;
  v_price_changes jsonb := '[]'::jsonb;
  v_normalized jsonb := '[]'::jsonb;
  v_row record;
  v_dish public.dishes%rowtype;
  v_line_total integer;
begin
  if p_id is null or p_id !~ '^req_[A-Za-z0-9-]{8,80}$' then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  if p_idempotency_key is not null and p_idempotency_key is distinct from p_id then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  if p_locale is null or p_locale not in ('pt', 'en') then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  if v_note is not null and char_length(v_note) > 500 then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  if p_lines is null or jsonb_typeof(p_lines) <> 'array' then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_lines) as element
    where jsonb_typeof(element.value) <> 'object'
       or jsonb_typeof(element.value -> 'quantity') not in ('number', 'string')
       or jsonb_typeof(element.value -> 'unitPriceCents') not in ('number', 'string')
  ) then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  v_line_count := jsonb_array_length(p_lines);
  if v_line_count < 1 or v_line_count > 30 then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  if (
    select count(distinct element.value ->> 'dishId')
    from jsonb_array_elements(p_lines) as element
  ) <> v_line_count then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  if p_customer_id is null or not exists (
    select 1 from public.customers where customers.id = p_customer_id
  ) then
    return jsonb_build_object('ok', false, 'code', 'customer_missing');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_customer_id::text, 0));

  select coalesce(string_agg(format('%s:%s:%s', dish_id, quantity, unit_price_cents), ',' order by dish_id), '')
  into v_canonical
  from (
    select
      element.value ->> 'dishId' as dish_id,
      (element.value ->> 'quantity')::integer as quantity,
      (element.value ->> 'unitPriceCents')::integer as unit_price_cents
    from jsonb_array_elements(p_lines) as element
  ) as incoming;

  v_hash := encode(
    sha256(convert_to(
      p_locale || '|' || coalesce(v_note, '') || '|' || p_cook_id || '|' || v_canonical,
      'UTF8'
    )),
    'hex'
  );

  if p_idempotency_key is not null then
    perform pg_advisory_xact_lock(hashtextextended(p_customer_id::text || ':' || p_idempotency_key, 0));

    select * into v_existing
    from public.food_requests
    where food_requests.customer_id = p_customer_id
      and food_requests.idempotency_key = p_idempotency_key;

    if v_existing.id is not null then
      if v_existing.body_sha256 is not distinct from v_hash then
        return jsonb_build_object('ok', true, 'replayed', true, 'id', v_existing.id);
      end if;
      return jsonb_build_object('ok', false, 'code', 'idempotency_conflict');
    end if;
  end if;

  if (
    select count(*)
    from public.food_requests
    where food_requests.customer_id = p_customer_id
      and food_requests.created_at > now() - interval '1 hour'
  ) >= 10 then
    return jsonb_build_object('ok', false, 'code', 'rate_limited');
  end if;

  select cooks.active into v_cook_active
  from public.cooks
  where cooks.id = p_cook_id
  for update;

  if v_cook_active is null or v_cook_active = false then
    return jsonb_build_object(
      'ok', false,
      'code', 'unavailable',
      'dishIds', (
        select coalesce(jsonb_agg(element.value ->> 'dishId'), '[]'::jsonb)
        from jsonb_array_elements(p_lines) as element
      )
    );
  end if;

  for v_row in
    select
      element.value ->> 'dishId' as dish_id,
      (element.value ->> 'quantity')::integer as quantity,
      (element.value ->> 'unitPriceCents')::integer as unit_price_cents
    from jsonb_array_elements(p_lines) as element
  loop
    if v_row.dish_id is null
      or char_length(v_row.dish_id) < 1
      or char_length(v_row.dish_id) > 80
      or v_row.quantity is null
      or v_row.quantity < 1
      or v_row.quantity > 20
      or v_row.unit_price_cents is null
      or v_row.unit_price_cents <= 0
    then
      return jsonb_build_object('ok', false, 'code', 'validation');
    end if;

    select * into v_dish
    from public.dishes
    where dishes.id = v_row.dish_id
    for update;

    if not found then
      v_unavailable := array_append(v_unavailable, v_row.dish_id);
      continue;
    end if;

    if v_dish.cook_id <> p_cook_id then
      v_mixed := true;
      continue;
    end if;

    if v_dish.available = false then
      v_unavailable := array_append(v_unavailable, v_row.dish_id);
      continue;
    end if;

    if v_dish.price_cents <> v_row.unit_price_cents then
      v_price_changes := v_price_changes || jsonb_build_array(jsonb_build_object(
        'dishId', v_dish.id,
        'expectedUnitPriceCents', v_row.unit_price_cents,
        'currentUnitPriceCents', v_dish.price_cents
      ));
      continue;
    end if;

    v_line_total := v_dish.price_cents * v_row.quantity;
    if v_line_total <= 0 or v_total > 2147483647 - v_line_total then
      return jsonb_build_object('ok', false, 'code', 'validation');
    end if;
    v_total := v_total + v_line_total;
    v_normalized := v_normalized || jsonb_build_array(jsonb_build_object(
      'dishId', v_dish.id,
      'namePt', v_dish.name_pt,
      'nameEn', v_dish.name_en,
      'quantity', v_row.quantity,
      'unitPriceCents', v_dish.price_cents,
      'lineTotalCents', v_line_total
    ));
  end loop;

  if cardinality(v_unavailable) > 0 then
    return jsonb_build_object('ok', false, 'code', 'unavailable', 'dishIds', to_jsonb(v_unavailable));
  end if;

  if v_mixed then
    return jsonb_build_object('ok', false, 'code', 'mixed_cooks');
  end if;

  if jsonb_array_length(v_price_changes) > 0 then
    return jsonb_build_object('ok', false, 'code', 'price_changed', 'priceChanges', v_price_changes);
  end if;

  if v_total <= 0 or jsonb_array_length(v_normalized) <> v_line_count then
    return jsonb_build_object('ok', false, 'code', 'validation');
  end if;

  insert into public.food_requests (
    id,
    customer_id,
    cook_id,
    locale,
    note,
    currency,
    total_cents,
    status,
    idempotency_key,
    body_sha256
  ) values (
    p_id,
    p_customer_id,
    p_cook_id,
    p_locale,
    v_note,
    'EUR',
    v_total,
    'submitted',
    p_idempotency_key,
    v_hash
  );

  insert into public.food_request_lines (
    request_id,
    dish_id,
    name_pt,
    name_en,
    quantity,
    unit_price_cents,
    line_total_cents
  )
  select
    p_id,
    line.value ->> 'dishId',
    line.value ->> 'namePt',
    line.value ->> 'nameEn',
    (line.value ->> 'quantity')::integer,
    (line.value ->> 'unitPriceCents')::integer,
    (line.value ->> 'lineTotalCents')::integer
  from jsonb_array_elements(v_normalized) as line(value);

  get diagnostics v_inserted = row_count;
  if v_inserted <> v_line_count then
    raise exception 'food request line snapshot was incomplete';
  end if;

  return jsonb_build_object('ok', true, 'replayed', false, 'id', p_id);
exception
  when unique_violation then
    if p_idempotency_key is not null then
      select * into v_existing
      from public.food_requests
      where food_requests.customer_id = p_customer_id
        and food_requests.idempotency_key = p_idempotency_key;
      if v_existing.id is not null and v_existing.body_sha256 is not distinct from v_hash then
        return jsonb_build_object('ok', true, 'replayed', true, 'id', v_existing.id);
      end if;
      return jsonb_build_object('ok', false, 'code', 'idempotency_conflict');
    end if;
    return jsonb_build_object('ok', false, 'code', 'validation');
  when invalid_text_representation or numeric_value_out_of_range then
    return jsonb_build_object('ok', false, 'code', 'validation');
end;
$$;

revoke all on function public.create_food_request(text, uuid, text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_food_request(text, uuid, text, text, text, text, jsonb)
  to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalogue',
  'catalogue',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists catalogue_public_read on storage.objects;
create policy catalogue_public_read on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'catalogue');

notify pgrst, 'reload schema';
