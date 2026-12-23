# outnite

React web app plus a local API for Accra event discovery.

```bash
npm install
npm run dev
```

The web app runs at `http://127.0.0.1:5173` and proxies `/api` to the local server on port `8787`.

Sign in with a Ghana phone number. In local development the API returns the 6-digit code on screen. New accounts are linked to the seeded Accra friend circle so RSVP social proof is visible immediately.

Data lives in `data/outnite.db`.
