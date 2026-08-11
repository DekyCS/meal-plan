# Meal Plan

A single-page daily meal tracker: seven meals at 3,133 kcal / 227g protein, a week's shopping list, and the cooking methods.

Vite + React, no backend. State is in-memory and resets on refresh.

## Local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
npm run preview  # serve the production build
```

## Deploy

Push to GitHub and import the repo at [vercel.com/new](https://vercel.com/new), or:

```bash
npx vercel        # preview
npx vercel --prod # production
```

Vercel auto-detects Vite — build command `npm run build`, output directory `dist`. No environment variables needed.
