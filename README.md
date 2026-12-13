# Onyx — Specialty Coffee Roasters

Interactive 8K-scaled Three.js PBR 3D web experience and specialty coffee storefront built with React, GSAP, Three.js, Vite, Express, and SQLite (`node:sqlite`).

## Project Structure

- `api/index.js` — Vercel Serverless Function entrypoint wrapping the Express API
- `vercel.json` — Vercel build, output (`dist`), and API/SPA rewrite configuration
- `server/index.js` — Express server and local static host
- `server/db.js` — SQLite schema (`products`, `origins`, `brew_guides`, `journal_posts`, `orders`, `order_items`, `subscribers`) & seed data
- `server/routes/api.js` — REST API endpoints with validation and transactional order processing
- `server/test.js` — Automated backend API & database test suite
- `src/App.jsx` — GSAP ScrollTrigger choreography (`01` → `06`), weekly catalog, and slide-over bag drawer
- `src/components/CoffeeScrollCanvas.jsx` — 8K-scaled Three.js PBR 3D coffee experience with physics-driven drops, ripples, splashes, and steam

## Local Development

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001/api`

## Production Build & Tests

```bash
npm run build
npm test
npm start
```

## Deploying on Vercel

Import this repository in Vercel with default settings (`vercel.json` configures `npm run build`, `dist` output, and `/api/*` routing with zero environment variables required).
