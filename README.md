# Convene360 (front end)

The React front end of Convene360, a white-label appointment and client app for independent
professionals and small businesses. This repository holds the front end only; the server (Django,
PostgreSQL, Redis) lives in a separate, private project.

- React, Vite, Tailwind CSS, React Router, axios
- `npm ci`, then `npm run dev` (the dev server forwards `/api` to the server at `API_PROXY_TARGET`)
- `npm test`, `npm run lint`, `npm run build`
- Pushes to `main` are checked, built and published to GitHub Pages by
  [.github/workflows/pages.yml](.github/workflows/pages.yml). Set the repository variables
  `API_URL`, `TURNSTILE_SITE_KEY` and `STRIPE_PUBLISHABLE_KEY` (all public values) under
  Settings > Secrets and variables > Actions > Variables.
