# La Baker Heritage — Boisar, District Palghar

Official web application for **La Baker Heritage**, serving fresh tiffins, weekly & monthly meal plans, 6 marinated microgreen sprout salads for hospitals/gyms/dieticians, 6 samosa varieties, pav bhaji, white & green pastas, multi-size cold drinks, and self-create Veg/Non-Veg Kitty Party catering across **Boisar, District Palghar, Maharashtra**.

## Features Implemented
- **Categorized Menu & Pricing**:
  - Thalis from **₹70 to ₹200** for college students, school children, office workers, and families (Veg & Non-Veg).
  - **Weekly (6-day)** and **Monthly (24–26 day)** meal plans.
  - **6 Microgreen Sprout Salads** with custom marinades & nutrition profiles for hospitals, gyms, and health dieticians.
  - **Snacks & Drinks**: 6 Samosa varieties, Butter/Cheese/Jain Pav Bhaji, White & Green Pastas (Veg & Chicken), and Cold Drinks with selectable **200ml–1000ml** sizes.
  - **Kitty Party Self-Create Menu Planner**: Interactive Vegetarian / Non-Vegetarian / Mixed menu builder with per-plate live pricing.
- **Tomorrow Pre-Order & Dual Fulfillment**:
  - Defaults to **Tomorrow** with Meal Slot selection, **Home Delivery** across Boisar areas or **Takeaway Pickup**.
- **Payments (Razorpay + COD)**:
  - **Razorpay Online Checkout** (`/api/razorpay/create-order` + HMAC-SHA256 `/api/razorpay/verify`), with built-in Test Mode preview when keys aren't configured yet.
  - **Cash on Delivery (COD)** with automatic **+₹45 extra delivery charge** enforced on both frontend and backend.
- **WhatsApp Direct Ordering**: Floating WhatsApp button + structured order sharing in Cart, Kitty Party Planner, Checkout Receipt, and Owner Portal.
- **Supabase Backend & Owner Dashboard**:
  - Customer registration/login (`profiles`, `orders`, `order_items`) in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
  - **Owner Portal** (`/owner`, default PIN `LBH2026` configurable via `OWNER_ACCESS_PIN`) with **Tomorrow's Kitchen Prep Totals** and one-click status updates.

## Setup
1. Copy `.env.example` to `.env` and fill in your Supabase & Razorpay keys.
2. In your Supabase SQL Editor, run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Deploy on Netlify and set environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `OWNER_ACCESS_PIN`).
