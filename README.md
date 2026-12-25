# PixelMart Client

Web app for PixelMart, a multi-vendor digital product marketplace.

## Purpose

PixelMart lets creators publish and sell digital products such as website templates, UI kits, source code, graphics, illustrations and e-books. Buyers discover, purchase and securely download products. Admins moderate the marketplace: users, seller applications, categories, products, orders, payments and reviews.

## Live URLs

- Client: https://pixel-mart-client-two.vercel.app/
- Server API: https://pixel-mart-server-beta.vercel.app/

## Key Features

- Email/password and Google authentication with Better Auth, using the MongoDB adapter and JWT plugin.
- Three roles (buyer, seller, admin) with role-based dashboards and protected routes enforced in `src/proxy.ts`.
- Become a Seller application flow with pending, approved and rejected states; admins approve or reject applications.
- Product search, filters (category, price, rating, file type), sorting and pagination on the Explore page, stored in URL query parameters.
- Product details with image gallery, add to cart, Buy Now, seller link and verified buyer reviews. Only buyers who purchased a product can review it.
- Server-side cart with server-calculated totals and Stripe Checkout sessions created by the server API.
- Secure paid downloads: time-limited download links for purchased products, with paginated download history.
- Seller dashboard: overview with Recharts charts, product management (add, edit, delete), file uploads, sales, earnings, reviews and profile.
- Admin dashboard: overview with charts, users, seller applications, categories, products, orders, payments, reviews and profile.
- Buyer dashboard: overview, purchases, downloads, reviews, become a seller and profile.
- Light, dark and system themes with `next-themes`.
- Auto-scrolling customer reviews marquee on the home page.
- AI website assistant chat widget backed by Google Gemini through `/api/chat`.
- Responsive layouts with mobile navigation and a collapsible dashboard sidebar.
- Motion animations that respect reduced-motion preferences.

## Pages

### Public pages

| Route | Description |
| --- | --- |
| `/` | Home page with hero, featured products, trending products, featured creators, why choose, customer reviews marquee and how it works. |
| `/explore` | Product search, filters, sorting and pagination. |
| `/products/[id]` | Product gallery, price, cart and Buy Now actions, seller info and verified buyer reviews. |
| `/sellers/[id]` | Public seller profile. |
| `/become-a-seller` | Redirect helper that sends visitors to login or to the correct Become a Seller location. |
| `/about` | About PixelMart. |
| `/contact` | Contact information and FAQ content. |
| `/privacy-policy` | Privacy policy. |
| `/terms` | Terms and conditions. |
| `/login` | Email/password and Google sign-in. Signed-in users are redirected to their dashboard. |
| `/register` | Account registration. New accounts start as buyers. |

### Protected and shared pages

| Route | Description |
| --- | --- |
| `/checkout` | Cart or Buy Now checkout; requires a signed-in user. |
| `/payment/success` | Payment verification and result page. |
| `/payment/cancelled` | Checkout cancelled page. |
| `/payment/failed` | Payment failed page. |
| `/unauthorized` | Access denied page for wrong role or blocked accounts. |

`src/proxy.ts` protects `/dashboard`, `/profile`, `/checkout`, `/payment`, and redirects signed-in users away from `/login` and `/register`.

### API routes

| Route | Description |
| --- | --- |
| `/api/auth/[...all]` | Better Auth request handler. |
| `/api/chat` | Server route for the Gemini-powered website assistant. |
| `/auth/upload-image` | Image upload route using ImgBB. |

### Dashboard pages

