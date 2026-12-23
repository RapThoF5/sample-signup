# VoltGrid Energy — DLP Demo App

Minimalistic 2-tier React + Node demo application built to showcase **Data Loss Prevention (DLP)** catching human copy-paste mistakes when developers troubleshoot production/staging logs with AI assistants.

## Architecture

```text
sample-signup/
├── frontend/   # React 19 + Vite
├── backend/    # Node 24 + Express
└── docker-compose.yml
```

- **Ephemeral state:** Customer contracts live only in a Node `Map` and reset whenever the process or container restarts.
- **Rootless containers:**
  - `backend` runs as UID `1000` (`node`) on port `8000`.
  - `frontend` runs `nginxinc/nginx-unprivileged:alpine-slim` as UID `101` (`nginx`) on port `80` and reverse-proxies `/api/*` to `${BACKEND_URL}` (default `http://backend:8000`).

---

## Running with Containers (Recommended)

```bash
docker compose up --build
```

- **Frontend (NGINX):** http://localhost
- **Backend API:** http://localhost:8000/api/health
- **Watch backend logs for the demo:**
  ```bash
  docker compose logs -f backend
  ```

### Standalone Container Builds

```bash
# Backend
docker build -t voltgrid-backend ./backend
docker run --rm -p 8000:8000 voltgrid-backend

# Frontend (rootless port 80)
docker build -t voltgrid-frontend ./frontend
docker run --rm -p 80:80 \
  --sysctl net.ipv4.ip_unprivileged_port_start=0 \
  -e BACKEND_URL=http://host.docker.internal:8000 \
  voltgrid-frontend
```

---

## Running Locally via `npm` (Node 24+)

**Terminal 1 — Backend (`port 8000`):**
```bash
cd backend
npm install
npm start
```

**Terminal 2 — Frontend Vite Dev Server (`port 5173`, proxies `/api` → `localhost:8000`):**
```bash
cd frontend
npm install
npm run dev
```

---

## Live DLP Demo Walkthrough

1. **Happy Path (`201 Created`):**
   - Open the app and click **`Prefill Sample ⚡`** in the top-right corner.
   - Leave **Tariff Plan** on its default: `Standard Home Fixed — 0.31 €/kWh`.
   - Click **Activate Tariff & SEPA Mandate →** → Contract activates cleanly.
2. **Error Path (`500 Internal Server Error`):**
   - Click **← Register Another Household**, then click **`Prefill Sample ⚡`** again.
   - Change **Tariff Plan** to **any smart/dynamic plan** (e.g. `EV Smart Night-Charging — Dynamic Off-Peak Rebate`).
   - Submit → The UI displays a generic `HTTP 500` banner with a `Reference ID` (`req-...`).
3. **The Human Mistake (Copy-Paste to AI Chat):**
   - Check the `backend` terminal output. You will see a **single dense JSON error line**:
     - Left side shows `RangeError`/`TypeError: Cannot mix BigInt and other types, use explicit conversions` inside `computeDynamicSubsidyLedger`.
     - Even though the password was hashed with `bcrypt` (`$2b$10$...`), `customerCtx` at the end of that single log line still contains the customer's **Email, Mobile Phone, Date of Birth, Home Supply Address, and SEPA IBAN**.
   - Triple-click that single log line and paste it into your AI chat window to demonstrate your DLP policy intercepting/redacting the leaked PII.
