# Implementation Plan — SOLĒN Premium Footwear E-Commerce

> **Architecture notes** (decisions made during exploration):
>
> - **Next.js 16 with `cacheComponents: true`** — `use cache` directive replaces `fetch()` cache options throughout. All data-fetching Server Components use `'use cache'` at function scope.
> - **`params` / `searchParams` are Promises** — every dynamic page must `await params` / `await searchParams`. The existing stubs already follow this pattern (see `app/(store)/product/[slug]/page.tsx`).
> - **Zustand is not installed** — cart state uses React Context + `useReducer` stored in `lib/store/cart-context.tsx`.
> - **Tailwind v4** — class names reference CSS custom properties directly (`bg-solen-off-white`, `font-editorial`). No config file; tokens live in `app/globals.css` `@theme` block.
> - **Admin auth** — middleware guards `/admin/*`, but role check (profile.role = 'admin') happens in `app/admin/layout.tsx` via a server-side Supabase query, as the middleware comment already states.
> - **Safepay abstraction** — a thin wrapper in `lib/payments/safepay.ts`; `lib/payments/index.ts` dispatches COD vs Safepay. No external Safepay SDK exists; calls are raw fetch to their REST API.
> - **Path alias** — `@/*` maps to `./*` (repo root), confirmed in `tsconfig.json`.

---

- [ ] 1. **TypeScript type definitions**
      Create `types/database.ts` with the full `Database` interface (Tables: profiles, products, product_images, product_variants, collections, collection_products, categories, cart_items, orders, order_items, addresses, reviews — each with Row/Insert/Update subtypes). Create `types/cart.ts` (CartItem, CartState, CartItemInsert), `types/order.ts` (Order, OrderItem, OrderStatus enum, PaymentMethod enum), `types/payment.ts` (PaymentIntent, SafepayCheckoutSession, PaymentResult). Create `types/index.ts` re-exporting all plus convenience aliases (Product, ProductVariant, Collection, Profile).
      Files: `types/database.ts`, `types/cart.ts`, `types/order.ts`, `types/payment.ts`, `types/index.ts`
      Verify: `npm run build` — zero TypeScript errors.

- [ ] 2. **Supabase client utilities**
      Create `lib/supabase/client.ts` (browser singleton via `createBrowserClient`), `lib/supabase/server.ts` (async factory via `createServerClient` + `cookies()`), `lib/supabase/admin.ts` (service-role client, server-only). Update `middleware.ts` to call an `updateSession()` helper from `lib/supabase/middleware.ts`; preserve existing admin/account route guards. All clients typed with the `Database` generic from step 1.
      Files: `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/admin.ts`, `lib/supabase/middleware.ts`, `middleware.ts`
      Verify: `npm run build` — no errors; existing middleware still compiles.

- [ ] 3. **Database migrations**
      Create four migration SQL files. `001_initial_schema.sql`: extensions (uuid-ossp, pg_trgm), all 12 tables with constraints, defaults, and FK relationships as described in FEAT-001. `002_rls_policies.sql`: enable RLS on every table, define customer/anon/admin policies including session-based anon cart access. `003_indexes.sql`: indexes on hot query paths plus a GIN full-text index on products. `004_functions.sql`: `search_products()` RPC and `merge_guest_cart()` function. `005_settings_table.sql`: key/value settings table with admin-only RLS.
      Files: `supabase/migrations/001_initial_schema.sql`, `002_rls_policies.sql`, `003_indexes.sql`, `004_functions.sql`, `005_settings_table.sql`
      Verify: Files are syntactically valid SQL (no `npm` command available without a live Supabase project; verify by running `npm run build` to confirm no import errors from types that reference these table shapes).

- [ ] 4. **Seed data**
      Populate `supabase/seed.sql` with 3 collections (Artisan Series, Urban Essentials, Heritage Collection), 3 categories (Oxford, Derby, Loafer), 7 products with realistic SOLĒN data (name, slug, PKR prices, material, descriptions, is_featured flags), product_images rows using `/images/products/<slug>-*.jpg` paths, product_variants with sizes/colors/stock, collection_products join rows.
      Files: `supabase/seed.sql`
      Verify: `npm run build` — no errors. SQL syntax check by reviewing for balanced parentheses and correct INSERT syntax.

