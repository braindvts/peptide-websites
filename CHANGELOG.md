# Changelog

All notable changes to the Pulse Labs website.

## [Unreleased]

### Fixed
- Admin revenue stats now exclude cancelled orders
- Affiliate commissions are reversed when an order is cancelled
- Removed compare and wishlist features from nav and product pages

## [1.0.0] — 2026-06-26

Initial release. React + Vite + TanStack Router + Tailwind peptide e-commerce demo site.

### Added

#### Storefront
- Homepage with hero animation, featured products, promo banner, testimonials, and newsletter signup
- Product catalog with search and stock badges
- Product detail pages (COA info, stack builder, restock alerts, add to cart)
- Shopping cart and checkout flow
- Order tracking page (`/track`)
- Batch and COA lookup routes
- Age gate (21+)

#### Customer account
- Login and account page
- Order history
- Affiliate dashboard for approved partners

#### Admin (`brianasome@gmail.com`)
- Tabbed admin dashboard: Overview, Orders, Affiliates, Promos, Messages, Email log
- Order status updates with customer email notifications
- Promo code management
- Contact form inbox
- Revenue and fulfillment stats on overview

#### Content & trust
- Blog with article pages
- FAQ, shipping, testing, science, about, and SDS library pages
- Privacy and terms pages
- Affiliate program landing page
- Trust bar, payment methods, and testimonials

#### Growth & UX
- Dark mode toggle
- Referral / affiliate link tracking
- Newsletter signup
- SEO meta tags, `robots.txt`, and `sitemap.xml`
- Demo email notifications via FormSubmit (see `.env.example`)

### Infrastructure
- LocalStorage-backed demo data (orders, promos, cart, auth)
- GitHub repo: [braindvts/peptide-websites](https://github.com/braindvts/peptide-websites)
- Local dev: `npm run dev` from `C:\Users\luckd\pulse-labs`

### Notes
- WooCommerce integration is stubbed in `src/woo.ts` (not connected to a live store yet)
- Demo orders and cart data live in the browser — not synced to a server
