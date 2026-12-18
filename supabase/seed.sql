-- SOLĒN seed data
-- Development seed: collections, categories, products, images, variants

-- ----------------------------------------------------------------
-- Collections
-- ----------------------------------------------------------------
INSERT INTO collections (id, name, slug, description, hero_image_url, is_active, sort_order) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Artisan Series',       'artisan-series',       'Handcrafted shoes born from generations of cobbling tradition. Each pair takes over 40 hours to complete.',  '/images/collections/artisan-series-hero.jpg',   true, 1),
  ('c1000000-0000-0000-0000-000000000002', 'Urban Essentials',     'urban-essentials',     'Refined silhouettes built for the modern city. Clean lines meet premium leather in everyday luxury.',         '/images/collections/urban-essentials-hero.jpg', true, 2),
  ('c1000000-0000-0000-0000-000000000003', 'Heritage Collection',  'heritage-collection',  'Timeless designs inspired by classic British and Italian footwear archives. Built to outlast trends.',        '/images/collections/heritage-collection-hero.jpg', true, 3)
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------
-- Categories
-- ----------------------------------------------------------------
INSERT INTO categories (id, name, slug, description, sort_order) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Oxford',  'oxford',  'Cap-toe and plain-toe Oxfords for formal occasions and business dress.',   1),
  ('a1000000-0000-0000-0000-000000000002', 'Derby',   'derby',   'Open-lacing Derbies offering a relaxed yet polished silhouette.',          2),
  ('a1000000-0000-0000-0000-000000000003', 'Loafer',  'loafer',  'Slip-on loafers ranging from penny classics to tassel-adorned styles.',    3)
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------
-- Products
-- ----------------------------------------------------------------
INSERT INTO products (id, name, slug, description, short_description, price, compare_at_price, sku, category_id, is_active, is_featured, stock_quantity, weight_grams, material, care_instructions) VALUES
  (
    'p1000000-0000-0000-0000-000000000001',
    'Karachi Cap-Toe Oxford',
    'karachi-cap-toe-oxford',
    'The pinnacle of SOLĒN craftsmanship. Full-grain calf leather upper with hand-stitched cap-toe detailing, leather outsole, and 360° Goodyear welt construction. A shoe that gains character with every wear.',
    'Goodyear-welted cap-toe Oxford in full-grain calf leather.',
    32500.00, 38000.00,
    'SOL-OXF-KHI-001',
    'a1000000-0000-0000-0000-000000000001',
    true, true, 42, 820,
    'Full-grain calf leather upper, leather lining, leather outsole',
    'Apply cream polish with a soft cloth. Brush with a horsehair brush. Use cedar shoe trees after each wear. Keep away from direct sunlight.'
  ),
  (
    'p1000000-0000-0000-0000-000000000002',
    'Lahore Plain-Toe Blucher',
    'lahore-plain-toe-blucher',
    'Understated elegance in a clean plain-toe silhouette. Vegetable-tanned leather uppers develop a rich patina over time. Blake-stitched construction keeps the profile slim and the weight minimal.',
    'Slim plain-toe Blucher in vegetable-tanned leather.',
    27500.00, NULL,
    'SOL-OXF-LHR-002',
    'a1000000-0000-0000-0000-000000000001',
    true, false, 35, 780,
    'Vegetable-tanned leather upper, leather lining, rubber outsole',
    'Clean with a damp cloth. Condition monthly with a colourless leather conditioner. Store with shoe trees inserted.'
  ),
  (
    'p1000000-0000-0000-0000-000000000003',
    'Islamabad Derby Brogue',
    'islamabad-derby-brogue',
    'Full perforated broguing across a classic open-lacing Derby last. Antiqued tan calf leather with storm welt and commando rubber sole — equally at home on a cobbled street or a boardroom floor.',
    'Full brogue Derby in antiqued tan calf leather.',
    29900.00, 34000.00,
    'SOL-DRB-ISB-003',
    'a1000000-0000-0000-0000-000000000002',
    true, true, 28, 850,
    'Antiqued tan calf leather, leather lining, commando rubber outsole',
    'Use a tan shoe cream to maintain colour. Brush out any dirt before polishing. Re-sole at a cobbler when heel shows significant wear.'
  ),
  (
    'p1000000-0000-0000-0000-000000000004',
    'Clifton Suede Derby',
    'clifton-suede-derby',
    'Luxurious Italian suede in a soft mid-grey tone. The Clifton last gives a slightly rounder, more relaxed toe profile perfect for smart-casual dressing. Crepe rubber sole for all-day comfort.',
    'Smart-casual Derby in Italian mid-grey suede.',
    24500.00, NULL,
    'SOL-DRB-CLF-004',
    'a1000000-0000-0000-0000-000000000002',
    true, false, 50, 760,
    'Italian suede upper, leather lining, crepe rubber outsole',
    'Brush suede regularly with a suede brush. Use a suede eraser for scuffs. Protect with a suede water-repellent spray.'
  ),
  (
    'p1000000-0000-0000-0000-000000000005',
    'DHA Penny Loafer',
    'dha-penny-loafer',
    'The house penny loafer. Smooth black calf leather with a hand-sewn moccasin vamp and classic penny slot. Leather outsole with a stacked leather heel. The perfect shoe that requires no breaking in.',
    'Classic hand-sewn penny loafer in black calf leather.',
    22000.00, 26000.00,
    'SOL-LFR-DHA-005',
    'a1000000-0000-0000-0000-000000000003',
    true, true, 60, 700,
    'Smooth black calf leather, leather lining, leather outsole with stacked heel',
    'Polish regularly with a black wax polish. Use a soft cloth to buff to a high shine. Condition the leather every 2–3 months.'
  ),
  (
    'p1000000-0000-0000-0000-000000000006',
    'Gulberg Tassel Loafer',
    'gulberg-tassel-loafer',
    'Elevated casual dressing in a hand-tied tassel loafer. Dark cognac leather ages beautifully to a rich amber. Split-toe construction and leather sole. The choice of those who know.',
    'Hand-tied tassel loafer in dark cognac leather.',
    25500.00, NULL,
    'SOL-LFR-GLB-006',
    'a1000000-0000-0000-0000-000000000003',
    true, false, 33, 720,
    'Dark cognac calf leather, leather lining, leather outsole',
    'Apply a matching cognac cream polish. Avoid soaking in water. Cedar shoe trees essential to maintain shape.'
  ),
  (
    'p1000000-0000-0000-0000-000000000007',
    'Seaview Monk Strap',
    'seaview-monk-strap',
    'Single monk strap with a solid gold-tone buckle. Dark brown museum calf leather with a subtle sheen that catches the light. Goodyear welted for longevity. A statement piece with quiet confidence.',
    'Single monk strap in dark brown museum calf leather.',
    31000.00, 36000.00,
    'SOL-MNK-SEA-007',
    'a1000000-0000-0000-0000-000000000002',
    true, true, 20, 800,
    'Museum calf leather, leather lining, leather outsole',
    'Condition with a colourless leather cream to preserve the museum finish. Polish lightly. Keep the buckle clean and dry.'
  )
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------
-- Product images
-- ----------------------------------------------------------------
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
  ('p1000000-0000-0000-0000-000000000001', '/images/products/karachi-cap-toe-oxford-1.jpg', 'Karachi Cap-Toe Oxford — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000001', '/images/products/karachi-cap-toe-oxford-2.jpg', 'Karachi Cap-Toe Oxford — side profile', 1, false),
  ('p1000000-0000-0000-0000-000000000001', '/images/products/karachi-cap-toe-oxford-3.jpg', 'Karachi Cap-Toe Oxford — sole detail', 2, false),

  ('p1000000-0000-0000-0000-000000000002', '/images/products/lahore-plain-toe-blucher-1.jpg', 'Lahore Plain-Toe Blucher — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000002', '/images/products/lahore-plain-toe-blucher-2.jpg', 'Lahore Plain-Toe Blucher — side profile', 1, false),

  ('p1000000-0000-0000-0000-000000000003', '/images/products/islamabad-derby-brogue-1.jpg', 'Islamabad Derby Brogue — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000003', '/images/products/islamabad-derby-brogue-2.jpg', 'Islamabad Derby Brogue — brogue detail', 1, false),
  ('p1000000-0000-0000-0000-000000000003', '/images/products/islamabad-derby-brogue-3.jpg', 'Islamabad Derby Brogue — heel view', 2, false),

  ('p1000000-0000-0000-0000-000000000004', '/images/products/clifton-suede-derby-1.jpg', 'Clifton Suede Derby — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000004', '/images/products/clifton-suede-derby-2.jpg', 'Clifton Suede Derby — suede texture detail', 1, false),

  ('p1000000-0000-0000-0000-000000000005', '/images/products/dha-penny-loafer-1.jpg', 'DHA Penny Loafer — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000005', '/images/products/dha-penny-loafer-2.jpg', 'DHA Penny Loafer — penny slot detail', 1, false),
  ('p1000000-0000-0000-0000-000000000005', '/images/products/dha-penny-loafer-3.jpg', 'DHA Penny Loafer — sole view', 2, false),

  ('p1000000-0000-0000-0000-000000000006', '/images/products/gulberg-tassel-loafer-1.jpg', 'Gulberg Tassel Loafer — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000006', '/images/products/gulberg-tassel-loafer-2.jpg', 'Gulberg Tassel Loafer — tassel detail', 1, false),

  ('p1000000-0000-0000-0000-000000000007', '/images/products/seaview-monk-strap-1.jpg', 'Seaview Monk Strap — front three-quarter view', 0, true),
  ('p1000000-0000-0000-0000-000000000007', '/images/products/seaview-monk-strap-2.jpg', 'Seaview Monk Strap — buckle detail', 1, false),
  ('p1000000-0000-0000-0000-000000000007', '/images/products/seaview-monk-strap-3.jpg', 'Seaview Monk Strap — museum leather detail', 2, false);