| Role | Route | Description |
| --- | --- | --- |
| Shared | `/dashboard` | Redirects to the signed-in user's role dashboard. |
| Buyer | `/dashboard/buyer` | Overview with stats, recent purchases and recently accessed downloads. |
| Buyer | `/dashboard/buyer/purchases` | Order and purchase history. |
| Buyer | `/dashboard/buyer/downloads` | Purchased products and download links. |
| Buyer | `/dashboard/buyer/reviews` | Create, edit and delete reviews for purchased products. |
| Buyer | `/dashboard/buyer/become-a-seller` | Seller application form and application status. |
| Buyer | `/dashboard/buyer/profile` | Profile settings. |
| Seller | `/dashboard/seller` | Overview with stat cards and monthly sales and earnings charts. |
| Seller | `/dashboard/seller/products` | List, sort, paginate and delete own products. |
| Seller | `/dashboard/seller/products/add` | Add a product with images and a digital file. |
| Seller | `/dashboard/seller/products/[id]/edit` | Edit an existing product. |
| Seller | `/dashboard/seller/sales` | Sales history. |
| Seller | `/dashboard/seller/earnings` | Earnings history. |
| Seller | `/dashboard/seller/reviews` | Reviews on own products. |
| Seller | `/dashboard/seller/profile` | Store and profile settings. |
| Admin | `/dashboard/admin` | Overview with stat cards and sales, revenue, registration and category charts. |
| Admin | `/dashboard/admin/users` | Search, filter, change role, block and unblock users. |
| Admin | `/dashboard/admin/sellers` | Review, approve and reject seller applications. |
| Admin | `/dashboard/admin/categories` | Create, edit, activate or deactivate, and delete categories. |
| Admin | `/dashboard/admin/products` | Search, filter, approve, reject, archive and delete products. |
| Admin | `/dashboard/admin/orders` | Search, filter and view order details. |
| Admin | `/dashboard/admin/payments` | Search, filter and view payment records. |
| Admin | `/dashboard/admin/reviews` | Search and delete reviews. |
| Admin | `/dashboard/admin/profile` | Admin profile settings. |

## Tech Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS v4 and shadcn/ui components built on `@base-ui/react`
- Motion for animations
- Better Auth with the MongoDB adapter and JWT plugin
- MongoDB for auth data
- Stripe Checkout for payments
- Supabase Storage for product file uploads and ImgBB for image uploads
- Google Gemini (`@google/genai`) for the AI website assistant
- Recharts for dashboard charts
- `next-themes` for theme switching and Sonner for toast notifications
- Lucide React for icons
- Plus Jakarta Sans and Space Grotesk fonts through `next/font`

## NPM Packages

| Package | Type | Purpose |
| --- | --- | --- |
| `@base-ui/react` | Runtime | Accessible primitives behind shadcn UI components |
| `@better-auth/mongo-adapter` | Runtime | MongoDB adapter for Better Auth |
| `@google/genai` | Runtime | Google Gemini SDK for website assistant |
| `@stripe/stripe-js` | Runtime | Stripe.js library for browser payments |
| `@supabase/supabase-js` | Runtime | Supabase client for product file uploads |
| `better-auth` | Runtime | Authentication for email and Google sign-in |
| `class-variance-authority` | Runtime | Component style variants |
| `cn` | Runtime | Class name merging helper for UI components |
| `lucide-react` | Runtime | Icon set for the interface |
| `mongodb` | Runtime | MongoDB driver used by Better Auth adapter |
| `motion` | Runtime | Animation library for React components |
| `next` | Runtime | Next.js App Router framework |
| `next-themes` | Runtime | Light, dark and system theme switching |
| `react` | Runtime | React library for UI components |
| `react-dom` | Runtime | React DOM renderer for browsers |
| `recharts` | Runtime | Chart library for dashboard overviews |
| `shadcn` | Runtime | CLI for adding shadcn UI components |
| `sonner` | Runtime | Toast notification component |
| `stripe` | Runtime | Stripe SDK for server-side payments |
| `tw-animate-css` | Runtime | Tailwind CSS animation utilities |
| `@tailwindcss/postcss` | Dev | Tailwind CSS PostCSS plugin |
| `@types/node` | Dev | TypeScript types for Node.js |
| `@types/react` | Dev | TypeScript types for React |
| `@types/react-dom` | Dev | TypeScript types for React DOM |
| `eslint` | Dev | JavaScript and TypeScript linter |
| `eslint-config-next` | Dev | ESLint rules for Next.js |
| `prettier` | Dev | Opinionated code formatter |
| `prettier-plugin-tailwindcss` | Dev | Sorts Tailwind class names |
| `tailwindcss` | Dev | Tailwind CSS framework |
| `typescript` | Dev | TypeScript compiler and type checker |

