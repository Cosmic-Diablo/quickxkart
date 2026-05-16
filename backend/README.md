# QuickXKart Backend

> Production-grade Express 5 + TypeScript + Prisma + MySQL API for Indian fashion e-commerce.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 24 LTS |
| Framework | Express 5.2 |
| Language | TypeScript 6 (strict mode) |
| ORM | Prisma 7.8 |
| Database | MySQL (InnoDB) |
| Validation | Zod 4 |
| Auth | JWT (HS256) + bcrypt |
| Media | Cloudinary SDK v2 |
| Logging | Winston |
| Monitoring | Sentry |

## Quick Start

### Prerequisites

- Node.js ≥ 22.x
- MySQL 8+ server running
- Cloudinary account

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create .env from template
cp .env.example .env
# Edit .env with your values (especially DATABASE_URL, JWT secrets)

# 3. Generate JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
# Generate TWO different secrets — one for access, one for refresh

# 4. Run database migrations
npx prisma migrate dev --name init

# 5. Apply FULLTEXT index
mysql -u root -p quickxkart < prisma/migrations/fulltext_index.sql

# 6. Generate Prisma client
npx prisma generate

# 7. Seed initial data (admin + categories)
# Optionally set ADMIN_EMAIL and ADMIN_PASSWORD env vars
npm run db:seed

# 8. Start development server
npm run dev
```

### NPM Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot reload (tsx) |
| `npm run build` | Compile TypeScript to dist/ |
| `npm start` | Run production build |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations (dev) |
| `npm run db:seed` | Seed admin + categories |
| `npm run typecheck` | Run TypeScript type checks |

## API Endpoints

### Auth (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | — | Create account |
| POST | `/login` | — | Login → access + refresh tokens |
| POST | `/refresh` | Cookie | Rotate refresh token |
| POST | `/logout` | Cookie | Revoke refresh token |

### Users (`/api/v1/users`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/me` | ✅ | Get profile |
| PATCH | `/me` | ✅ | Update profile |
| GET | `/me/addresses` | ✅ | List addresses |
| POST | `/me/addresses` | ✅ | Add address |
| PATCH | `/me/addresses/:id` | ✅ | Update address |
| DELETE | `/me/addresses/:id` | ✅ | Delete address |

### Products (`/api/v1/products`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | — | List with filters |
| GET | `/search?q=` | — | Full-text search |
| GET | `/featured` | — | Featured products |
| GET | `/:slug` | — | Product detail |
| POST | `/` | Admin | Create product |
| PATCH | `/:id` | Admin | Update product |
| DELETE | `/:id` | Admin | Soft delete |

### Categories (`/api/v1/categories`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | — | Category tree |
| GET | `/:slug` | — | Category + products |
| POST | `/` | Admin | Create category |
| PATCH | `/:id` | Admin | Update category |
| DELETE | `/:id` | Admin | Deactivate category |

### Variants (`/api/v1/variants`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | Admin | Add variant |
| PATCH | `/:id` | Admin | Update variant |
| DELETE | `/:id` | Admin | Discontinue variant |

### Cart (`/api/v1/cart`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ✅ | Get cart + GST totals |
| POST | `/` | ✅ | Add/upsert item |
| PATCH | `/:cartItemId` | ✅ | Update quantity |
| DELETE | `/:cartItemId` | ✅ | Remove item |
| DELETE | `/` | ✅ | Clear cart |

### Orders (`/api/v1/orders`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | ✅ | Place order (transactional) |
| GET | `/` | ✅ | List my orders |
| GET | `/:id` | ✅ | Order detail |
| PATCH | `/:id/cancel` | ✅ | Cancel order |

### Media (`/api/v1/media`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/upload` | Admin | Upload image → Cloudinary |
| DELETE | `/:cloudinaryId` | Admin | Delete image |

### Admin (`/api/v1/admin`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/orders` | Admin | All orders |
| PATCH | `/orders/:id/status` | Admin | Update order status |
| GET | `/products/low-stock` | Admin | Low stock alerts |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/ready` | Readiness (DB connected) |

## Security Features

- **JWT**: Short-lived access (15m), long-lived refresh (7d) with rotation + breach detection
- **IDOR Prevention**: Ownership checks on every resource access, returns 404 (not 403)
- **Rate Limiting**: 100/min global, 10/min on auth endpoints
- **Helmet**: Strict security headers
- **CORS**: Whitelist-only origins with credentials
- **Input Validation**: Zod on every endpoint (body, query, params)
- **Password**: bcrypt cost factor 12
- **Timing-safe**: `crypto.timingSafeEqual` for token comparison

## Production Deployment (Hostinger VPS)

```bash
# Build
npm run build

# PM2 ecosystem
pm2 start dist/server.js --name quickxkart-api -i max

# Nginx reverse proxy (example)
# server {
#   listen 443 ssl;
#   server_name api.quickxkart.com;
#   location / { proxy_pass http://127.0.0.1:5000; }
# }
```

## Payment Gateway Integration

The backend includes a payment gateway abstraction layer at `src/services/payment.service.ts`. It supports:

- **Razorpay**
- **PhonePe**
- **Paytm**
- **PayU**
- **Stripe**

Each provider implements the `PaymentProvider` interface. See the file for implementation examples.
