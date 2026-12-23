# ফর্ম ১২১ সহায়িকা (Form No. 121 — Bengali Guided Filler)

A mobile-first, step-by-step interactive web application that asks questions in **clear, everyday Kolkata-newspaper Bengali** and fills out the **first two pages (Part A & Declaration)** of the official **Income Tax Department Form No. 121** (`Rule 211 / Section 393(6)`, replacing Forms 15G & 15H from April 1, 2026).

At the end, users get an instant **2-page A4 PDF** ready to **download**, **print**, or **forward directly to WhatsApp**.

## Live App
**https://derohit18.github.io/form-121-bengali/**

## Features
- **One question at a time in Bengali**: Friendly, Kolkata-editorial style Bangla guidance (`আপনার পুরো নাম কী?`, etc.) with smart validation and conditional steps.
- **Mobile-first design**: Large thumb-friendly controls, sticky Back/Next footer, numeric/email/tel keypads, quick-select district & place chips, and draft auto-save in `localStorage`.
- **Official English 2-page output**: Generates **Page 1 (Part A, items 1–14)** and **Page 2 (Declaration, clauses (i)–(v))** matching the Income Tax Department format so banks, post offices, and EPFO accept it directly.
- **Live auto-calculations**: Automatically computes **Column 12** (`Col. 10 + Col. 11(b)`), displays amounts in Bengali words (*হাজার / লক্ষ / কোটি টাকা*), and checks `Col. 13 ≥ Col. 12`.
- **Ready for offline signing**: Leaves a clean blank signature line above *Signature of the Declarant* on Page 2 for wet-ink pen signing after printing.
- **Print & WhatsApp sharing**: Uses the native Web Share API on mobile to send the actual PDF file directly to WhatsApp (with automatic download + `wa.me` fallback on desktop).
- **100% private & client-side**: Built with vanilla HTML, CSS, JS, and locally bundled `jsPDF` (`vendor/jspdf.umd.min.js`) — PAN and income details never leave your device.

## Files
- `index.html` — Mobile-first HTML shell
- `styles.css` — Kolkata-editorial design system & A4 `@media print` layout
- `app.js` — Step-by-step Bengali wizard, validation & WhatsApp share
- `pdf-generator.js` — 2-page A4 vector PDF builder
- `vendor/jspdf.umd.min.js` — Bundled jsPDF v2.5.2 (offline-ready)

## Disclaimer
This tool is an independent helper to fill out Form No. 121 (Part A & Declaration) accurately. Please verify all details and eligibility conditions under Section 393(6) of the Income-tax Act, 2025 before signing and submitting to your bank or deductor.