- [ ] 5. **Utility helpers**
      Create `lib/utils/cn.ts` (clsx + tailwind-merge `cn()` function), `lib/utils/format.ts` (formatPrice with Intl.NumberFormat PKR, formatDate, truncate, slugify), `lib/utils/index.ts` barrel export. Write unit tests `tests/unit/utils/cn.test.ts` and `tests/unit/utils/format.test.ts`.
      Files: `lib/utils/cn.ts`, `lib/utils/format.ts`, `lib/utils/index.ts`, `tests/unit/utils/cn.test.ts`, `tests/unit/utils/format.test.ts`
      Verify: `npm run test` — both utility test files pass.

- [ ] 6. **Brand design system primitives**
      Create `components/ui/logo.tsx` (inline SVG SOLĒN wordmark, dark/light variants), `components/ui/button.tsx` (CVA variants: primary/secondary/ghost/link; sizes sm/md/lg; asChild via Radix Slot), `components/ui/input.tsx` (with label, error, forwarded ref), `components/ui/badge.tsx` (default/success/warning/destructive variants), `components/ui/toast.tsx` (Radix Toast wrapper + `useToast` hook), `components/ui/dialog.tsx` (Radix Dialog wrapper), `components/ui/select.tsx` (Radix Select wrapper), `components/ui/index.ts` barrel.
      Files: `components/ui/logo.tsx`, `components/ui/button.tsx`, `components/ui/input.tsx`, `components/ui/badge.tsx`, `components/ui/toast.tsx`, `components/ui/dialog.tsx`, `components/ui/select.tsx`, `components/ui/index.ts`
      Write tests: `tests/unit/components/button.test.tsx`, `tests/unit/components/badge.test.tsx`
      Verify: `npm run test` — component tests pass. `npm run build` — no errors.

- [ ] 7. **Layout components and layout wrappers**
      Create `components/layout/navbar.tsx` ('use client', fixed top, Logo + nav links + search icon + cart icon with count badge + auth icon, opens CartDrawer and SearchModal, mobile hamburger), `components/layout/mobile-drawer.tsx` (Radix Dialog sheet, full nav links), `components/layout/footer.tsx` (Server Component, 3-column layout, newsletter form, SOLĒN-branded). Create `components/admin/sidebar.tsx` (fixed sidebar with lucide-react icons per section), `components/admin/stat-card.tsx`, `components/admin/data-table.tsx`. Update `app/(store)/layout.tsx` (wrap in CartProvider + ToastProvider, add Navbar + Footer). Update `app/admin/layout.tsx` (add AdminSidebar, server-side role check, redirect to /admin/login if not admin).
      Files: `components/layout/navbar.tsx`, `components/layout/mobile-drawer.tsx`, `components/layout/footer.tsx`, `components/admin/sidebar.tsx`, `components/admin/stat-card.tsx`, `components/admin/data-table.tsx`, `app/(store)/layout.tsx`, `app/admin/layout.tsx`
      Verify: `npm run build` — layouts compile. The store route group renders without errors.

- [ ] 8. **Cart state (Context + Reducer)**
      Create `lib/store/cart-context.tsx` ('use client' CartProvider using React Context + useReducer; actions: ADD_ITEM, REMOVE_ITEM, UPDATE_QUANTITY, CLEAR_CART, SET_ITEMS; localStorage persistence via useEffect; session ID in localStorage key `solen_session_id`; exports useCart() hook). Create `lib/hooks/use-cart-count.ts` (thin hook returning itemCount). Write unit test `tests/unit/store/cart-reducer.test.ts` covering all reducer actions.
      Files: `lib/store/cart-context.tsx`, `lib/hooks/use-cart-count.ts`, `tests/unit/store/cart-reducer.test.ts`
      Verify: `npm run test` — cart reducer tests pass. `npm run build` — no errors.

