# Using Termux for the Doruk site

## Open the project

    cd ~/storage/shared/doruk-site
    git branch --show-current

Work on `telebirr-preview`. Do not push to the production branch until a real test payment has worked.

## Save and publish a change

    git status --short
    git add -A
    git commit -m "Describe the change"
    git push

Cloudflare Pages builds a preview from every push to a non-production branch.

## Run the local test

    node --test test/pay.test.mjs 2>&1 | grep -E "^ℹ (pass|fail)"

Expected: `ℹ pass 1` and `ℹ fail 0`.

## Update the site from a new zip

    cd ~/storage/shared/doruk-site
    unzip -o ~/storage/downloads/"file name (3).zip"
    git status --short

Quote file names that contain spaces or brackets.

## Telebirr sandbox demo

Start the demo server:

    cd ~/C2B_WebCheckoutDemo/Server
    pkill node
    node app.js > ~/app.log 2>&1 &

Create a test order (prints the checkout URL):

    curl -s -X POST localhost:8081/create/order -H 'Content-Type: application/json' -d '{"title":"RGG test","amount":"500"}'; echo

Check an order (replace the id):

    node query.js <merch_order_id> 2>&1 | grep RESULT

Unpaid orders show `order_status: WAIT_PAY`.

## Termux rules

- `/tmp` is not writable. Use `~/` or `$TMPDIR`.
- Paste commands only. Never paste old prompts or output back into Termux.
- Never put keys or secrets in git, in README files, or in chat. They go in Cloudflare encrypted variables.
- A long-press on the screen opens copy and paste.
- Start a second session by swiping in from the left edge and tapping New session.

## Cloudflare Preview checklist

1. D1 database `doruk-orders`, with `schema.sql` run in its Console.
2. D1 binding named `DB` on Preview.
3. Preview variables: FABRIC_APP_ID, APP_SECRET, MERCHANT_APP_ID, MERCHANT_CODE, PRIVATE_KEY, BASE_URL, WEB_URL (ends with `?`), SITE_URL (no trailing slash), TELEBIRR_ENABLED=true.
4. Retry the deployment so the variables apply.
5. Open the preview URL + `/subcontractors.html` and create a test order.
