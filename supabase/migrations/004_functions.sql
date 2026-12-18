-- Full-text product search
CREATE OR REPLACE FUNCTION search_products(
  query    text,
  limit_n  int DEFAULT 20,
  offset_n int DEFAULT 0
)
RETURNS SETOF products
LANGUAGE sql
STABLE
AS $$
  SELECT p.*
  FROM products p
  WHERE
    p.is_active = true
    AND to_tsvector('english',
          p.name || ' ' ||
          COALESCE(p.description, '') || ' ' ||
          COALESCE(p.material, ''))
        @@ plainto_tsquery('english', query)
  ORDER BY
    ts_rank(
      to_tsvector('english',
        p.name || ' ' ||
        COALESCE(p.description, '') || ' ' ||
        COALESCE(p.material, '')),
      plainto_tsquery('english', query)
    ) DESC
  LIMIT limit_n
  OFFSET offset_n;
$$;

-- Merge guest cart into authenticated user cart
CREATE OR REPLACE FUNCTION merge_guest_cart(
  p_user_id   uuid,
  p_session_id text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Upsert guest items into the user's cart
  INSERT INTO cart_items (user_id, session_id, product_id, variant_id, quantity)
  SELECT
    p_user_id,
    NULL,
    g.product_id,
    g.variant_id,
    g.quantity
  FROM cart_items g
  WHERE g.session_id = p_session_id
    AND g.user_id IS NULL
  ON CONFLICT (user_id, product_id, variant_id) DO UPDATE
    SET quantity = cart_items.quantity + EXCLUDED.quantity;

  -- Remove guest cart items
  DELETE FROM cart_items
  WHERE session_id = p_session_id
    AND user_id IS NULL;
END;
$$;
