-- Products indexes
CREATE INDEX IF NOT EXISTS idx_products_category_id
  ON products (category_id);

CREATE INDEX IF NOT EXISTS idx_products_active_featured
  ON products (is_active, is_featured);

CREATE INDEX IF NOT EXISTS idx_products_slug
  ON products (slug);

-- Collections index
CREATE INDEX IF NOT EXISTS idx_collections_slug
  ON collections (slug);

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_user_id
  ON orders (user_id);

CREATE INDEX IF NOT EXISTS idx_orders_order_number
  ON orders (order_number);

CREATE INDEX IF NOT EXISTS idx_orders_order_status
  ON orders (order_status);

CREATE INDEX IF NOT EXISTS idx_orders_created_at_desc
  ON orders (created_at DESC);

-- Cart items indexes
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id
  ON cart_items (user_id);

CREATE INDEX IF NOT EXISTS idx_cart_items_session_id
  ON cart_items (session_id);

-- Reviews index
CREATE INDEX IF NOT EXISTS idx_reviews_product_id
  ON reviews (product_id);

-- Full-text search index on products
CREATE INDEX IF NOT EXISTS products_fts_idx
  ON products USING gin (
    to_tsvector(
      'english',
      name || ' ' || COALESCE(description, '') || ' ' || COALESCE(material, '')
    )
  );
