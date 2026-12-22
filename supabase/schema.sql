create extension if not exists "pgcrypto";

do $$ begin
  create type user_role as enum ('customer', 'viewer', 'owner');
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_status as enum ('active', 'hidden', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum
    ('pending', 'paid', 'shipped', 'delivered', 'refunded', 'cancelled', 'needs_review');
exception when duplicate_object then null; end $$;

do $$ begin
  create type review_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type discount_type as enum ('percent', 'fixed');
exception when duplicate_object then null; end $$;

create table if not exists profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text,
  role        user_role not null default 'customer',
  created_at  timestamptz not null default now()
);

create table if not exists categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  sort_order  int  not null default 0
);

create table if not exists products (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references categories (id),
  name         text not null,
  slug         text not null unique,
  description  text not null default '',
  fabric       text not null default '',
  fit          text not null default '',
  care         text not null default '',
  price_cents  int  not null check (price_cents >= 0),
  status       product_status not null default 'active',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_category_idx on products (category_id);

create table if not exists product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products (id) on delete cascade,
  color       text not null,
  url         text not null,
  alt         text not null default '',
  sort_order  int  not null default 0,
  unique (product_id, color, sort_order)
);

create table if not exists variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products (id) on delete cascade,
  color       text not null,
  size        text not null,
  sku         text not null unique,
  stock       int  not null default 0 check (stock >= 0),
  sort_order  int  not null default 0,
  unique (product_id, color, size)
);
create index if not exists variants_product_idx on variants (product_id);

create table if not exists discount_codes (
  id                uuid primary key default gen_random_uuid(),
  code              text not null unique,
  type              discount_type not null,
  value             int  not null check (value > 0),
  min_spend_cents   int  not null default 0,
  expires_at        timestamptz,
  usage_limit       int,
  times_used        int  not null default 0,
  active            boolean not null default true,
  created_at        timestamptz not null default now()
);

create sequence if not exists order_number_seq start 1001;

create table if not exists orders (
  id                 uuid primary key default gen_random_uuid(),
  number             text not null unique default ('PF-' || nextval('order_number_seq')),
  user_id            uuid references auth.users (id) on delete set null,
  email              text,
  status             order_status not null default 'pending',
  subtotal_cents     int not null,
  discount_cents     int not null default 0,
  shipping_cents     int not null default 0,
  tax_cents          int not null default 0,
  total_cents        int not null,
  discount_code_id   uuid references discount_codes (id),
  shipping_address   jsonb,
  shipping_method    text,
  stripe_session_id  text unique,
  stripe_payment_intent text,
  note               text,
  created_at         timestamptz not null default now(),
  paid_at            timestamptz,
  updated_at         timestamptz not null default now()
);
create index if not exists orders_user_idx on orders (user_id);
create index if not exists orders_status_idx on orders (status);

create table if not exists order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders (id) on delete cascade,
  variant_id        uuid references variants (id) on delete set null,
  product_id        uuid references products (id) on delete set null,
  product_name      text not null,
  color             text not null,
  size              text not null,
  unit_price_cents  int  not null,
  quantity          int  not null check (quantity > 0)
);
create index if not exists order_items_order_idx on order_items (order_id);

create table if not exists wishlist_items (
  user_id     uuid not null references auth.users (id) on delete cascade,
  product_id  uuid not null references products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products (id) on delete cascade,
  user_id     uuid references auth.users (id) on delete set null,
  author_name text not null default '',
  rating      int  not null check (rating between 1 and 5),
  body        text not null,
  status      review_status not null default 'pending',
  is_sample   boolean not null default false,
  created_at  timestamptz not null default now()
);
create unique index if not exists reviews_user_product_idx
  on reviews (product_id, user_id) where user_id is not null;

alter table profiles        enable row level security;
alter table categories      enable row level security;
alter table products        enable row level security;
alter table product_images  enable row level security;
alter table variants        enable row level security;
alter table orders          enable row level security;
alter table order_items     enable row level security;
alter table wishlist_items  enable row level security;
alter table reviews         enable row level security;
alter table discount_codes  enable row level security;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
