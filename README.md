# MOTOSPORTINDIA — Frontend Redesign (React)

React frontend demo for MOTOSPORTINDIA, a car workshop in Wadghar, Panvel.
Built to show the owner the capability before the full MERN build.

## Stack

Vite + React, plain CSS, hash-based routing (works on GitHub Pages with no
server rewrites). Deployed to GitHub Pages from the `gh-pages` branch (built `dist/` pushed
there; the current GitHub token cannot add Actions workflows).

## Pages

- `#/` Home
- `#/services` Services (autoshop): repair, oil change, check-engine, tyres, modification, accessories
- `#/spare-parts` Spare Parts catalogue with search, category and car-model filters
- `#/second-hand-cars` Second-hand Cars with search, fuel and body filters
- `#/contact` Contact
- `#/job-order` Job Order (internal demo, see below)
- `#/owner` Owner view (demo tracking, see below)

## Owner's rules, as implemented

- **No prices shown** for spare parts or second-hand cars. Listings say
  "Price on enquiry".
- **WhatsApp on every listing.** Each part/car button opens
  `https://wa.me/919820289008` with a pre-filled message naming that exact
  item and asking about availability and price.
- **Dark/light theme toggle**, remembered in `localStorage`.

## Tracking concept (demo vs real)

The owner wants to know who clicked what and to be notified when users view
parts. This frontend demo logs listing views and WhatsApp clicks (time, item,
action) into the browser's `localStorage` and shows them on the `#/owner`
page. That only demonstrates the concept on one device.

A frontend alone cannot identify anonymous visitors or notify the owner.
The real version needs a backend:

1. The site sends each view/click to an API, e.g. `POST /api/track`
   (item id, action, timestamp, session id).
2. The owner gets a dashboard of views/enquiries and a notification
   (WhatsApp or email) for new interest.
3. Identity comes when the visitor sends the WhatsApp message, or leaves a
   name/phone in an enquiry form.

That backend (Node/Express + MongoDB, admin login for adding parts and
marking them sold) is the next phase.

## Job Order (internal demo)

`#/job-order` is the workshop's internal estimate tool. The owner/worker
fills customer name and mobile, vehicle, complaints, vehicle condition at
intake (panel-by-panel OK/Dent/Scratch/Damage with notes, fuel level, items
left in car, dashboard warning lights, to prevent pre-existing damage
disputes; included in the PDF) and line items
(Part/Labour/Service, qty, rate; discount and GST % optional), then:

1. **Send to customer on WhatsApp** validates the form, generates an A4 PDF
   job order/estimate in the browser (jsPDF, lazy-loaded;
   `JobOrder-<number>.pdf` with items, totals, terms and signature lines),
   downloads it, and opens WhatsApp to the customer's number with a
   pre-filled approval message naming the customer, vehicle, job order
   number and estimated total, asking them to reply APPROVED.
2. **Download PDF only** and **Copy approval message** are separate buttons.
3. Drafts and sent job orders are saved in `localStorage` with status
   (Draft / Sent for approval / Approved / Rejected, marked manually in the
   demo) and can be reopened.

Honest demo limit: a `wa.me` link cannot attach a file, so the worker
attaches the downloaded PDF in the WhatsApp chat that opens. Automatic PDF
sending, real approval capture and records need the backend phase: worker
login (this page must not be public in production), job orders in MongoDB,
WhatsApp Business API to send the PDF and receive approval via webhook,
and/or a customer approval-link page. Customer details in this demo stay
on the device; nothing is uploaded. Pure logic (totals, mobile validation,
approval message) is unit-tested: `npm test`.

## Sample data

Part and car listings are samples, clearly marked. Gallery photos are
placeholders for the workshop's own photos. No ratings, certifications or
years-in-business claims are made.

## Run locally

```bash
npm install
npm run dev
```

## WhatsApp automation plan (OpenWA)

Automatic job-order PDF sending, APPROVED-reply capture and owner
notifications are planned on [OpenWA](https://github.com/rmyndharis/OpenWA),
a free self-hosted WhatsApp API gateway, trial-run locally on 16 Dec 2026
(installed, built, health/auth verified, no number connected). Full plan,
architecture, backend endpoint design, engine tradeoff and pilot steps:
[docs/OPENWA-PLAN.md](docs/OPENWA-PLAN.md).

Headline rules: dedicated secondary number only, never the workshop's
primary business number (unofficial-client ban risk); warm-up and send
pacing; manual `wa.me` flow stays as fallback; official WhatsApp Cloud API
is the production path once the workshop depends on it daily.

## Design

Near-black motorsport system adapted from the BMW M DESIGN.md on
[getdesign.md](https://getdesign.md/), re-skinned with the workshop's own
orange-red accent. No BMW branding. Mobile-first, sticky Call/WhatsApp bar.
