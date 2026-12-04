# UnifrasCell operations panel

Entry: `https://cell.unifras.com/?login=adminmanual`. This selects the login shell;
it is not an authentication secret. No public navigation link is added.

## Access

Admin identity uses independent internal username/password accounts, never customer SSO. Owner accounts can create admins/owners, disable accounts and reset passwords with an audit reason. Operators cannot manage internal accounts or supplier credentials. An active owner cannot disable or demote their own account; concurrent changes preserve an enabled owner.

Passwords use PBKDF2-SHA256 with a random salt and 100,000 iterations. Sessions use a random 256-bit cookie (`__Host-cell_admin`), stored server-side only as a SHA256 digest, HttpOnly/Secure/SameSite=Strict, absolute 8 hours and idle 30 minutes. Password changes, reset and disable revoke sessions. Login has IP/account/pair limits. Writes require exact Origin, JSON and session-bound CSRF. Responses are no-store/noindex; the shell has CSP/frame restrictions. No credentials are stored in browser localStorage or source. The entry URL is a navigation convention; browser owners can inspect client requests/source. Network-only access requires a separately configured access gateway.

Bootstrap the first owner with provision-admin.mjs, supplying JSON on stdin from a secure non-echoing caller. The script refuses to overwrite existing accounts. Never place real credentials in command arguments, source files or Markdown. Apply migrations 0001 then 0002 before deploying manual auth.

Owner-only System > Atur koneksi validates the supplied Digiflazz pair through price-list before saving AES-GCM encrypted settings. CELL_SETTINGS_KEY must be a persistent Worker secret; changing it without re-encryption makes stored settings unreadable. Read APIs return only configuration metadata, never key/username/cipher. Invalid supplier configuration leaves the previous configuration intact. Development credentials have not passed live price-list validation; do not claim catalog synchronization is repaired until successful.

## Screens

- Overview: transaction counts, recognized revenue, HPP, gross/net recorded
  earnings, refund totals, daily revenue chart, catalogue and visit counts.
- Products: search/category/status filters, supplier status, local sale switch,
  per-SKU inherited/flat/percentage/fixed pricing and preview. Optimistic versions
  prevent an old editor overwriting a supplier refresh or another admin.
- Rules: default and category rules; category can return to default. Priority is
  SKU override, category, global. Legacy promotional runtime formula remains the
  initial rule. ADR D9 tiered pricing is an explicit selectable option. No prices
  are changed merely by installing the migration.
- Transactions: filter by WIB date, mode, payment, fulfillment, user, reference,
  SKU or destination; detail, timestamp history, recorded gateway fees, provider
  recheck using the same reference, and CSV (max 5,000 rows with truncation notice).
- Customers: accounts observed in Cell transactions with spend and first/last
  transaction. Guest rows are grouped, not a claim that they are one person.
- Finance: revenue/HPP/fee/expense ledger, add and void operational expense with
  reason. Voiding preserves the original row. Reconciliation of final historical
  invoices can fill actual cost or previously unknown mode, with evidence/reason.
  Known mode cannot be switched from sandbox to real. Invoice amount, original
  HPP snapshot, supplier cap, and payment status are not changed by reconciliation.
- Visits: short session ID, recognized user ID, edge-provided IP, country if
  available, coarse browser/device/OS, first/last time and page views. Identity
  changes start a new visit session. No raw User-Agent, query strings, login form
  contents, cookie contents, device fingerprint, or passwords are stored.
- Audit: acting account, action/resource, timestamp, before/after allowed data,
  IP/device and request ID. Includes catalogue/price/fee/expense/reconciliation,
  report/data access, admin verification/logout, checkout, payment/fulfillment,
  refund and expiry transitions. No general log-delete endpoint.
- System: configured integrations, server payment mode, last sync result/time,
  manual sync and retention summary. Configuration flags are not proof that a
  supplier account has stock, correct whitelist or successful fulfillment.

## Prices and supplier synchronization

`supplier_status` is separate from `local_enabled`. Effective sale requires both
plus a selling price at least equal to HPP. Local overrides are never overwritten
by sync. SQL repricing reads the latest overrides within the D1 batch, avoiding a
read-then-write race with admin changes. A fixed price that falls below a new HPP
automatically becomes unavailable. Missing supplier SKUs become inactive.

New invoices save `cost_snapshot`, `max_cost`, product name and sandbox mode.
Digiflazz receives stored `max_price` on initial submission and retries. Supplier
price rises beyond that stored ceiling are not silently charged to an existing
invoice. Historical invoices without a stored ceiling are not retroactively
assigned a guessed cap. Existing fulfillment/refund reconciliation is retained.

## Accounting definitions and limitations

Reports use the **invoice-created cohort** in Asia/Jakarta, not cash settlement
date or a general ledger. Revenue is PAID + SUCCESS only; pending, failed and
refunded principal is not recognized. Wallet top-ups are not sales. Known HPP
uses verified supplier cost, or invoice snapshot as an explicit estimate. Known
gateway fees across the selected invoices and non-void operational expenses in
the date/mode range are deducted. Record costs/taxes/compensation when applicable;
do not enter refunded principal again as an operational expense.

Missing actual cost or relevant payment fee makes earnings **provisional**.
Historical rows remain unknown (NULL) until supported reconciliation, and are
excluded from the real-money default. Sandbox is a separate report scope. An
all-mode report is explicitly a mixed report, not real revenue. The dashboard
does not claim tax-certified or independently audited financial statements.
Mode, cost, and timestamp history not previously collected cannot be recreated.

## Retention and privacy

Visits expire after 30 days; audit expires after 180 days and its IP/device are
anonymized after 30 days. Cleanup runs on Worker cron. Transaction accounting is
not erased by activity retention. The storefront links a public notice at
`/catatan-privasi.html`. IP/device are operational signals, not proof of identity.
Browser tests/screenshots use synthetic records in an in-memory database.

## Migration, verification and recovery

1. Run `node --test cloudflare/cell-worker/admin.test.mjs cloudflare/cell-worker/manual-admin.test.mjs cloudflare/cell-worker/supplier-settings.test.mjs`.
2. Run `node cloudflare/cell-worker/uji-alur.mjs` and `npm run test:ui --prefix ppob-service`.
3. Run `npm run test:admin --prefix ppob-service`. This runs real handlers with
   migrated in-memory SQLite and synthetic internal accounts/supplier responses.
4. Validate migration and repricing on local D1 before production. Migration
   `migrations/0001_cell_admin.sql` is additive; it leaves historical facts NULL.
5. Record D1 Time Travel bookmark; apply migrations using Wrangler; deploy Worker
   with the D1 and assets bindings. Do not modify LandingAccounts or replace
   the account Durable Object with KV-only auth.
6. Smoke GET for storefront, login shell, health/catalog and anonymous admin API
   denial. Do not issue real purchases, refunds or balance mutations for QA.

If deployment fails, keep the additive schema and inspect before retrying. Revert
code only after accounting for old catalogue sync overwriting local sale state.
Do not rewind the production database across live financial activity merely to
undo the admin UI. `ppob-service/SESSION_CHECKPOINT.md` is the operational handoff;
project journal and linked Obsidian notes hold progress and verification evidence.
