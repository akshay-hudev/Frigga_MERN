# SpendWise – MERN Expense Tracker

SpendWise helps people see where their money goes each month. You log expenses, set a monthly budget, and the dashboard tells you in one sentence how much is left, what that means per day, and whether your spending is running ahead of the calendar.

**The problem it solves:** many people track spending in notes apps or spreadsheets. Those can't easily answer "how much can I still spend per day this month?" or "where did my money go?". SpendWise answers both at a glance, and every user's data stays private to their own account.

| | |
| --- | --- |
| **Live demo** | https://frigga-mern.vercel.app (demo account: `demo@spendwise.app` / `demo1234`, or sign up) |
| **API health** | https://spendwise-api-bzoq.onrender.com/api/health |
| **UI design (Figma)** | https://www.figma.com/design/nAM6QMt4BnfoJN2693n5lf |

> **About the live demo:** it runs on free plans, with data stored in **MongoDB Atlas** (free M0 cluster). The API sleeps after 15 idle minutes, so the first request can take up to a minute; the app shows a "server is waking up" message and pings the API on load.

![Dashboard](docs/screenshots/dashboard.png)

---

## Features

| Area | What you can do |
| --- | --- |
| **Accounts** | Sign up and log in (JWT). Passwords are hashed with bcrypt, and you stay logged in after a page refresh. |
| **Month at a glance** | A headline sentence with what is left of the budget and the daily allowance for the remaining days, plus a pace meter: budget used (bar) against time gone (marker). It turns amber when spending runs ahead of the calendar and red when the budget is exceeded. Past months get their own summary ("November ended ₹12,625.75 under budget"). |
| **Expenses** | Add, edit and delete expenses: title, amount, category, date and an optional note. Deleting asks for confirmation in a dialog, and every change is confirmed with a toast. |
| **Ledger** | Expenses grouped by day with day totals, newest first, 20 at a time with "Show more". |
| **Find** | Search by title and filter by category; the label always describes the rows on screen ("2 matching in December"). |
| **Months** | Step back through previous months; months in the future are not offered. |
| **Where it went** | A donut chart of spending per category with a tooltip per slice, plus each category's icon, share and total, largest first. Hovering a row highlights its slice. |
| **Spending pace** | An area chart of the running total for the month against a dashed "even pace" line (budget spread evenly over the days), with today marked and a tooltip showing that day's spend, the total so far and where an even pace would be. |
| **Stat cards** | Spent, left (or over budget), daily allowance and number of expenses for the month. |
| **Budget** | Set or change the monthly budget inline. |
| **Validation** | Forms are checked in the browser for instant feedback and checked again on the server. Server errors appear next to the field they belong to. |
| **Error handling** | Every API error comes back as JSON in the same shape, with the right HTTP status (400, 401, 404, 409, 500). |
| **Look and layout** | Dark theme built on shadcn/ui, with a colour and icon for every category, a sidebar for jumping between sections, an account menu, and a sign-in page that previews the dashboard. A "Fill in the demo account" button on the login page. |
| **Responsive** | Works from a 390 px phone screen up; the sidebar becomes a top bar with a slide-out menu on small screens. |

### Main user workflows
1. **Register → land on the dashboard.** Invalid input is rejected with a message under each field.
2. **Add an expense.** The ledger, the headline and the category breakdown update straight away.
3. **Edit or delete an expense.**
4. **Filter** by search text or category, and step back to earlier months.
5. **Set a budget** and watch the daily allowance and pace meter.
6. **Session expiry.** When the token is invalid or expired, you're logged out and sent back to the login page.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS v4, shadcn/ui (Radix primitives), Recharts, lucide icons, sonner toasts |
| Backend | Node.js (≥ 20), Express 5 |
| Database | MongoDB with Mongoose 9 |
| Validation | Zod 4 (server); mirrored rules on the client |
| Auth & security | JSON Web Tokens, bcryptjs, Helmet, CORS, express-rate-limit on auth routes |
| Testing | Jest + Supertest + mongodb-memory-server (API); Vitest + React Testing Library (UI) |
| Design | Figma (tokens, components, the main screens and a capture of the final dashboard) |
| Hosting | Vercel (frontend), Render (API) |

