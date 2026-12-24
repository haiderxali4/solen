-- ============================================================================
-- 006_super_admin_control_center.sql
-- Complete Super Admin RBAC, Shoe Size Inventory, Promotions, Storefront CMS,
-- Order Audit Trail, Storage Bucket, Atomic Stock RPCs, and Activity Logging.
-- ============================================================================

-- 1. PROFILES: Expand roles, suspension, and internal notes
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN (
    'customer',
    'admin',
    'SUPER_ADMIN',
    'ADMIN',
    'INVENTORY_MANAGER',
    'ORDER_MANAGER',
    'CONTENT_MANAGER'
  ));

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_suspended boolean NOT NULL DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS internal_notes text;

-- 2. ADMIN_USERS: Dedicated staff & role permissions table
CREATE TABLE IF NOT EXISTS admin_users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  email        text NOT NULL UNIQUE,
  full_name    text,
  role         text NOT NULL DEFAULT 'ADMIN' CHECK (role IN (
    'SUPER_ADMIN',
    'ADMIN',
    'INVENTORY_MANAGER',
    'ORDER_MANAGER',
    'CONTENT_MANAGER'
  )),
  permissions  jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active    boolean NOT NULL DEFAULT true,
  is_suspended boolean NOT NULL DEFAULT false,
  invited_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- Protect designated Super Admin (adil@gmail.com) and last SUPER_ADMIN from removal/downgrade
CREATE OR REPLACE FUNCTION protect_super_admin()
RETURNS TRIGGER AS $$
DECLARE
  remaining_super_admins int;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF LOWER(OLD.email) = 'adil@gmail.com' THEN
      RAISE EXCEPTION 'Cannot delete the designated Super Admin account (adil@gmail.com).';
    END IF;
    IF OLD.role = 'SUPER_ADMIN' AND OLD.is_active AND NOT OLD.is_suspended THEN
      SELECT COUNT(*) INTO remaining_super_admins
      FROM admin_users
      WHERE role = 'SUPER_ADMIN' AND is_active = true AND is_suspended = false AND id <> OLD.id;
      IF remaining_super_admins = 0 THEN
        RAISE EXCEPTION 'Cannot remove the last active SUPER_ADMIN account.';
      END IF;
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF LOWER(OLD.email) = 'adil@gmail.com' AND (NEW.role <> 'SUPER_ADMIN' OR NEW.is_suspended = true OR NEW.is_active = false) THEN
      RAISE EXCEPTION 'Cannot downgrade or suspend the designated Super Admin account (adil@gmail.com).';
    END IF;
    IF OLD.role = 'SUPER_ADMIN' AND (NEW.role <> 'SUPER_ADMIN' OR NEW.is_suspended = true OR NEW.is_active = false) THEN
      SELECT COUNT(*) INTO remaining_super_admins
      FROM admin_users
      WHERE role = 'SUPER_ADMIN' AND is_active = true AND is_suspended = false AND id <> OLD.id;
      IF remaining_super_admins = 0 THEN
        RAISE EXCEPTION 'Cannot downgrade or suspend the last active SUPER_ADMIN account.';
      END IF;
    END IF;
    NEW.updated_at = now();
    RETURN NEW;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_super_admin ON admin_users;
CREATE TRIGGER trg_protect_super_admin
  BEFORE UPDATE OR DELETE ON admin_users
  FOR EACH ROW EXECUTE FUNCTION protect_super_admin();

-- 3. PRODUCTS: Publishing states, sale pricing, flags, tags, SEO
ALTER TABLE products ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published'
  CHECK (status IN ('draft', 'published', 'unpublished', 'archived'));