## Folder Structure

```text
src/
├── app/         App Router pages, layouts, API routes and icon.svg
├── components/  UI and feature components (auth, dashboard, home, layout, payment, products, seller, shared, ui)
├── config/      Navigation link configuration
├── lib/         API client, auth, cart, formatting, validators and helpers
├── types/       Shared TypeScript types
└── proxy.ts     Session and role checks for protected routes
```

## Environment Variables

Copy the names below into `.env` and fill in your own values. `.env.example` is included as a starting point. Never commit `.env` or real secrets.

| Variable | Purpose | Placeholder value |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the server API | `http://localhost:8000` |
| `BETTER_AUTH_URL` | Public URL of this client app for Better Auth | `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth to sign tokens | `your-better-auth-secret` |
| `MONGODB_URI` | MongoDB connection string for Better Auth | `your-mongodb-uri` |
| `BETTER_AUTH_GOOGLE_CLIENT_ID` | Google OAuth client ID | `your-google-client-id` |
| `BETTER_AUTH_GOOGLE_CLIENT_SECRET` | Google OAuth client secret | `your-google-client-secret` |
| `GOOGLE_CLIENT_ID` | Optional fallback Google OAuth client ID | `your-google-client-id` |
| `GOOGLE_CLIENT_SECRET` | Optional fallback Google OAuth client secret | `your-google-client-secret` |
| `IMGBB_API_KEY` | ImgBB API key for image uploads | `your-imgbb-api-key` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL for product file storage | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key for signed uploads | `your-supabase-anon-key` |
| `GEMINI_API_KEY` | Google Gemini API key for the assistant | `your-gemini-api-key` |
| `GEMINI_MODEL` | Gemini model used for assistant replies | `gemini-3.5-flash-lite` |
| `CHATBOT_REQUIRE_AUTH` | Set to `true` to require login for chat | `true` |

Only variables prefixed with `NEXT_PUBLIC_` reach the browser. Secrets such as `BETTER_AUTH_SECRET`, `MONGODB_URI`, OAuth client secrets, `IMGBB_API_KEY` and `GEMINI_API_KEY` must never be committed.

## Getting Started

1. Clone the repository and enter the project folder:

   ```bash
   git clone <repository-url>
   cd client-pixel-mart
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your local environment file and fill in the values:

   ```bash
   cp .env.example .env
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The client expects the server API at `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`).

Other scripts:

| Script | Purpose |
| --- | --- |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run format` | Format TypeScript and TSX files with Prettier |

## Roles and Access

| Role | Access |
| --- | --- |
| Buyer | Register and sign in, browse and search products, add to cart, pay with Stripe Checkout, download purchased products, review purchased products, submit a seller application and update profile. |
| Seller | Use the seller dashboard to add, edit and delete own products, upload product files, view sales, earnings and reviews, and update the store profile. Seller accounts cannot purchase products. |
| Admin | View marketplace overview charts, manage users, approve or reject seller applications, manage categories, moderate products and reviews, view orders and payments, and update profile. |

New accounts start as buyers. To create the first admin, change the user's `role` field to `admin` in the MongoDB database. After that, admins can change user roles from the Users page.

Blocked accounts are redirected to `/unauthorized`, and each role can only open its own dashboard section.

## Deployment Notes

- The app is deployed on Vercel.
- Configure all environment variables in the Vercel dashboard.
- Set `BETTER_AUTH_URL` to the live client URL and `NEXT_PUBLIC_API_URL` to the live server API URL.
- Add the live client domain to Better Auth trusted origins.
- Add the live client URL to the server's `CLIENT_URL` environment variable for CORS.
