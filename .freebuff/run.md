# Run doc — MarketLens preview

## Reproducing the artifacts

A fresh checkout needs dependencies and environment files:

1. Install dependencies (root + `server/` + `client/`):
   ```bash
   npm run install:all
   ```
2. Create the env files from the templates (values are local-only; never commit secrets):
   ```powershell
   Copy-Item client/.env.example client/.env
   Copy-Item server/.env.example server/.env
   ```
   On macOS/Linux use `cp`. The `.env` files are gitignored, so copy them from the
   main checkout (or the templates) for each new worktree. The client only needs
   `VITE_API_URL=http://localhost:8000/api` to render; the server needs real
   `SESSION_SECRET`, Google OAuth, and Cerebras values only for full functionality.
3. The API also requires a local MongoDB at the `MONGODB_URI` from `server/.env`
   (default `mongodb://127.0.0.1:27017/marketlens`). Initialize reference data with
   `npm run init:data` before first use.

## Running the preview server

The viewable app is the Vite React client. It renders standalone (the auth check
fails gracefully to the login page when the API is down), so the lightest preview
is the client dev server alone — no MongoDB needed:

```bash
npm run dev --prefix client
```

- Client: http://localhost:5173 (Vite default port)
- The Express API (port 8000, `npm run dev --prefix server`) is NOT part of the
  standalone preview; it exits at startup without MongoDB. Run both with plain
  `npm run dev` only when MongoDB is available.

Detach on Windows with Start-Process (`npm.cmd` explicitly; stdout and stderr to
different files):
```powershell
(Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','dev' -WorkingDirectory '<worktree>\client' -RedirectStandardOutput '<log>' -RedirectStandardError '<log>.err' -WindowStyle Hidden -PassThru).Id
```
Confirm the port answers with `Invoke-WebRequest http://localhost:5173/` before
registering the preview.