-- ----------------------------------------------------------------
-- Product variants (sizes UK 7–11, two colours per product)
-- ----------------------------------------------------------------
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, is_active) VALUES
  -- Karachi Cap-Toe Oxford — Black
  ('p1000000-0000-0000-0000-000000000001', 'UK 7',  'Black', 'SOL-OXF-KHI-001-BLK-7',  6, true),
  ('p1000000-0000-0000-0000-000000000001', 'UK 8',  'Black', 'SOL-OXF-KHI-001-BLK-8',  8, true),
  ('p1000000-0000-0000-0000-000000000001', 'UK 9',  'Black', 'SOL-OXF-KHI-001-BLK-9',  10, true),
  ('p1000000-0000-0000-0000-000000000001', 'UK 10', 'Black', 'SOL-OXF-KHI-001-BLK-10', 8, true),
  ('p1000000-0000-0000-0000-000000000001', 'UK 11', 'Black', 'SOL-OXF-KHI-001-BLK-11', 4, true),
  -- Karachi Cap-Toe Oxford — Dark Brown
  ('p1000000-0000-0000-0000-000000000001', 'UK 7',  'Dark Brown', 'SOL-OXF-KHI-001-DBR-7',  3, true),
  ('p1000000-0000-0000-0000-000000000001', 'UK 8',  'Dark Brown', 'SOL-OXF-KHI-001-DBR-8',  3, true),

  -- Lahore Plain-Toe Blucher — Black
  ('p1000000-0000-0000-0000-000000000002', 'UK 7',  'Black', 'SOL-OXF-LHR-002-BLK-7',  5, true),
  ('p1000000-0000-0000-0000-000000000002', 'UK 8',  'Black', 'SOL-OXF-LHR-002-BLK-8',  8, true),
  ('p1000000-0000-0000-0000-000000000002', 'UK 9',  'Black', 'SOL-OXF-LHR-002-BLK-9',  10, true),
  ('p1000000-0000-0000-0000-000000000002', 'UK 10', 'Black', 'SOL-OXF-LHR-002-BLK-10', 7, true),
  ('p1000000-0000-0000-0000-000000000002', 'UK 11', 'Black', 'SOL-OXF-LHR-002-BLK-11', 5, true),

  -- Islamabad Derby Brogue — Tan
  ('p1000000-0000-0000-0000-000000000003', 'UK 7',  'Tan', 'SOL-DRB-ISB-003-TAN-7',  4, true),
  ('p1000000-0000-0000-0000-000000000003', 'UK 8',  'Tan', 'SOL-DRB-ISB-003-TAN-8',  7, true),
  ('p1000000-0000-0000-0000-000000000003', 'UK 9',  'Tan', 'SOL-DRB-ISB-003-TAN-9',  9, true),
  ('p1000000-0000-0000-0000-000000000003', 'UK 10', 'Tan', 'SOL-DRB-ISB-003-TAN-10', 5, true),
  ('p1000000-0000-0000-0000-000000000003', 'UK 11', 'Tan', 'SOL-DRB-ISB-003-TAN-11', 3, true),

  -- Clifton Suede Derby — Mid Grey
  ('p1000000-0000-0000-0000-000000000004', 'UK 7',  'Mid Grey', 'SOL-DRB-CLF-004-GRY-7',  8, true),
  ('p1000000-0000-0000-0000-000000000004', 'UK 8',  'Mid Grey', 'SOL-DRB-CLF-004-GRY-8',  12, true),
  ('p1000000-0000-0000-0000-000000000004', 'UK 9',  'Mid Grey', 'SOL-DRB-CLF-004-GRY-9',  14, true),
  ('p1000000-0000-0000-0000-000000000004', 'UK 10', 'Mid Grey', 'SOL-DRB-CLF-004-GRY-10', 10, true),
  ('p1000000-0000-0000-0000-000000000004', 'UK 11', 'Mid Grey', 'SOL-DRB-CLF-004-GRY-11', 6, true),

  -- DHA Penny Loafer — Black
  ('p1000000-0000-0000-0000-000000000005', 'UK 7',  'Black', 'SOL-LFR-DHA-005-BLK-7',  10, true),
  ('p1000000-0000-0000-0000-000000000005', 'UK 8',  'Black', 'SOL-LFR-DHA-005-BLK-8',  14, true),
  ('p1000000-0000-0000-0000-000000000005', 'UK 9',  'Black', 'SOL-LFR-DHA-005-BLK-9',  16, true),
  ('p1000000-0000-0000-0000-000000000005', 'UK 10', 'Black', 'SOL-LFR-DHA-005-BLK-10', 12, true),
  ('p1000000-0000-0000-0000-000000000005', 'UK 11', 'Black', 'SOL-LFR-DHA-005-BLK-11', 8, true),

  -- Gulberg Tassel Loafer — Dark Cognac
  ('p1000000-0000-0000-0000-000000000006', 'UK 7',  'Dark Cognac', 'SOL-LFR-GLB-006-COG-7',  5, true),
  ('p1000000-0000-0000-0000-000000000006', 'UK 8',  'Dark Cognac', 'SOL-LFR-GLB-006-COG-8',  8, true),
  ('p1000000-0000-0000-0000-000000000006', 'UK 9',  'Dark Cognac', 'SOL-LFR-GLB-006-COG-9',  10, true),
  ('p1000000-0000-0000-0000-000000000006', 'UK 10', 'Dark Cognac', 'SOL-LFR-GLB-006-COG-10', 7, true),
  ('p1000000-0000-0000-0000-000000000006', 'UK 11', 'Dark Cognac', 'SOL-LFR-GLB-006-COG-11', 3, true),

  -- Seaview Monk Strap — Dark Brown
  ('p1000000-0000-0000-0000-000000000007', 'UK 7',  'Dark Brown', 'SOL-MNK-SEA-007-DBR-7',  3, true),
  ('p1000000-0000-0000-0000-000000000007', 'UK 8',  'Dark Brown', 'SOL-MNK-SEA-007-DBR-8',  5, true),
  ('p1000000-0000-0000-0000-000000000007', 'UK 9',  'Dark Brown', 'SOL-MNK-SEA-007-DBR-9',  7, true),
  ('p1000000-0000-0000-0000-000000000007', 'UK 10', 'Dark Brown', 'SOL-MNK-SEA-007-DBR-10', 4, true),
  ('p1000000-0000-0000-0000-000000000007', 'UK 11', 'Dark Brown', 'SOL-MNK-SEA-007-DBR-11', 1, true)
ON CONFLICT (sku) DO NOTHING;

-- ----------------------------------------------------------------
-- Collection → product links
-- ----------------------------------------------------------------
INSERT INTO collection_products (collection_id, product_id, sort_order) VALUES
  -- Artisan Series: hand-crafted pieces
  ('c1000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000001', 1),
  ('c1000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000006', 2),
  ('c1000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000007', 3),

  -- Urban Essentials: everyday luxury
  ('c1000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000002', 1),
  ('c1000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000004', 2),
  ('c1000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000005', 3),

  -- Heritage Collection: classic designs
  ('c1000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000003', 1),
  ('c1000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000001', 2),
  ('c1000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000007', 3)
ON CONFLICT (collection_id, product_id) DO NOTHING;
