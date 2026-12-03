# Loomora — Premium Indian Clothing Store (MERN)

A multi-page, mobile-responsive ecommerce starter for an Indian clothing boutique. The visual direction is editorial and premium: warm ivory, wine, muted gold, serif headlines, curated clothing photography, responsive product cards, subtle reveal-on-scroll motion, and separate customer/admin experiences.

## Included

### Customer storefront
- Homepage, collection/shop page, individual product detail page
- Category filters, search, price sorting, offers view
- Product photo, fabric/details, colours, sizes, stock indicator
- Add to cart, quantity controls, remove items, shipping threshold
- Separate delivery/checkout page, UPI/online demo and Cash on Delivery option
- Order confirmation and order tracking page
- Responsive layout and reveal-on-scroll animations

### Admin panel (`/admin`)
- Dashboard metrics, recent orders and stock overview
- Product create/delete management
- Inventory list with stock quantity controls and stock-health states
- Order listing, status updates, JSON export
- Customer list and integration settings

### MERN API scaffold
- Express REST API for product CRUD, order creation/status updates, payment-session placeholder
- Mongoose Product and Order models
- MongoDB connection configured by environment variable
- Health endpoint at `/api/health`

## Run locally

Requirements: Node.js 18+ and (optionally) MongoDB.

1. Copy `server/.env.example` to `server/.env` and adjust values if needed.
2. In the project root:

   ```bash
   npm install
   npm run install:all
   npm run dev
   ```

3. Open the frontend at `http://localhost:5173`. API runs at `http://localhost:5000`.

The frontend seeds demo products and persists the catalogue, cart and demo orders in browser local storage so the UI can be explored without MongoDB. If MongoDB is running and `MONGO_URI` is set, the API can persist API-created products and orders. Frontend demo catalogue changes are not automatically synchronized to MongoDB; connect the admin screens to the API before production use.

## Payment gateway: Cashfree Payments

This project uses a **demo checkout** by default. No real payment is collected. The settings screen links to Cashfree's official integration documentation. To go live, implement the current Cashfree PG API session creation in `server/routes/paymentRoutes.js`, add credentials to `server/.env`, use the official client flow, and verify webhook signatures/payment status server-side before marking an order paid. Do not trust a client-side success state as proof of payment. Never commit API secrets.

## Delivery partner

`SwiftShip (demo)` is a placeholder. It creates sample tracking IDs only. Replace it with your chosen courier aggregator/provider API for pincode serviceability, shipping rates, label generation and tracking webhooks.

## Important production checklist

- Add authentication and role-based authorization to every `/admin` and write API route.
- Add server-side request validation, rate limiting, security headers and structured logging.
- Connect admin product CRUD and customer/order views to the API rather than local storage.
- Configure real image upload/storage (e.g. Cloudinary or S3) instead of public image URLs.
- Implement verified payment webhooks, refunds, idempotency, tax/invoice rules, privacy policy and terms.
- Add tests, monitoring, backups, HTTPS, and production CORS settings.

## Main routes

| Route | Purpose |
|---|---|
| `/` | Storefront homepage |
| `/shop` | Product catalogue, search and filters |
| `/product/:id` | Product detail |
| `/cart` | Cart page |
| `/checkout` | Delivery and payment page |
| `/order-success/:id` | Order confirmation |
| `/orders` | Demo order tracking |
| `/admin` | Admin dashboard |
| `/admin/products` | Product management |
| `/admin/inventory` | Inventory listing |
| `/admin/orders` | Order management |
| `/admin/customers` | Customer listing |
| `/admin/settings` | Payment and delivery settings |

## Stack

React, Vite, React Router, Tailwind CSS, Framer Motion, Lucide React, custom IntersectionObserver reveal-on-scroll, Node.js, Express, MongoDB, Mongoose.

## Added in the dual-login update

- **Login hub:** `/login` provides separate Admin Portal and Customer Account entry points.
- **Admin login:** `/admin/login`. Demo credentials: `admin@loomora.in` / `Loomora@123`.
- **Customer login/signup:** `/customer/login`. This is a front-end demo account flow; it stores a demo customer profile in browser local storage.
- **Admin analytics:** dashboard includes total orders, product count, stock alerts, payments confirmed as paid/completed, and amount still pending/unconfirmed.
- **Store posts:** `/admin/posts` lets the owner create a title, description/offer, publish status, destination link, image URL, and placement. Choose Homepage announcement or Homepage feature to publish it on the home page. Shop offer is currently saved as a content record and does not automatically change product prices.
- **Existing pages retained:** storefront, catalogue, product detail, cart, checkout, order success, order tracking, products, inventory, orders, customers, and settings remain available.

### Important demo security note

Authentication in this version is client-side only and is intended for a local demo. Do not deploy it for real customer data or business operations until authentication, role authorization, password hashing, sessions/JWT, and protected server APIs are implemented on the backend. Browser local storage is not a secure database and is specific to the current browser.

## Product automation (new)

The backend now includes a SKU-based Google Sheets CSV sync workflow, CSV manual import endpoint, scheduled sync, and sync history. Existing products are updated by SKU; repeated syncs do not create duplicates. **Existing product prices are never overwritten by sheet sync.** New rows with a missing/invalid price are marked `priceRequired` and unpublished until an admin manually enters a price.

### Google Sheets setup
1. Maintain columns: `SKU`, `Product Name`, `Category`, `Selling Price`, `Stock Quantity`, `Product Status`, `Image URL`, `Description`, `Fabric`, `Color`, `Last Updated`.
2. In Google Sheets, use **File → Share → Publish to web**, select the product sheet and CSV format, then copy the published CSV URL.
3. Set `SHEETS_CSV_URL` in `server/.env`; set `SHEETS_SYNC_CRON=*/15 * * * *` for every 15 minutes (adjust as needed). Restart the server.
4. Optional: set `AUTOMATION_API_KEY`; then send `x-automation-key` with requests to automation endpoints.

### Automation API
- `GET /api/automation/status` — schedule and latest sync
- `GET /api/automation/logs` — last 50 sync records
- `POST /api/automation/sync` — run sync now; body may contain `{ "url": "published-csv-url" }` or `{ "csvText": "..." }`

This sync automation handles product/catalogue data. AI image enhancement, Cloudinary upload, WhatsApp Business messaging, and live Razorpay payment verification require their provider credentials and are separate integrations; do not treat them as active just because the demo UI exists.
