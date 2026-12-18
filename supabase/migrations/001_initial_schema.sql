-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- profiles
CREATE TABLE IF NOT EXISTS profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name   text,
  email       text,
  phone       text,
  role        text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  avatar_url  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- categories
CREATE TABLE IF NOT EXISTS categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  slug        text NOT NULL UNIQUE,
  description text,
  image_url   text,
  sort_order  int
);

-- collections
CREATE TABLE IF NOT EXISTS collections (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text NOT NULL,
  slug           text NOT NULL UNIQUE,
  description    text,
  hero_image_url text,
  is_active      boolean NOT NULL DEFAULT true,
  sort_order     int,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- products
CREATE TABLE IF NOT EXISTS products (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name               text NOT NULL,
  slug               text NOT NULL UNIQUE,
  description        text,
  short_description  text,
  price              numeric(10, 2) NOT NULL,
  compare_at_price   numeric(10, 2),
  cost_price         numeric(10, 2),
  sku                text UNIQUE,
  category_id        uuid REFERENCES categories (id) ON DELETE SET NULL,
  is_active          boolean NOT NULL DEFAULT true,
  is_featured        boolean NOT NULL DEFAULT false,
  stock_quantity     int NOT NULL DEFAULT 0,
  weight_grams       int,
  material           text,
  care_instructions  text,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

-- product_images
CREATE TABLE IF NOT EXISTS product_images (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  url         text NOT NULL,
  alt_text    text,
  sort_order  int NOT NULL DEFAULT 0,
  is_primary  boolean NOT NULL DEFAULT false
);

-- product_variants
CREATE TABLE IF NOT EXISTS product_variants (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id     uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  size           text,
  color          text,
  sku            text UNIQUE,
  price_override numeric(10, 2),
  stock_quantity int NOT NULL DEFAULT 0,
  is_active      boolean NOT NULL DEFAULT true
);

-- collection_products
CREATE TABLE IF NOT EXISTS collection_products (
  collection_id  uuid NOT NULL REFERENCES collections (id) ON DELETE CASCADE,
  product_id     uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  sort_order     int,
  PRIMARY KEY (collection_id, product_id)
);

-- cart_items
CREATE TABLE IF NOT EXISTS cart_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES auth.users ON DELETE CASCADE,
  session_id  text,
  product_id  uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  variant_id  uuid REFERENCES product_variants (id) ON DELETE SET NULL,
  quantity    int NOT NULL DEFAULT 1,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- addresses
CREATE TABLE IF NOT EXISTS addresses (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  label         text NOT NULL DEFAULT 'Home',
  full_name     text NOT NULL,
  phone         text,
  address_line1 text NOT NULL,
  address_line2 text,
  city          text NOT NULL,
  state         text,
  postal_code   text,
  country       text NOT NULL DEFAULT 'PK',
  is_default    boolean NOT NULL DEFAULT false
);

-- orders
CREATE TABLE IF NOT EXISTS orders (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number           text NOT NULL UNIQUE DEFAULT 'SOL-' || extract(epoch FROM now())::bigint,
  user_id                uuid REFERENCES auth.users ON DELETE SET NULL,
  email                  text NOT NULL,
  address_id             uuid REFERENCES addresses (id) ON DELETE SET NULL,
  shipping_address       jsonb NOT NULL,
  billing_address        jsonb,
  subtotal               numeric(10, 2) NOT NULL,
  shipping_fee           numeric(10, 2) NOT NULL DEFAULT 0,
  discount_amount        numeric(10, 2) NOT NULL DEFAULT 0,
  total                  numeric(10, 2) NOT NULL,
  payment_method         text CHECK (payment_method IN ('cod', 'safepay')),
  payment_status         text NOT NULL DEFAULT 'pending',
  order_status           text NOT NULL DEFAULT 'pending',
  safepay_token          text,
  safepay_transaction_id text,
  notes                  text,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now()
);

-- order_items
CREATE TABLE IF NOT EXISTS order_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id    uuid NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  variant_id    uuid REFERENCES product_variants (id) ON DELETE SET NULL,
  product_name  text NOT NULL,
  variant_label text,
  price         numeric(10, 2) NOT NULL,
  quantity      int NOT NULL,
  subtotal      numeric(10, 2) NOT NULL
);

-- reviews
CREATE TABLE IF NOT EXISTS reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  rating      int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       text,
  body        text,
  is_verified boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