---

## Architecture

```
┌──────────────────────┐   /api/* (JSON, Bearer token)  ┌──────────────────────────┐        ┌───────────┐
│  React (Vite)        │ ─────────────────────────────▶ │  Express API             │ ─────▶ │  MongoDB  │
│  pages / components  │ ◀───────────────────────────── │  routes → middleware →   │ ◀───── │  users    │
│  AuthContext, api.js │                                │  controllers → models    │        │  expenses │
└──────────────────────┘                                └──────────────────────────┘        └───────────┘
```

A request goes through these layers in the API:

`route` → `requireAuth` (verifies the JWT and loads the user) → `validate(schema)` (Zod: parses, cleans up and checks the input) → `controller` (business logic, Mongoose queries) → response.

Any error thrown along the way ends up in **one central `errorHandler`**. It turns Zod, Mongoose, duplicate-key and JSON-parse errors into a consistent JSON response:

```json
{ "error": { "message": "Validation failed", "details": [{ "field": "amount", "message": "Amount must be greater than 0" }] } }
```

### Project structure

```
.
├── server/                     Express + MongoDB API
│   ├── src/
│   │   ├── config/             env loading, DB connection
│   │   ├── models/             User, Expense (Mongoose schemas)
│   │   ├── validators/         Zod schemas for bodies, params, queries
│   │   ├── middleware/         auth (JWT), validate, errorHandler
│   │   ├── controllers/        auth & expense request handlers
│   │   ├── routes/             URL → middleware → controller
│   │   ├── utils/              ApiError, categories
│   │   ├── app.js              builds the Express app (used by tests)
│   │   ├── server.js           picks the database (MONGODB_URI or IN_MEMORY_DB) and starts listening
│   │   ├── seed.js             demo account with expenses dated relative to today
│   │   └── dev-memory.js       zero-setup local mode (same path as IN_MEMORY_DB)
│   └── tests/                  Jest + Supertest API tests
├── client/                     React + Vite frontend
│   └── src/
│       ├── api/client.js       fetch wrapper, token storage, ApiError, cold-start handling
│       ├── context/            AuthContext (login, register, logout, session restore)
│       ├── pages/              Login, Register, Dashboard, NotFound
│       ├── components/         BudgetHeadline, SpendingChart, StatCards, ExpenseLedger,
│       │                       ExpenseForm, CategoryBreakdown, Sidebar, …
│       ├── components/ui/      shadcn/ui building blocks (button, card, dialog, sheet, chart, …)
│       ├── lib/                category colours and icons, class-name helper
│       └── utils/              pace maths, chart series, month helpers, formatting, validation
└── docs/screenshots/
```

### Design decisions
- **Every query is scoped to the logged-in user.** Expense lookups filter by both `_id` and `user` in one atomic query. Another user's expense returns 404, not 403, so the API doesn't reveal that it exists.
- **Only validated fields reach the database.** Controllers write `req.validated.body`, which Zod has stripped of unknown keys, so a body containing `user` or `_id` cannot move an expense to another account (covered by a test).
- **No silent coercion of JSON bodies.** `amount` accepts a number or a numeric string, `date` a `YYYY-MM-DD` or ISO string from 2000 onwards. `true`, `[5]`, `null` and `0` are rejected rather than turned into `1`, `5` or 1970-01-01.
- **The same login error for a wrong password and an unknown email**, so nobody can probe which emails are registered.
- **The search text is regex-escaped**, so input like `(out)` matches literally.
- **Compound index `{ user: 1, date: -1 }`** to match the most common query: "my expenses, newest first".
- **Monthly totals are calculated in MongoDB** with an aggregation pipeline, not by loading every expense into Node.
- **`app.js` is separate from `server.js`**, so tests import the app without opening a port.
- **Express 5** forwards errors from async handlers automatically. `req.query` is read-only in Express 5, so validated input is stored on `req.validated`.
- **Responses that arrive late are ignored.** The dashboard only applies the newest list/summary response, so fast filter changes can't show stale results.

---

## API reference

