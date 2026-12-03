# Testing Guide

## Offline / Sandbox Test Suite

Run all unit, Mongoose schema, Express API handler, and image asset checks:

```powershell
npm test
```

Covered suites:
- `tests/inventory.test.mjs` — inventory math (`100 - 35 = 65`), precision rounding, negative/overcut/adjustment boundary rejections.
- `tests/backend.test.mjs` — Mongoose schema validation for `Product`, `Vendor`, `Roll`, `Purchase`, `StockTransaction`, and `Enquiry`; plus Express `createApp()` + `createInventoryService()` API tests covering product/vendor CRUD, stock receipt, individual roll isolation, concurrent cut conflict (`200` vs `400`), adjustment bounds, private enquiry blocking (`403`), and direct roll write blocking (`403`).
- `tests/routes.test.mjs` — verifies every local image in `client/public/images/` has valid PNG/JPEG/SVG headers and nonzero dimensions, verifies local fonts exist, and verifies zero `@payloadcms/figma` / `FIGMA_EID` references remain in `client/` or `server/`.

## Live MongoDB + HTTP Integration Test

When MongoDB and the Express + Vite servers are running locally:

```powershell
$env:TEST_BASE_URL="http://localhost:5000"
node --test tests/workflows.test.mjs
```
