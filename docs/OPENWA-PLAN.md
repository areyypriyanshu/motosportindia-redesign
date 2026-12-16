# OpenWA plan — WhatsApp automation for job orders and enquiries

Status: evaluated and trial-run locally on 16 Dec 2026 (OpenWA v0.39.2,
github.com/rmyndharis/OpenWA). The gateway installed, built and ran on
Node 24 with SQLite and the baileys engine; health, readiness, API-key auth
(401 without key) and Swagger docs all verified. **No WhatsApp number was
connected.** Connecting a number is the owner's pilot decision, see
"Pilot steps" below.

## Why OpenWA

The demo's `wa.me` links can pre-fill text but cannot attach the job-order
PDF, cannot receive the customer's APPROVED reply, and cannot notify the
owner. OpenWA is a free, self-hosted WhatsApp API gateway (NestJS, Docker,
REST API + webhooks) that can do all three:

- Send the job-order PDF as a WhatsApp document with the approval message
  as its caption.
- Receive the customer's reply via webhook and update the job order status.
- Notify the owner about new enquiries and approvals.

## Architecture

```
React frontend (this repo)
        |
        v
Express backend (next phase, MERN)
  - worker login, job orders + parts + cars in MongoDB
  - generates the job-order PDF server-side
  - holds the OpenWA API key (server-side only, never in the browser)
        |
        v
OpenWA gateway (self-hosted, Docker on a VPS)
  - one WhatsApp session, dedicated secondary number (see risks)
        |
        v
WhatsApp  <->  customer
        |
        +-- webhooks back to Express: message.received (APPROVED / REJECTED),
            message.failed, delivery/read receipts
```

## Job-order flow with OpenWA

1. Worker prepares the job order in the (login-protected) Job Order page.
2. Express saves it in MongoDB, generates the PDF, and calls OpenWA:

   ```http
   POST /api/sessions/:sessionId/messages/send-document
   X-API-Key: <server-side key>
   Content-Type: application/json

   {
     "chatId": "91XXXXXXXXXX@c.us",
     "base64": "<pdf bytes, base64>",
     "mimetype": "application/pdf",
     "filename": "JobOrder-MSI-20261216-XXXX.pdf",
     "caption": "Hi <name>, your MOTOSPORTINDIA job order <number> for <vehicle> is attached. Estimated total: Rs <total>. Reply APPROVED to start the work, or call us with questions."
   }
   ```

   Response `201 { messageId, timestamp }` means accepted by the gateway,
   not yet delivered; delivery/read state arrives via webhook/receipts.
   An `Idempotency-Key` header makes retries safe (no double sends).
   Before the first send to a number, check it is on WhatsApp:
   `GET /api/sessions/:sessionId/contacts/check/:number`.
3. Customer replies APPROVED or REJECTED. OpenWA posts a
   `message.received` webhook to Express, which matches the sender number
   to the open job order, updates its status, and notifies the owner
   (dashboard + WhatsApp/email).
4. Same webhook path powers owner notifications for part/car enquiries:
   identity comes from the customer's WhatsApp number, which is exactly
   what anonymous page views cannot provide.

## Backend stub design (docs only, not built yet)

### `POST /api/job-orders` (worker login required)

Request: customer `{ name, mobile }`, vehicle
`{ model, registration, odometerKm }`, `complaints`, `condition`
(panel checklist, fuel level, items in car, warning lights),
`items[]` `{ type: Part|Labour|Service, description, qty, rate }`,
`discount`, `gstPercent`, `expectedDelivery`, `preparedBy`.

Response `201`: `{ id, number: "MSI-20261216-XXXX", status: "draft",
totals: { subtotal, discount, gst, grandTotal }, createdAt }`.
Totals are computed server-side, never trusted from the client.

### `POST /api/job-orders/:id/send` (worker login required)

No body. Generates the PDF, sends it via OpenWA `send-document` with the
approval caption, sets status `sent_for_approval`.

Response `200`: `{ id, status: "sent_for_approval",
whatsapp: { messageId, sentAt } }`.
Errors: `409` if already approved/sent and unchanged, `502` if OpenWA
rejects or is unreachable (job order stays draft, worker can retry or fall
back to the manual `wa.me` + attach flow).

### `POST /api/webhooks/openwa` (no login; HMAC-verified)

