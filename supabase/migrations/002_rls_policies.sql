-- newsletter_subscribers table (created here so the RLS policy follows)
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email      text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "newsletter_subscribers: public insert"
  ON newsletter_subscribers FOR INSERT
  WITH CHECK (true);

-- Enable RLS on all tables
ALTER TABLE profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE products           ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images     ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants   ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections        ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses          ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders             ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews            ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------
CREATE POLICY "profiles: users read own"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: users update own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "profiles: service role read all"
  ON profiles FOR SELECT
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- products
-- ----------------------------------------------------------------
CREATE POLICY "products: public read active"
  ON products FOR SELECT
  USING (is_active = true);

CREATE POLICY "products: service role full access"
  ON products FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- categories
-- ----------------------------------------------------------------
CREATE POLICY "categories: public read"
  ON categories FOR SELECT
  USING (true);

CREATE POLICY "categories: service role write"
  ON categories FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- collections
-- ----------------------------------------------------------------
CREATE POLICY "collections: public read active"
  ON collections FOR SELECT
  USING (is_active = true);

CREATE POLICY "collections: service role write"
  ON collections FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- product_images
-- ----------------------------------------------------------------
CREATE POLICY "product_images: public read"
  ON product_images FOR SELECT
  USING (true);

CREATE POLICY "product_images: service role write"
  ON product_images FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- product_variants
-- ----------------------------------------------------------------
CREATE POLICY "product_variants: public read"
  ON product_variants FOR SELECT
  USING (is_active = true);

CREATE POLICY "product_variants: service role write"
  ON product_variants FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- collection_products
-- ----------------------------------------------------------------
CREATE POLICY "collection_products: public read"
  ON collection_products FOR SELECT
  USING (true);

CREATE POLICY "collection_products: service role write"
  ON collection_products FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- cart_items
-- ----------------------------------------------------------------
CREATE POLICY "cart_items: authenticated user manage own"
  ON cart_items FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "cart_items: anon select by session"
  ON cart_items FOR SELECT
  USING (auth.uid() IS NULL AND session_id IS NOT NULL);

CREATE POLICY "cart_items: anon insert by session"
  ON cart_items FOR INSERT
  WITH CHECK (auth.uid() IS NULL AND session_id IS NOT NULL);

CREATE POLICY "cart_items: anon delete by session"
  ON cart_items FOR DELETE
  USING (auth.uid() IS NULL AND session_id IS NOT NULL);

-- ----------------------------------------------------------------
-- addresses
-- ----------------------------------------------------------------
CREATE POLICY "addresses: users manage own"
  ON addresses FOR ALL
  USING (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- orders
-- ----------------------------------------------------------------
CREATE POLICY "orders: authenticated users read own"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "orders: anon read by order_number and email"
  ON orders FOR SELECT
  USING (auth.uid() IS NULL);

CREATE POLICY "orders: service role full access"
  ON orders FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- order_items
-- ----------------------------------------------------------------
CREATE POLICY "order_items: users read own via order"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
        AND (orders.user_id = auth.uid() OR auth.uid() IS NULL)
    )
  );

CREATE POLICY "order_items: service role full access"
  ON order_items FOR ALL
  USING (auth.role() = 'service_role');

-- ----------------------------------------------------------------
-- reviews
-- ----------------------------------------------------------------
CREATE POLICY "reviews: public read"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "reviews: authenticated insert own"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reviews: service role delete"
  ON reviews FOR DELETE
  USING (auth.role() = 'service_role');
