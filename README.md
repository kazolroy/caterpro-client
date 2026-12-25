# CaterPro — Client

**CaterPro** is a catering service management platform: customers compare packages, book for an event and pay only after it is served; caterers manage packages and events; admins run the platform.

**Live site:** https://caterpro-client-eta.vercel.app · **Server repository:** https://github.com/kazolroy/caterpro-server

## Key features
- BetterAuth (e-mail/password and Google) with MongoDB adapter and JWT plugin; role-guarded routes that survive refresh
- Public catalogue with backend search, category and price filters, sorting and pagination
- Full menu on every package, booking form with live quotation, PDF quotation download
- Customer, Catering Manager and Admin dashboards with charts
- Pay-after-service checkout through SSLCommerz
- CaterPro Assistant chatbot (Gemini), notifications, reviews, wishlist, event calendar
- Responsive UI with skeletons, empty states, confirmation dialogs and toasts

## npm packages
next, react, react-dom, better-auth, @better-auth/mongo-adapter, mongodb, tailwindcss, daisyui, motion, recharts, react-hot-toast, lucide-react, jspdf, server-only, @fontsource-variable/fraunces, @fontsource-variable/plus-jakarta-sans, typescript

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```
Start the server repository first and run its seed script.

## Deploy (Vercel)
1. Add the variables from `.env.example` before the first build (`SERVER_URL` is read at build time).
2. `BETTER_AUTH_URL` = the production URL, no trailing slash.
3. Google Cloud Console → redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google`.
4. Redeploy after changing any variable.

## Accounts
The admin and demo accounts are created by the server's seed script using the passwords you set there.