OpenWA delivery body: `{ event, timestamp, sessionId, idempotencyKey,
deliveryId, data }`, signed with `X-OpenWA-Signature: sha256=<hex>`
(HMAC-SHA256 over the raw body, using the webhook secret). Express must:

1. Verify the signature against the raw request body; reject `401` on
   mismatch.
2. Deduplicate on `idempotencyKey` (deliveries can repeat).
3. For `message.received` with body matching APPROVED/REJECTED
   (case-insensitive, trimmed), find the sender's latest
   `sent_for_approval` job order and update its status, then notify the
   owner. Anything else is logged as a general enquiry notification.
4. Always answer `200` quickly once verified; do slow work after.

## Engine choice: baileys vs whatsapp-web.js

| | baileys | whatsapp-web.js |
| --- | --- | --- |
| How it connects | WhatsApp multi-device WebSocket protocol directly | Drives a real headless Chromium (WhatsApp Web) |
| RAM per session | ~30-80 MB | ~300-500 MB |
| Ban-risk profile | Higher: easier for WhatsApp to fingerprint | Lower: looks like genuine WhatsApp Web traffic |
| Setup | No Chromium download | Needs Chromium + system libraries |

The local trial used **baileys** because it is light and needs no Chromium.
For the owner's pilot, account safety matters more than RAM: if the VPS
can spare ~1 GB, **whatsapp-web.js is the safer default**. Either way the
risk is never zero (see below). Engine is one env var: `ENGINE_TYPE`.

## Risks and rules (non-negotiable)

OpenWA is unofficial: it connects through reverse-engineered clients, not
Meta's official WhatsApp Cloud API. WhatsApp can restrict or ban numbers
that automate. Therefore:

1. **Dedicated secondary number only.** Never connect the workshop's
   primary business number (98202 89008). If the pilot number is banned,
   the workshop must not lose its customer line.
2. **Warm up the number** for several days as a normal human user before
   any automated send. No blasting on day one.
3. **Pace sends** (`SEND_PACING_ENABLED=true`, daily caps) and only message
   customers who gave their number and expect the job order. No cold
   marketing blasts; that is the fastest way to get restricted.
4. **Keep the manual fallback**: the current `wa.me` button + attach-PDF
   flow stays in the UI if the gateway is down or the number is restricted.
5. **Production path is the official WhatsApp Cloud API** (directly or via
   a provider such as Wati) once the workshop depends on this daily.
   OpenWA is the free pilot, not the permanent foundation.
6. First message to a brand-new contact can occasionally be dropped by
   WhatsApp's trust policy even when the API returns success; the worker
   confirms receipt for important job orders until the number is seasoned.

## Hosting needs

- Always-on VPS (the gateway must stay connected to WhatsApp), Docker
  recommended: `docker compose up -d`, dashboard + API on port 2785.
- RAM: ~512 MB-1 GB total with baileys; ~1-2 GB with whatsapp-web.js.
  Trial idle RSS was ~340 MB for the gateway process alone (baileys,
  SQLite, no session connected).
- SQLite is fine for one workshop; PostgreSQL/Redis only if it grows.
- Put a TLS reverse proxy in front for anything internet-facing; the API
  key travels in a header and must never cross plain HTTP publicly.
- Back up the session data directory; losing it means re-scanning the QR,
  and re-linking can hit WhatsApp's passkey gate on some accounts.

## Security

- OpenWA API key lives only in the Express backend's environment. It never
  reaches the browser, the repo, or logs. Mint a scoped `operator` key for
  the backend; keep the master/admin key offline.
- Webhook secret set (min 16 chars), signature verified on every delivery,
  idempotency-key deduplication.
- Job Order page behind worker login before any real customer data;
  customer names/numbers are personal data, keep them in MongoDB with
  access control, not in browser `localStorage` (demo only).
- Gateway dashboard not exposed publicly; admin access via the VPS only.

## Pilot steps (owner decision)

1. Owner gets a dedicated secondary SIM/number for WhatsApp automation.
2. Warm it up a few days as a normal account (profile photo, chats with
   saved contacts).
3. Deploy OpenWA on a small VPS with Docker, `ENGINE_TYPE` chosen as
   above, strong API key, send pacing on.
4. Scan the QR once to link the dedicated number (owner/Ray present;
   never share the QR or session files).
5. Build the Express endpoints above, test end-to-end with Ray's own
   number as the "customer" first, then one real job order.
6. Review after 2-4 weeks: delivery rate, any restriction warnings,
   then decide on staying, or moving to the official Cloud API.
