# Tri-State Compounds commerce platform

A strict-TypeScript Next.js App Router storefront for laboratory research products. The current runnable vertical slice includes the branded responsive storefront, MongoDB-backed catalog and users, variant-aware persistent cart, server price/inventory validation, Auth.js credentials accounts, email verification and password reset, Stripe Checkout creation, verified webhook processing, inventory reservation/release, COA search, contact/newsletter capture, an admin overview, deployment assets, and seed data.

Products are represented as research materials only. The UI and seed content intentionally make no medical claims or human-use recommendations.

## Local setup

Requirements: Node.js 22+, npm 11+, and MongoDB 8 (a replica set is required for checkout inventory transactions). Stripe and Resend are optional for browsing but required for live payments and email.

```bash
cp .env.example .env.local
npm install
npm run seed
npm run dev
```

Open `http://localhost:3000`. Without `MONGODB_URI`, the public catalog falls back to the bundled read-only seed catalog so the design remains reviewable; persistence, authentication, newsletter/contact capture, and checkout correctly report that storage is not configured.

The seed creates these development users using `SEED_PASSWORD`:

- `admin@tristate.test`
- `customer@tristate.test`

Never retain the example seed password in a shared or production environment.

## Commands

```bash
npm run dev        # development server
npm run seed       # seed products and development users; synchronize indexes
npm run lint       # ESLint
npm run typecheck  # strict TypeScript check
npm test           # Vitest suite
npm run build      # production build
npm start          # start a local production build
```

## Stripe

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`, then forward Stripe events locally:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Subscribe production webhooks to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`, and `payment_intent.payment_failed`. A browser redirect never marks an order paid. Webhook event IDs are stored uniquely for idempotency.

Checkout reserves inventory transactionally by decrementing available inventory before opening Stripe. Stripe expiration webhooks restore it. Schedule this safety-net endpoint every five minutes with an Authorization bearer token matching `CRON_SECRET`:

```text
POST /api/cron/release-reservations
Authorization: Bearer <CRON_SECRET>
```

## Production deployment

### Docker Compose / VPS

1. Copy `.env.example` to `.env` and replace every development value.
2. Set `MONGODB_URI=mongodb://mongo:27017/tri-state-compounds?replicaSet=rs0` when using the bundled Mongo service.
3. Place TLS certificates in `deploy/certs` and add the TLS server block for the production hostname to `deploy/nginx.conf` (or terminate TLS at your host/load balancer).
4. Run `docker compose build --pull` and `docker compose up -d`.
5. Run `docker compose exec app npm run seed` only for the initial environment. In production, replace the development accounts immediately or remove them.
6. Confirm `/api/health`, Stripe webhook delivery, transactional email, and a low-value test order before opening traffic.

The application image uses Next.js standalone output and a non-root runtime user. Nginx proxies only to the private application port and rate-limits API traffic.

### Backups and rollback

- Run encrypted, off-host MongoDB snapshots daily and retain at least one monthly recovery point. Test restores quarterly.
- Keep Cloudinary/S3 object versioning enabled and retain uploaded COA originals.
- Tag every production image. Before deploying, record the current image tag and database migration/index state.
- To roll back, restore the previous application image first. Restore MongoDB only when a release performed an incompatible data migration; take a fresh snapshot before any database rollback.
- Do not roll back Stripe webhook event records independently of orders because their unique IDs prevent duplicate fulfillment.

## Architecture notes

- UI currency values use integer cents; prices and totals are rebuilt from MongoDB on the server.
- Product variants are embedded in products. Cart and order lines snapshot product/variant names, SKUs, and prices.
- Customer/admin authorization is checked on the server. Password hashes are explicitly excluded from ordinary user queries.
- Temporary verification/reset secrets are stored as SHA-256 hashes. Passwords use bcrypt with cost 12.
- `lib/rate-limit.ts` provides process-local protection suitable for one app instance. Multi-instance production deployments should replace it with a shared Redis-backed limiter while retaining the same call sites.
- The bundled `LAB10` promotion is centralized in `lib/cart-totals.ts` as bootstrap data. A full discount-admin workflow should replace it with database rules before merchandising launches additional promotions.

## Generated visual assets

The project assets `public/images/hero-lab-vials.png` and `public/images/research-vial.png` were created with the built-in image-generation workflow using the supplied screenshots as visual references. They deliberately avoid embedding live interface copy so responsive headings, buttons, and accessible text remain native HTML.