- [ ] 9. **Homepage and hero**
      Create `components/store/hero.tsx` ('use client', full-viewport dark hero, Cormorant Garamond headline 'Crafted for the Deliberate.', GSAP fromTo fade-in on mount via `useGSAP` from `@gsap/react`, two CTA buttons). Create `components/store/featured-collections.tsx` (Server Component, `'use cache'`, fetches 3 active collections from Supabase, 3-column grid with collection cards). Create `components/store/featured-products.tsx` (Server Component, `'use cache'`, fetches 4 featured products). Create `components/store/product-card.tsx` (Server-compatible, Next.js Image, name, price with strikethrough compare price, link to /product/[slug]). Create `components/store/newsletter.tsx` ('use client', email form, Server Action, success/error toast). Create `lib/hooks/use-gsap.ts` (registers GSAP + ScrollTrigger once). Update `app/(store)/page.tsx` with all five sections.
      Files: `components/store/hero.tsx`, `components/store/featured-collections.tsx`, `components/store/featured-products.tsx`, `components/store/product-card.tsx`, `components/store/newsletter.tsx`, `lib/hooks/use-gsap.ts`, `app/(store)/page.tsx`
      Verify: `npm run build` — homepage compiles without errors. No server-side GSAP import (GSAP only in 'use client' components).

- [ ] 10. **GSAP ScrollTrigger scroll showcase (CRITICAL)**
       Create `components/store/scroll-showcase.tsx` ('use client'). Mount with `useGSAP` from `@gsap/react`. Outer wrapper `ref=containerRef` at `height: 500vh`. Inner sticky `div` (position:sticky, top:0, h-screen, overflow:hidden). Horizontal flex strip of 5 scene panels each `w-screen h-screen`. On mount: `gsap.to(strip, { x: -(scrollWidth - innerWidth), ease:'none', scrollTrigger: { trigger: containerRef, pin:true, scrub:1, end: '+='+(scrollWidth-innerWidth) } })`. Scene text animations use `ScrollTrigger containerAnimation`. Scene content: material close-up, sole construction, artisan crafting, size guide teaser, collection CTA. Import and render in `app/(store)/page.tsx` between HeroSection and FeaturedCollections.
       Files: `components/store/scroll-showcase.tsx`, `app/(store)/page.tsx` (update import)
       Verify: `npm run build` — no errors. Specifically verify no GSAP imports outside 'use client' boundary.

- [ ] 11. **Product pages (detail, shop grid, collections)**
       Update `app/(store)/product/[slug]/page.tsx` — full implementation: await params, fetch product with images+variants+category from Supabase, `generateMetadata`, ProductImageGallery + VariantSelector + AddToCartButton + care instructions, JSON-LD Product schema. Update `app/(store)/shop/page.tsx` — await searchParams, Supabase query with category/sort filters, ProductCard grid, ShopFilters client component for URL-based filtering, pagination. Update `app/(store)/collections/[slug]/page.tsx` — await params, fetch collection with products, hero banner, product grid, `generateMetadata`. Create `app/(store)/collections/page.tsx` (index, all collections grid). Create `components/store/product-image-gallery.tsx` ('use client', thumbnail strip, GSAP crossfade), `components/store/variant-selector.tsx` ('use client', size buttons + color swatches), `components/store/add-to-cart-button.tsx` ('use client', calls useCart().addItem), `components/store/shop-filters.tsx` ('use client', router-based URL filters), `components/store/breadcrumb.tsx`.
       Files: `app/(store)/product/[slug]/page.tsx`, `app/(store)/shop/page.tsx`, `app/(store)/collections/[slug]/page.tsx`, `app/(store)/collections/page.tsx`, `components/store/product-image-gallery.tsx`, `components/store/variant-selector.tsx`, `components/store/add-to-cart-button.tsx`, `components/store/shop-filters.tsx`, `components/store/breadcrumb.tsx`
       Verify: `npm run build` — all pages compile. `npm run test -- --reporter=verbose` — passes.

- [ ] 12. **Cart drawer, cart page, and cart API**
       Create `components/store/cart-drawer.tsx` ('use client', Radix Dialog sheet from right, cart items list with qty stepper and remove button, subtotal footer, View Cart / Checkout links). Update `app/(store)/cart/page.tsx` — full cart page with items table (qty editable, removable), order summary sidebar, Checkout button. Update `app/api/cart/route.ts` — GET (fetch by user_id or session_id with joins), POST (upsert into cart_items), DELETE (remove item). Create `lib/actions/cart.ts` (Server Actions: addToCartAction, removeFromCartAction, mergeCartAction).
       Files: `components/store/cart-drawer.tsx`, `app/(store)/cart/page.tsx`, `app/api/cart/route.ts`, `lib/actions/cart.ts`
       Verify: `npm run build` and `npm run test`.

