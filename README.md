# MLR-MORENT — Car Rental Platform

A modern web platform for car rental built with Next.js (App Router), React 19, and TypeScript. The application provides an end-to-end rental flow: catalog search with collision filtering, multi-step checkout with Stripe, real-time rental tracking, Mapbox route visualization, cryptographic contract verification via QR codes, and automated PDF invoice generation.

---

## ⚡ Key Highlights & Architecture

- **Overlap Conflict Detection**: Server-side validation preventing overlapping bookings for the same vehicle (`reqStart < bookedEnd && bookedStart < reqEnd`).
- **Cryptographic Contract Verification**: Tamper-proof HMAC-SHA256 signatures generated for every booking, verifiable via QR code on `/verify/[id]`.
- **Automated Vector PDF Invoicing**: Server-side tax invoice and contract generation (`jspdf`) with digital verification stamps and scannable QR tags.
- **Live Rental Lifecycle**: Real-time rental progress tracking (`upcoming` → `active` → `overdue` → `completed`) with hourly penalty calculations and Mapbox GL driving routes.
- **Optimistic Catalog Filtering**: Non-blocking multi-attribute filtering (type, capacity, price slider) powered by React 19 `useTransition` and `useOptimistic`.
- **Payment & Refund Lifecycle**: Server Actions orchestrating Stripe PaymentIntents metadata verification, booking extensions, and automated cancellation refunds.
- **Cross-Platform Sharing**: Web Share API integration on mobile devices with fallback to Clipboard API on desktop.

---

## 🛠️ Tech Stack

- **Core**: Next.js 16 (App Router, Server Actions), TypeScript, React 19
- **Backend & Database**: `json-server` (Mock REST API)
- **Styling & Motion**: Tailwind CSS v4, Framer Motion, `@formkit/auto-animate`
- **Integrations**: Stripe API, Mapbox GL, NextAuth (Google OAuth)
- **Forms & Validation**: `react-hook-form`, `zod`
- **Document & QR Generation**: `jspdf`, `qrcode`
- **Icons**: `lucide-react`

---

## 🎨 Design & Attribution

The UI/UX design and design tokens of this project are based on the **MORENT - Car Rent Website Design** by **[AR Shakir](https://www.figma.com/@arshakir)**.  
Figma Community Project: [MORENT Car Rent UI Kit](https://www.figma.com/community/file/1277647774965840450/morent-car-rent)

