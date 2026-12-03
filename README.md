# Motobond Industries — Standalone MERN Platform

A complete, standalone **MongoDB + Express + React 18 + Node.js** application for Motobond Industries: public corporate website, direct-access Employee Portal, and direct-access Admin Portal with roll-level tape inventory tracking.

Zero Figma runtime dependencies (`@payloadcms/figma`, `FIGMA_EID`, and Payload CMS have been completely removed).

## Architecture

```
client/                         React 18 + Vite + React Router + Tailwind CSS + Lucide + Recharts
  public/images/                Local PNG/JPG/SVG photography & brand logo
  public/fonts/                 Local Inter & Manrope fonts
  src/api/client.js             REST API client (VITE_API_URL or Vite /api proxy)
  src/components/PublicSite.jsx Public Home, Products, Industries, Capabilities, About, Contact
  src/components/Workspace.jsx  Employee & Admin portals, cutting, receiving, analytics
  src/components/ui.jsx         Shared UI components, modals, tables, pagination
server/                         Node.js + Express + Mongoose REST API
  src/config/db.js              MongoDB connection using MONGODB_URI
  src/models/                   Product, Vendor, Roll, Purchase, StockTransaction, Enquiry
  src/services/inventoryService.js Business rules, validation, optimistic roll concurrency
  src/routes/api.js             REST endpoints under /api/*
  src/app.js                    Express app factory (also testable without port binding)
  src/index.js                  Production/dev HTTP entrypoint
  src/seed.js                   Starter products, vendors, rolls, and transactions seeder
tests/                          Unit, backend API/schema, and asset/integration tests
scripts/                        Cross-platform dev runner and ZIP packager
```

## Prerequisites (Windows)

- **Node.js 20+** (tested on Node `v26.14.0` and `npm 11.x`)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/motobond_industries`) or a MongoDB Atlas connection string

## Quick Start on Windows

### 1. Install dependencies

From the project root in PowerShell or Command Prompt:

```powershell
npm --prefix server install
npm --prefix client install
```

Or run:

```powershell
npm run install:all
```

### 2. Configure environment variables

Copy the example files (never commit `.env` files or database credentials):

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Edit `server\.env` and set `MONGODB_URI` to your MongoDB instance:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/motobond_industries
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Seed starter data (optional, idempotent)

```powershell
npm run seed
```

This creates 6 illustrative tape products, 2 demo vendors, and initial received/cut roll records if the database is empty.

### 4. Start backend and frontend separately (recommended on Windows)

**Terminal 1 — Express + MongoDB Backend (`http://localhost:5000`):**

```powershell
cd server
npm run dev
```

**Terminal 2 — React 18 + Vite Frontend (`http://localhost:5173`):**

```powershell
cd client
npm run dev
```

Or run both together from the root folder:

```powershell
npm run dev
```

## Production Build & Startup

```powershell
npm run build
```

This builds the optimized frontend into `client/dist/`.

To serve the API in production:

```powershell
cd server
npm start
```

(Set `SERVE_CLIENT=true` in `server/.env` if you also want Express to serve `client/dist/` directly on port `5000`.)

## Application Routes

| Area | Route |
|---|---|
| Public website | `/`, `/products`, `/industries`, `/capabilities`, `/about`, `/contact` |
| Employee portal | `/employee`, `/employee/inventory`, `/employee/receive-stock`, `/employee/tape-cutting`, `/employee/stock-history` |
| Admin portal | `/workspace/admin`, `/workspace/admin/inventory`, `/workspace/admin/products`, `/workspace/admin/products/add`, `/workspace/admin/products/edit/:id`, `/workspace/admin/vendors`, `/workspace/admin/vendors/add`, `/workspace/admin/purchases`, `/workspace/admin/adjustments`, `/workspace/admin/low-stock`, `/workspace/admin/analytics`, `/workspace/admin/receive-stock`, `/workspace/admin/tape-cutting` |

Both operational portals are directly accessible without login credentials, as requested.

## REST API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Server & MongoDB connection state |
| `GET` | `/api/catalogue` | Active products for public website |
| `GET` | `/api/operations/inventory` | Full live dataset for dashboards & portals |
| `POST` | `/api/operations/products/save` | Create or update product (`sku` immutable) |
| `POST` | `/api/operations/products/deactivate` | Activate/deactivate product |
| `POST` | `/api/operations/vendors/save` | Create or update vendor |
| `POST` | `/api/operations/rolls/receive` | Receive 1–100 individual rolls with unique IDs |
| `POST` | `/api/operations/rolls/cut` | Optimistically locked cut on a single roll |
| `POST` | `/api/operations/rolls/adjust` | Audited stock adjustment with reason |
| `POST` | `/api/operations/enquiries` | Save private contact enquiry |
| `GET` | `/api/products`, `/api/vendors`, `/api/rolls`, `/api/purchases`, `/api/stock-transactions` | Collection read endpoints |

Direct unvalidated `POST /api/rolls` and public `GET /api/enquiries` return `403`.

## Inventory Rules

1. Every received roll gets a unique `rollId`, `originalLength`, independent `remainingLength`, `revision`, `vendorId`, `productId`, `purchaseDate`, and `status`.
2. Cutting 35 m from a 100 m roll updates only that selected roll to 65 m remaining (`originalLength` remains 100 m; other rolls are untouched).
3. Concurrent writes at the same `revision` are rejected via atomic `findOneAndUpdate({ _id, revision })` + unique `revisionKey` index on `StockTransaction`.
4. `StockTransaction` records are append-only (`updateOne`/`deleteOne` blocked).

## Testing & Source ZIP

```powershell
npm test
npm run package:zip
```

Optional live server integration test (with backend + frontend running):

```powershell
$env:TEST_API_URL="http://localhost:5000"
$env:TEST_BASE_URL="http://localhost:5173"
node --test tests/routes.test.mjs tests/workflows.test.mjs
```

## Troubleshooting `ECONNREFUSED 127.0.0.1:27017`

This error means no MongoDB server is listening on `127.0.0.1:27017`. Choose one of:

1. **Start local MongoDB on Windows** (if already installed):
   ```powershell
   net start MongoDB
   ```
2. **Install MongoDB Community Server on Windows**:
   ```powershell
   winget install MongoDB.Server
   ```
   Then start the `MongoDB` Windows service and run `npm run seed`.
3. **Use MongoDB Atlas (cloud)**:
   Set `MONGODB_URI` in `server/.env` to your `mongodb+srv://...` connection string.