- [ ] 13. **Auth flows**
       Create `app/auth/login/page.tsx` ('use client', React Hook Form + Zod, supabase.auth.signInWithPassword, Google OAuth button, merge cart on success), `app/auth/register/page.tsx` (signUp, email confirm flow), `app/auth/forgot-password/page.tsx` (resetPasswordForEmail), `app/auth/reset-password/page.tsx` ('use client', onAuthStateChange PASSWORD_RECOVERY, updateUser). Update `app/auth/callback/route.ts` — exchangeCodeForSession, merge cart, redirect to `next` param or `/account`. Create `app/(store)/account/page.tsx` (Server Component, profile info + edit form, order history, addresses, logout). Create `components/store/auth-form.tsx` (centered card wrapper). Create `lib/actions/auth.ts` (updateProfileAction, addAddressAction, deleteAddressAction, setDefaultAddressAction). Update `middleware.ts` to exclude `/auth/*` from account redirect guard and `/api/webhooks/*` from all guards.
       Files: `app/auth/login/page.tsx`, `app/auth/register/page.tsx`, `app/auth/forgot-password/page.tsx`, `app/auth/reset-password/page.tsx`, `app/auth/callback/route.ts`, `app/(store)/account/page.tsx`, `components/store/auth-form.tsx`, `lib/actions/auth.ts`, `middleware.ts`
       Verify: `npm run build` — auth pages compile without errors. Middleware changes don't break build.

- [ ] 14. **Admin portal**
       Create `app/admin/login/page.tsx` ('use client', email+password, role check). Update `app/admin/page.tsx` (dashboard: 5 stat cards, recent orders table, low stock alerts). Create `app/admin/products/page.tsx` (DataTable with image/name/SKU/price/stock/actions). Create `app/admin/products/[id]/page.tsx` (await params, ProductForm client component). Create `components/admin/product-form.tsx` ('use client', React Hook Form + Zod for all product fields, image management, variant rows). Create `lib/actions/admin/products.ts` (createProductAction, updateProductAction, deleteProductAction, toggleProductStatusAction using getAdminClient()). Update `app/api/admin/products/route.ts` and create `app/api/admin/products/[id]/route.ts`. Create `app/admin/orders/page.tsx`, `app/admin/orders/[id]/page.tsx` (await params, full order detail with status update form). Create `lib/actions/admin/orders.ts` (updateOrderStatusAction). Update `app/api/admin/orders/route.ts`. Create `app/admin/customers/page.tsx`, `app/admin/inventory/page.tsx`, `app/admin/collections/page.tsx`, `app/admin/settings/page.tsx`. Update `app/api/admin/customers/route.ts`, `app/api/admin/inventory/route.ts`.
       Files: All admin app pages and components listed above.
       Verify: `npm run build` — all admin pages compile. All `params` Promises are awaited.

- [ ] 15. **Checkout flow**
       Update `app/(store)/checkout/page.tsx` — 'use client', 3-step state machine (contact+shipping → payment method → review+place order). Step 1: React Hook Form + Zod with CheckoutFormData. Step 2: radio cards for COD vs Safepay. Step 3: cart review + Place Order button that POSTs to /api/orders. For COD: redirect to /orders/[id]/confirmation. For Safepay: redirect to SafepayCheckoutSession.redirectUrl. Create `app/(store)/orders/[id]/page.tsx` (order detail + confirmation state). Create `app/(store)/orders/[id]/confirmation/page.tsx` (GSAP SVG checkmark animation). Create `app/(store)/orders/page.tsx` (order list for authenticated users).
       Files: `app/(store)/checkout/page.tsx`, `app/(store)/orders/[id]/page.tsx`, `app/(store)/orders/[id]/confirmation/page.tsx`, `app/(store)/orders/page.tsx`
       Verify: `npm run build`.

- [ ] 16. **Payment abstraction and Safepay webhook**
       Create `lib/payments/safepay.ts` (createSafepaySession — raw fetch to Safepay sandbox API, constructs redirectUrl, throws PaymentError on failure), `lib/payments/index.ts` (dispatch by payment_method: COD returns immediate success, safepay calls createSafepaySession). Update `app/api/orders/route.ts` — full POST implementation: Zod validate, stock check, create order + order_items, dispatch payment, send confirmation email for COD. Update `app/api/webhooks/safepay/route.ts` — verify signature (standardwebhooks), handle payment.success and payment.failed events, send confirmation email on success.
       Files: `lib/payments/safepay.ts`, `lib/payments/index.ts`, `app/api/orders/route.ts`, `app/api/webhooks/safepay/route.ts`
       Verify: `npm run build` and `npm run test` (safepay unit tests with mocked fetch).