All routes are under `/api`. Routes marked 🔒 need the header `Authorization: Bearer <token>`.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | API and database status |
| GET | `/categories` | List of allowed categories |
| POST | `/auth/register` | `{ name, email, password }` → `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` |
| GET 🔒 | `/auth/me` | Current user |
| PATCH 🔒 | `/auth/me/budget` | `{ monthlyBudget }` |
| GET 🔒 | `/expenses` | Query: `month` (YYYY-MM) or `from`/`to` (inclusive), `search`, `category`, `page`, `limit` (≤ 100) → `{ items, total, page, totalPages }` |
| POST 🔒 | `/expenses` | `{ title, amount, category, date, note? }` |
| GET 🔒 | `/expenses/:id` | One expense |
| PATCH 🔒 | `/expenses/:id` | Any subset of the fields |
| DELETE 🔒 | `/expenses/:id` | 204 No Content |
| GET 🔒 | `/expenses/summary?month=YYYY-MM` | Total, count, budget, remaining, breakdown by category and daily totals |

---

## Setup and installation

**Prerequisites:** Node.js 20 or newer and npm. A MongoDB instance (local or [Atlas](https://www.mongodb.com/atlas)) is optional – see option B.

```bash
git clone https://github.com/akshay-hudev/Frigga_MERN.git
cd Frigga_MERN
npm run install:all          # installs server/ and client/ dependencies
```

### Option A – with your own MongoDB
```bash
cp server/.env.example server/.env   # then set MONGODB_URI and JWT_SECRET
npm run dev:server                   # API on http://localhost:5000
npm run dev:client                   # in a second terminal: UI on http://localhost:5173
npm --prefix server run seed         # optional: adds the demo account
```

### Option B – zero setup (in-memory MongoDB)
```bash
npm run dev:server:memory            # embedded MongoDB + API + demo account
npm run dev:client                   # in a second terminal
```
Log in with `demo@spendwise.app` / `demo1234`. Data is lost when the server stops.

Open **http://localhost:5173**. In development, Vite forwards `/api` requests to the API, so no CORS setup is needed.

### Environment variables (`server/.env`)
| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | – | MongoDB connection string. Always takes precedence. |
| `IN_MEMORY_DB` | – | `true` with no `MONGODB_URI`: start an embedded throwaway MongoDB seeded with the demo account (resets on restart). With neither set, the server refuses to start. |
| `JWT_SECRET` | dev-only fallback | **Required in production.** Secret used to sign tokens |
| `JWT_EXPIRES_IN` | `1d` | How long a token stays valid |
| `PORT` | `5000` | API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

---

## Deployment

| Part | Host | Notes |
| --- | --- | --- |
| Frontend | **Vercel** (`client/`) | Vite build. `client/vercel.json` forwards `/api/*` to the Render API, so the browser only talks to one origin, and sends every other path to `index.html` for client-side routing. |
| API | **Render** free web service (`server/`) | Build `npm ci --omit=dev`, start `npm start`, health check `/api/health`. Env: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`. |
| Database | **MongoDB Atlas** (free M0 cluster) | Connection string in Render's `MONGODB_URI`. Without it, `IN_MEMORY_DB=true` runs a throwaway embedded MongoDB instead (used before Atlas was attached). |

Both hosts redeploy automatically on every push to `main`. Everything runs on free plans.

---

## Screenshots

| Log in | Sign-up validation |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Register validation](docs/screenshots/register-validation.png) |

| Filtering by category | Edit with validation errors |
| --- | --- |
| ![Filter](docs/screenshots/filter.png) | ![Edit validation](docs/screenshots/edit-validation.png) |

| A past month | Mobile |
| --- | --- |
| ![Past month](docs/screenshots/past-month.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## Testing

```bash
npm test                 # runs both suites
npm --prefix server test # 40 API tests
npm --prefix client test # 41 UI tests
```

**API tests (Jest + Supertest, real in-memory MongoDB).** They check the HTTP responses *and* what was written to the database:
- Register, login and `/me`: passwords are hashed and never returned, duplicate emails are rejected (case-insensitive), each field gets its own validation error.
- Malformed JSON → 400; unknown route → 404; missing or invalid token → 401.
- Full create → read → update → delete cycle, checked against the database after each step.
- **PATCH:** `user`/`_id` in the body are ignored, junk values (`null`/`0` dates, boolean/array/null amounts) are rejected without touching the stored expense, field rules apply on update, malformed id → 400, missing id → 404.
- **User isolation:** user B can't read, edit, delete or list user A's expense.
- Filtering by month, category, date range (inclusive `to`) and search text, plus pagination and sort order.
- Monthly summary totals, the category breakdown, the daily totals and the over-budget calculation.
- Demo seeding, and the server refusing to start with no database configured.

**UI tests (Vitest + React Testing Library):**
- Validation rules for login, register and expenses.
- `ExpenseForm`: blocks an empty submit, trims and converts values, clears after create, shows server field errors next to the right input, pre-fills in edit mode.
- `ExpenseLedger`: day grouping, partial day totals, and labels that describe the rows on screen.
- Budget pace maths (current, past and future months; on track / ahead / over).
- Chart series: one point per day, the running total stops at today (and is absent for future months), past months run to the end, and there is no pace line without a budget.
- API client: network failures and 502/503/504 give the "server is waking up" message; a 401 keeps the server's message.
- Session restore: a 401 clears the saved token, a sleeping server does not.

**Bugs found and fixed while testing:**
- An update without a `note` wiped the note, because the create schema's default was reused for updates.
- `z.coerce` accepted junk JSON (`{"date": null}` saved as 1970-01-01, `{"amount": true}` saved as 1) – found while reviewing the PATCH path with Code0.
- The `to` date filter excluded expenses on the `to` day itself.
- Changing a filter briefly showed the old count with the new label ("10 matching in December").
- On a cold start the app showed "Request failed (504)", and restoring a session logged the user out on *any* error rather than only on 401 – both found with Code0.
- In the budget card the "Change" button inherited the heading size, and the category bars were too faint – found by reviewing screenshots.
- Setting `NODE_ENV=test` inside test files had no effect because ES module imports run first; it moved to a Jest `setupFiles` script.

---

## Known limitations
- **Cold starts:** the first request after 15 idle minutes can take up to a minute.
- **One budget for every month**; changing it also changes how past months are judged.
- **The ledger shows at most 100 expenses per month** (the API's page-size cap).
- **Single currency (₹ INR)** with no conversion.
- **Dates are stored as UTC calendar days.** The "no future dates" check allows one day of slack for timezones ahead of the server.
- **The JWT is stored in `localStorage`.** Simple, but an XSS bug could expose it; a production version should use httpOnly cookies with refresh tokens.
- **Rate limiting covers only login and register**, and its counters are in memory (not shared across instances).
- **No password reset, email verification, CSV import/export or recurring expenses.**

---

## AI development experience – Code0

The [Code0 (CodeZero) VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was used inside VS Code with this repository connected to its index (`frigga_mern`). Code0 ran in "asks first" mode: every file edit and shell command it proposed had to be allowed, so each change below was read before it was applied. Four development activities:

### 1. Understanding the request path and finding risks (code understanding / review)
- **Task:** "Walk me through what happens on the server when the client sends `PATCH /api/expenses/:id`: which middleware runs in what order, how the body is validated, and how the controller guarantees a user can only edit their own expense. Point out anything risky or untested."
- **How Code0 helped:** it searched its code index and read the route, middleware, validator and controller files, then produced a step-by-step trace with file and line references (helmet → cors → JSON parser → `requireAuth` → `validate(params)` → `validate(body)` → `updateExpense`). It explained why ownership is safe (the owner check and the write are one `findOneAndUpdate`; 404 instead of 403) and listed risks: `z.coerce` turning `null`/`0` dates into 1970-01-01 and `true`/`[5]` amounts into numbers, ownership depending on Zod stripping unknown keys with no test, no rate limit on expense routes, the JWT in `localStorage`, and `jwt.verify` not pinning an algorithm. It also listed which PATCH cases had no tests.
- **Verified independently:** re-read the four files against its trace, and ran a separate Node check of the schemas: `{"date": null}` and `{"date": 0}` were accepted as 1970-01-01, `{"amount": true}` became 1 and `[5]` became 5, and a `user` key was stripped.
- **Outcome:** a confirmed bug and a list of missing tests, which became activity 2. The remaining risks are recorded under *Known limitations*.

### 2. Fixing the coercion bug and adding PATCH tests (debugging / testing)
- **Task:** add the missing PATCH tests (ownership first) and tighten `amount`/`date` so JSON bodies can't sneak in junk, keeping the existing error messages and the query-string coercion.
- **How Code0 helped:** it rewrote the shared fields in `server/src/validators/expense.validators.js` (a number-or-numeric-string union for `amount`; ISO date strings from 2000 onwards for `date`) and had its *Test Writer* agent draft 14 PATCH tests, which it checked against the real `/api/auth/me` response shape before adding them. It then stashed only the validator change and re-ran the new tests against the old code: exactly the 5 coercion and pre-2000 cases failed, showing the tests catch the bug.
- **Verified independently:** reviewed both diffs before allowing them, ran the full server suite (39/39 at that point), and probed the new schema with extra cases (`"2026-02-30"`, `"1e3"`, an ISO time with `+05:30`, and the exact payload the React form sends).
- **Outcome:** commits `fix(server): stop coercing junk JSON values in expense bodies` and `test(server): cover PATCH ownership, validation and malformed ids`.

### 3. A free database for the live demo (deployment / database integration)
- **Task:** the Render API had no hosted database and exited at startup. Add an opt-in `IN_MEMORY_DB=true` mode that starts an embedded MongoDB, seeds the demo account and fits a 512 MB instance, while `MONGODB_URI` always wins and a missing configuration fails fast.
- **How Code0 helped:** it treated this as planned work and wrote a plan first (approach, risks such as the ~100 MB mongod download during the build and memory headroom, and the exact commands it would need), which was approved before any edit. It then added `startInMemory()` / `startFromEnv()` to `server.js` with a lazy import of `mongodb-memory-server` and the smallest WiredTiger cache, reused that path from `dev-memory.js`, moved the package to `dependencies` (Render installs with `--omit=dev`), documented the flag and added a fail-fast test. It booted the server with the flag and got `{"status":"ok","db":"connected"}`.
- **Verified independently:** reviewed the diff, ran the suite (40/40), booted the server on another port and logged in as the demo user, confirmed the server refuses to start with neither variable set, then set `IN_MEMORY_DB=true` on Render and checked `/api/health` and a demo login through the Vercel URL.
- **Outcome:** commit `feat(server): opt-in in-memory demo database for hosts without MongoDB`; the live demo ran on it until a MongoDB Atlas cluster was attached as `MONGODB_URI`, which now takes precedence automatically.

### 4. Cold-start errors in the browser (debugging the client)
- **Task:** first asked Code0 what a user sees today when the sleeping Render instance makes the Vercel proxy fail or return 502/503/504, then asked for a small fix: one clear message and a warm-up request on page load, with tests.
- **How Code0 helped:** it reported the exact messages users saw ("Cannot reach the server. Check that the API is running." and "Request failed (504)", because the HTML error page fails `res.json()`), added a shared "server is waking up" message, a fire-and-forget `wakeServer()` call, and tests. While reviewing, it found a second bug that wasn't part of the request: session restore logged the user out on *any* error, so a sleeping server silently signed people out. After approval it changed that to log out only on a 401 and added tests for both cases.
- **Verified independently:** read both diffs (a 401 still shows the server's own message), ran the client suite (37/37) and the production build.
- **Outcome:** commits `fix(client): explain cold starts instead of showing raw proxy errors` and `fix(client): keep the saved session unless the token is rejected`.

### Overall experience
- **What worked well:** Code0's code index made the "explain this request path" question fast and well referenced, and its habit of proving things (running a schema probe, running new tests against the old code) made its claims easy to check. Plan-first mode for the larger change and per-edit approval kept every change reviewable.
- **What needed care:** its tool connection timed out a few times on start-up and needed a retry; it sometimes proposed commands outside the approved plan, which still needed an explicit allow; and its suggestions occasionally went beyond the request (useful in activity 4, but each one was reviewed before accepting).
- **Rule followed throughout:** nothing Code0 produced was committed until the diff had been read and the test suites had been run locally.

---

## Author
**H M Akshay** – [github.com/akshay-hudev](https://github.com/akshay-hudev)
