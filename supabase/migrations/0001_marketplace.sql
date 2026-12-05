-- Nothing to Eat Club baseline schema.
-- A food request is a snapshot handed to a cook. It is not a confirmed order.
-- Apply this with a role that can create triggers on auth.users. The app does not run it.

create table public.cooks (
  id text primary key,
  slug text not null unique,
  display_name text not null,
  bio_pt text not null,
  bio_en text not null,
  neighborhood text not null,
  city text not null,
  image_path text,
  whatsapp_e164 text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint cooks_whatsapp_e164_check check (whatsapp_e164 ~ '^\+[1-9][0-9]{7,14}$')
);

create table public.dishes (
  id text primary key,
  slug text not null unique,
  cook_id text not null references public.cooks (id),
  name_pt text not null,
  name_en text not null,
  description_pt text not null,
  description_en text not null,
  price_cents integer not null,
  currency char(3) not null default 'EUR',
  servings integer not null,
  allergens text[] not null default '{}',
  available boolean not null default true,
  image_path text,
  created_at timestamptz not null default now(),
  constraint dishes_price_cents_check check (price_cents > 0),
  constraint dishes_currency_check check (currency = 'EUR'),
  constraint dishes_servings_check check (servings > 0)
);

create table public.customers (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.food_requests (
  id text primary key,
  customer_id uuid not null references public.customers (id),
  cook_id text not null references public.cooks (id),
  locale text not null,
  note text,
  currency char(3) not null default 'EUR',
  total_cents integer not null,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  constraint food_requests_locale_check check (locale in ('pt', 'en')),
  constraint food_requests_currency_check check (currency = 'EUR'),
  constraint food_requests_total_cents_check check (total_cents > 0),
  constraint food_requests_status_check check (status = 'submitted'),
  constraint food_requests_note_check check (note is null or char_length(note) <= 500)
);

create table public.food_request_lines (
  id bigint generated always as identity primary key,
  request_id text not null references public.food_requests (id) on delete cascade,
  dish_id text not null,
  name_pt text not null,
  name_en text not null,
  quantity integer not null,
  unit_price_cents integer not null,
  line_total_cents integer not null,
  constraint food_request_lines_quantity_check check (quantity between 1 and 20),
  constraint food_request_lines_unit_price_check check (unit_price_cents > 0),
  constraint food_request_lines_total_check check (line_total_cents = quantity * unit_price_cents)
);

create index dishes_cook_id_idx on public.dishes (cook_id);
create index food_requests_customer_id_idx on public.food_requests (customer_id);
create index food_requests_cook_id_idx on public.food_requests (cook_id);
create index food_request_lines_request_id_idx on public.food_request_lines (request_id);

create or replace function public.cook_is_active(target_cook_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.cooks
    where id = target_cook_id and active = true
  );
$$;

revoke all on function public.cook_is_active(text) from public;
grant execute on function public.cook_is_active(text) to anon, authenticated;

create view public.cooks_public
with (security_invoker = false) as
select
  id,
  slug,
  display_name,
  bio_pt,
  bio_en,
  neighborhood,
  city,
  image_path,
  active
from public.cooks
where active = true;

alter table public.cooks enable row level security;
alter table public.dishes enable row level security;
alter table public.customers enable row level security;
alter table public.food_requests enable row level security;
alter table public.food_request_lines enable row level security;

revoke all on public.cooks from anon, authenticated;
grant select on public.cooks_public to anon, authenticated;

create policy dishes_public_read on public.dishes
  for select to anon, authenticated
  using (available = true and public.cook_is_active(cook_id));

create policy customers_select_own on public.customers
  for select to authenticated
  using (id = auth.uid());

create policy customers_update_own on public.customers
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy food_requests_select_own on public.food_requests
  for select to authenticated
  using (customer_id = auth.uid());

create policy food_requests_insert_own on public.food_requests
  for insert to authenticated
  with check (customer_id = auth.uid());

create policy food_request_lines_select_own on public.food_request_lines
  for select to authenticated
  using (
    exists (
      select 1
      from public.food_requests
      where food_requests.id = food_request_lines.request_id
        and food_requests.customer_id = auth.uid()
    )
  );

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customers (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