ALTER TABLE products ADD COLUMN IF NOT EXISTS sale_price numeric(10, 2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_new_arrival boolean NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_bestseller boolean NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS seo_title text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS seo_description text;

-- 4. COLLECTIONS: Featured flag
ALTER TABLE collections ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

-- 5. INVENTORY MOVEMENTS: Per-size & product stock audit log
CREATE TABLE IF NOT EXISTS inventory_movements (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  variant_id        uuid REFERENCES product_variants (id) ON DELETE SET NULL,
  size              text,
  previous_quantity int NOT NULL,
  new_quantity      int NOT NULL,
  delta             int NOT NULL,
  reason            text NOT NULL,
  reference_id      text,
  actor_id          uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- 6. ORDERS & ORDER STATUS HISTORY
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_number text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS internal_notes text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_code text;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_order_status_check;
ALTER TABLE orders
  ADD CONSTRAINT orders_order_status_check
  CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'));

CREATE TABLE IF NOT EXISTS order_status_history (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  previous_status text,
  new_status      text NOT NULL,
  note            text,
  actor_id        uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 7. PROMOTIONS & COUPON USAGES
CREATE TABLE IF NOT EXISTS promotions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code               text NOT NULL UNIQUE,
  name               text NOT NULL,
  description        text,
  discount_type      text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value     numeric(10, 2) NOT NULL CHECK (discount_value > 0),
  scope              text NOT NULL DEFAULT 'all' CHECK (scope IN ('all', 'product', 'collection')),
  target_ids         uuid[] NOT NULL DEFAULT '{}',
  min_order_amount   numeric(10, 2) NOT NULL DEFAULT 0,
  starts_at          timestamptz,
  expires_at         timestamptz,
  usage_limit        int,
  per_customer_limit int,
  usage_count        int NOT NULL DEFAULT 0,
  is_active          boolean NOT NULL DEFAULT true,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promotion_usages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  promotion_id    uuid NOT NULL REFERENCES promotions (id) ON DELETE CASCADE,
  order_id        uuid REFERENCES orders (id) ON DELETE SET NULL,
  user_id         uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  customer_email  text,
  discount_amount numeric(10, 2) NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 8. STOREFRONT CMS CONTENT
CREATE TABLE IF NOT EXISTS storefront_content (
  key          text PRIMARY KEY,
  data         jsonb NOT NULL DEFAULT '{}'::jsonb,
  draft_data   jsonb,
  is_published boolean NOT NULL DEFAULT true,
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- 9. ADMINISTRATIVE ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id       uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  actor_email    text,
  actor_role     text,
  action         text NOT NULL,
  resource_type  text NOT NULL,
  resource_id    text,
  previous_value jsonb,
  new_value      jsonb,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- 10. INDEXES
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_products_status ON products (status, is_active);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_product ON inventory_movements (product_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON order_status_history (order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_promotions_code ON promotions (UPPER(code));
CREATE INDEX IF NOT EXISTS idx_promotion_usages_lookup ON promotion_usages (promotion_id, customer_email);
CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_created ON admin_activity_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_resource ON admin_activity_logs (resource_type, resource_id);

-- 11. ATOMIC STOCK RPCs (Prevent overselling & keep product stock in sync)
CREATE OR REPLACE FUNCTION decrement_variant_stock(
  p_variant_id uuid,
  p_qty        int,
  p_order_id   text DEFAULT NULL
)
RETURNS TABLE(success boolean, new_stock int, product_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_prev int;
  v_next int;
  v_pid  uuid;
  v_size text;
BEGIN
  IF p_qty <= 0 THEN
    RETURN QUERY SELECT false, 0, NULL::uuid;
    RETURN;
  END IF;

  UPDATE product_variants
  SET stock_quantity = stock_quantity - p_qty
  WHERE id = p_variant_id
    AND is_active = true
    AND stock_quantity >= p_qty
  RETURNING stock_quantity + p_qty, stock_quantity, product_variants.product_id, size
  INTO v_prev, v_next, v_pid, v_size;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 0, NULL::uuid;
    RETURN;
  END IF;

  UPDATE products
  SET stock_quantity = COALESCE((
    SELECT SUM(pv.stock_quantity) FROM product_variants pv WHERE pv.product_id = v_pid AND pv.is_active = true
  ), 0),
  updated_at = now()
  WHERE id = v_pid;

  INSERT INTO inventory_movements (product_id, variant_id, size, previous_quantity, new_quantity, delta, reason, reference_id)
  VALUES (v_pid, p_variant_id, v_size, v_prev, v_next, -p_qty, 'order_placed', p_order_id);

  RETURN QUERY SELECT true, v_next, v_pid;
END;
$$;

CREATE OR REPLACE FUNCTION restore_order_stock(
  p_order_id uuid,
  p_actor_id uuid DEFAULT NULL,
  p_reason   text DEFAULT 'order_cancelled'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  item RECORD;
  v_prev int;
  v_next int;
BEGIN
  FOR item IN
    SELECT oi.product_id, oi.variant_id, oi.size, oi.quantity
    FROM order_items oi
    WHERE oi.order_id = p_order_id
  LOOP
    IF item.variant_id IS NOT NULL THEN
      UPDATE product_variants
      SET stock_quantity = stock_quantity + item.quantity
      WHERE id = item.variant_id
      RETURNING stock_quantity - item.quantity, stock_quantity INTO v_prev, v_next;

      IF FOUND THEN
        INSERT INTO inventory_movements (product_id, variant_id, size, previous_quantity, new_quantity, delta, reason, reference_id, actor_id)
        VALUES (item.product_id, item.variant_id, item.size, v_prev, v_next, item.quantity, p_reason, p_order_id::text, p_actor_id);
      END IF;
    ELSE
      UPDATE products
      SET stock_quantity = stock_quantity + item.quantity
      WHERE id = item.product_id
      RETURNING stock_quantity - item.quantity, stock_quantity INTO v_prev, v_next;

      IF FOUND THEN
        INSERT INTO inventory_movements (product_id, variant_id, size, previous_quantity, new_quantity, delta, reason, reference_id, actor_id)
        VALUES (item.product_id, NULL, item.size, v_prev, v_next, item.quantity, p_reason, p_order_id::text, p_actor_id);
      END IF;
    END IF;

    UPDATE products
    SET stock_quantity = COALESCE((
      SELECT SUM(pv.stock_quantity) FROM product_variants pv WHERE pv.product_id = item.product_id AND pv.is_active = true
    ), stock_quantity),
    updated_at = now()
    WHERE id = item.product_id;
  END LOOP;
END;
$$;

-- 12. ROW LEVEL SECURITY POLICIES FOR NEW TABLES
ALTER TABLE admin_users           ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements   ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions            ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_usages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE storefront_content    ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_activity_logs   ENABLE ROW LEVEL SECURITY;

-- Service role full access
DROP POLICY IF EXISTS "admin_users: service role" ON admin_users;
CREATE POLICY "admin_users: service role" ON admin_users FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "inventory_movements: service role" ON inventory_movements;
CREATE POLICY "inventory_movements: service role" ON inventory_movements FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "order_status_history: service role" ON order_status_history;
CREATE POLICY "order_status_history: service role" ON order_status_history FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "promotions: public read active" ON promotions;
CREATE POLICY "promotions: public read active" ON promotions FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "promotions: service role" ON promotions;
CREATE POLICY "promotions: service role" ON promotions FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "promotion_usages: service role" ON promotion_usages;
CREATE POLICY "promotion_usages: service role" ON promotion_usages FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "storefront_content: public read published" ON storefront_content;
CREATE POLICY "storefront_content: public read published" ON storefront_content FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "storefront_content: service role" ON storefront_content;
CREATE POLICY "storefront_content: service role" ON storefront_content FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "admin_activity_logs: service role" ON admin_activity_logs;
CREATE POLICY "admin_activity_logs: service role" ON admin_activity_logs FOR ALL USING (auth.role() = 'service_role');

-- 13. STORAGE BUCKET FOR PRODUCT & COLLECTION IMAGES
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "product-media: public read" ON storage.objects;
CREATE POLICY "product-media: public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-media');

DROP POLICY IF EXISTS "product-media: service role write" ON storage.objects;
CREATE POLICY "product-media: service role write"
  ON storage.objects FOR ALL
  USING (bucket_id = 'product-media' AND auth.role() = 'service_role');

-- 14. SEED SUPER ADMIN (adil@gmail.com) & DEFAULT STOREFRONT CONTENT / SETTINGS
INSERT INTO profiles (id, full_name, email, role)
SELECT id, COALESCE(raw_user_meta_data->>'full_name', 'Adil'), email, 'SUPER_ADMIN'
FROM auth.users
WHERE LOWER(email) = 'adil@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'SUPER_ADMIN', email = EXCLUDED.email;

INSERT INTO admin_users (user_id, email, full_name, role, permissions, is_active, is_suspended)
SELECT id, LOWER(email), COALESCE(raw_user_meta_data->>'full_name', 'Adil'), 'SUPER_ADMIN', '["*"]'::jsonb, true, false
FROM auth.users
WHERE LOWER(email) = 'adil@gmail.com'
ON CONFLICT (email) DO UPDATE SET role = 'SUPER_ADMIN', permissions = '["*"]'::jsonb, is_active = true, is_suspended = false;

INSERT INTO settings (key, value) VALUES
  ('store_name', 'THRIFTKICKS'),
  ('store_description', 'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.'),
  ('contact_email', 'support@thriftkicks.com'),
  ('contact_phone', '+92 300 0000000'),
  ('currency', 'PKR'),
  ('shipping_fee', '0'),
  ('free_shipping_threshold', '15000'),
  ('tax_rate', '0'),
  ('announcement_message', 'Complimentary shipping on orders over PKR 15,000')
ON CONFLICT (key) DO NOTHING;

INSERT INTO storefront_content (key, data, is_published) VALUES
  ('hero', '{"eyebrow": "THRIFTKICKS Footwear", "heading": "Defined by Every Step.", "description": "Restrained silhouettes, considered proportions, and quiet confidence for everyday movement.", "primaryCtaLabel": "Shop Footwear", "primaryCtaHref": "/shop", "secondaryCtaLabel": "Collections", "secondaryCtaHref": "/collections", "imageUrl": ""}'::jsonb, true),
  ('announcement_bar', '{"enabled": false, "text": "Complimentary shipping on orders over PKR 15,000", "link": "/shop"}'::jsonb, true),
  ('homepage_sections', '{"sections": [{"id": "showcase", "label": "Diagonal Shoe Showcase", "visible": true}, {"id": "featured_collections", "label": "Featured Collections", "visible": true}, {"id": "featured_products", "label": "Featured Products", "visible": true}, {"id": "brand_story", "label": "Brand Story", "visible": true}, {"id": "newsletter", "label": "Newsletter", "visible": true}]}'::jsonb, true),
  ('navigation', '{"links": [{"label": "Shop", "href": "/shop"}, {"label": "Collections", "href": "/collections"}, {"label": "New Arrivals", "href": "/shop?sort=newest"}, {"label": "About", "href": "/about"}]}'::jsonb, true),
  ('footer', '{"tagline": "Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.", "copyright": "© 2026 THRIFTKICKS. All rights reserved."}'::jsonb, true)
ON CONFLICT (key) DO NOTHING;