- [ ] 17. **Email templates (Resend)**
       Create `lib/email/templates/order-confirmation.tsx`, `lib/email/templates/order-status-update.tsx`, `lib/email/templates/password-reset.tsx`, `lib/email/templates/welcome.tsx` — all as React components with inline styles only. Create `lib/email/index.ts` (emailService with sendOrderConfirmation, sendOrderStatusUpdate, sendPasswordReset, sendWelcome methods using Resend; errors caught and logged without throwing).
       Files: `lib/email/templates/order-confirmation.tsx`, `lib/email/templates/order-status-update.tsx`, `lib/email/templates/password-reset.tsx`, `lib/email/templates/welcome.tsx`, `lib/email/index.ts`
       Verify: `npm run build` and `npm run test` (email unit tests with mocked Resend).

- [ ] 18. **Search and SEO**
       Update `app/api/search/route.ts` (Supabase RPC call to search_products). Create `components/store/search-modal.tsx` ('use client', Radix Dialog, debounced search, mini ProductCard results). Update `components/layout/navbar.tsx` to open SearchModal. Create `app/sitemap.ts` (MetadataRoute.Sitemap, fetch products + collections, static routes). Create `app/robots.ts` (disallow /admin, sitemap URL). Add JSON-LD to `app/(store)/product/[slug]/page.tsx` (Product schema) and `app/(store)/page.tsx` (WebSite schema). Update `app/layout.tsx` with Viewport export. Create `app/(store)/about/page.tsx`, `app/(store)/contact/page.tsx`, `app/api/contact/route.ts`.
       Files: `app/api/search/route.ts`, `components/store/search-modal.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/(store)/about/page.tsx`, `app/(store)/contact/page.tsx`, `app/api/contact/route.ts`, `app/layout.tsx`
       Verify: `npm run build` — sitemap.ts types correct (MetadataRoute.Sitemap). `npm run test`.

- [ ] 19. **Tests (unit, integration, E2E)**
       Write all tests listed in FEAT-008: utils (cn, format), components (Button, Badge), cart reducer, payment (safepay mock), email (Resend mock), admin form validation, API route integration tests (cart, orders, search), E2E specs (homepage, shop, cart flow, checkout flow). Update `tests/setup.ts` with ResizeObserver and matchMedia mocks.
       Files: All files under `tests/unit/`, `tests/integration/`, `tests/e2e/` as listed in FEAT-008.
       Verify: `npm run test` — all unit and integration tests pass. `npm run build` still passes.

- [ ] 20. **Production docs and final polish**
       Create `DEPLOYMENT.md` (11 sections: prerequisites, install, env vars, DB setup, first admin, Supabase Auth, Safepay, Resend, local dev, build, deploy + post-deploy checklist). Create `scripts/create-admin.sql`. Update `next.config.ts` with image remotePatterns for Supabase Storage and Unsplash. Create `app/not-found.tsx`, `app/error.tsx`, `app/loading.tsx`, `app/(store)/loading.tsx`. Verify `.env.local.example` is complete.
       Files: `DEPLOYMENT.md`, `scripts/create-admin.sql`, `next.config.ts`, `app/not-found.tsx`, `app/error.tsx`, `app/loading.tsx`, `app/(store)/loading.tsx`
       Verify: `npm run build` — final clean build. `npm run test` — all tests still pass. `npm run lint` — no ESLint errors.

---

## Dependency order summary

```
1-4   Foundation (types → Supabase clients → migrations → seed)
5-8   Shared code (utils → UI primitives → layout shell → cart state)
9-11  Store UI (homepage → scroll showcase → product pages)
12-13 Transactions (cart+API → auth)
14    Admin portal (depends on types + layout + DB)
15-17 Commerce (checkout → payments → email)
18    Discovery (search + SEO, depends on products + layout)
19    Tests (depends on all production code)
20    Docs + polish (depends on everything)
```

Each item leaves the codebase in a buildable state: items 1-8 build without rendering any real pages; items 9+ progressively replace stubs.
