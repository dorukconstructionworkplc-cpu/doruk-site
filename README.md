# Cloudflare Pages setup (use a preview branch first, not production)
1. Put `public/`, `functions/`, `schema.sql` in the repo. Build output directory: `public`. No build command.
2. Create a D1 database, run schema.sql on it, bind it as `DB`.
3. Add environment variables as encrypted secrets: FABRIC_APP_ID, APP_SECRET, MERCHANT_APP_ID, MERCHANT_CODE, PRIVATE_KEY (PKCS#8), BASE_URL, WEB_URL (ends with `?`), SITE_URL (no trailing slash).
4. Set TELEBIRR_ENABLED=true in preview only, with sandbox values, after confirming the items noted in functions/api/[[path]].js.
5. Add a Cloudflare rate-limit rule on /api/*.
The owner emails the package and invoice manually after checking paid orders in D1 (`SELECT phone,email,tx FROM orders WHERE status='paid'`). No R2 bucket is needed.
Test: `node --test test/pay.test.mjs` (Node 22.5+).
