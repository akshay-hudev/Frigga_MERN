# SpendWise – MERN Expense Tracker

SpendWise helps people see where their money goes each month. You log expenses, set a monthly budget, and the dashboard shows how much you've spent, what's left, and which categories take the most.

**The problem it solves:** many people track spending in notes apps or spreadsheets. Those can't easily answer "how much have I spent on food this month?" or "am I over budget?". SpendWise answers both at a glance, and every user's data stays private to their own account.

**Live demo:** https://frigga-mern.vercel.app  ·  **API:** https://spendwise-api-bzoq.onrender.com/api/health

> The API runs on Render's free plan, which sleeps when idle, so the first request after a while can take up to ~50 seconds.

![Dashboard](docs/screenshots/dashboard.png)

---

## Features

| Area | What you can do |
| --- | --- |
| **Accounts** | Sign up and log in (JWT). Passwords are hashed with bcrypt, and you stay logged in after a page refresh. |
| **Expenses** | Add, edit and delete expenses: title, amount, category, date and an optional note. |
| **Find** | Search by title, filter by category and date range. Results come 10 per page, newest first. |
| **Monthly summary** | Total spent, number of expenses, and a breakdown by category for any month. |
| **Budget** | Set a monthly budget, see how much is left, and get a progress bar that turns amber at 80% and red when you go over. |
| **Validation** | Forms are checked in the browser for instant feedback and checked again on the server. Server errors show next to the field they belong to. |
| **Error handling** | Every API error comes back as JSON in the same shape, with the right HTTP status (400, 401, 404, 409, 500). |

### Main user workflows
1. **Register → land on the dashboard.** Invalid input is rejected with a message under each field.
2. **Add an expense.** The list and the monthly summary update straight away.
3. **Edit or delete an expense.** Deleting asks for confirmation first.
4. **Filter the list** by text, category and dates, and page through the results.
5. **Set a budget** and watch the remaining amount and progress bar.
6. **Session expiry.** When the token is invalid or expired, you're logged out and sent back to the login page.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, plain CSS |
| Backend | Node.js (≥ 20), Express 5 |
| Database | MongoDB with Mongoose 9 |
| Validation | Zod 4 (server); mirrored rules on the client |
| Auth & security | JSON Web Tokens, bcryptjs, Helmet, CORS, express-rate-limit on auth routes |
| Testing | Jest + Supertest + mongodb-memory-server (API); Vitest + React Testing Library (UI) |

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
│   │   ├── server.js           connects to DB and starts listening
│   │   └── dev-memory.js       zero-setup mode with an in-memory MongoDB
│   └── tests/                  Jest + Supertest API tests
├── client/                     React + Vite frontend
│   └── src/
│       ├── api/client.js       fetch wrapper, token storage, ApiError
│       ├── context/            AuthContext (login, register, logout, session restore)
│       ├── pages/              Login, Register, Dashboard, NotFound
│       ├── components/         ExpenseForm, ExpenseList, Filters, SummaryPanel, …
│       └── utils/              formatting, validation, useDebounce
└── docs/screenshots/
```

### Design decisions
- **Every query is scoped to the logged-in user.** Expense lookups always filter by both `_id` and `user`. Another user's expense returns 404, not 403, so the API doesn't reveal that the expense exists.
- **The same login error for a wrong password and an unknown email.** This stops anyone checking which emails are registered.
- **The search text is regex-escaped**, so input like `(out)` matches literally and can't be used to inject a pattern.
- **Compound index `{ user: 1, date: -1 }`** to match the most common query: "my expenses, newest first".
- **Monthly totals are calculated in MongoDB** with an aggregation pipeline, not by loading every expense into Node.
- **`app.js` is separate from `server.js`**, so tests can import the app without opening a port or connecting to a real database.
- **Express 5** passes errors from async handlers to the error handler automatically, so no `try/catch` wrappers are needed. `req.query` is read-only in Express 5, so validated input is stored on `req.validated`.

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
| GET 🔒 | `/expenses` | Query: `search, category, from, to, page, limit` → `{ items, total, page, totalPages }` |
| POST 🔒 | `/expenses` | `{ title, amount, category, date, note? }` |
| GET 🔒 | `/expenses/:id` | One expense |
| PATCH 🔒 | `/expenses/:id` | Any subset of the fields |
| DELETE 🔒 | `/expenses/:id` | 204 No Content |
| GET 🔒 | `/expenses/summary?month=YYYY-MM` | Total, count, budget, remaining, breakdown by category |

---

## Setup and installation

**Prerequisites:** Node.js 20 or newer, npm, and *either* a MongoDB instance (local or [Atlas](https://www.mongodb.com/atlas)) *or* nothing at all (see option B).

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
```

### Option B – zero setup (in-memory MongoDB)
```bash
npm run dev:server:memory            # starts a temporary MongoDB + the API
npm run dev:client                   # in a second terminal
```
Data is lost when the server stops. Use this mode for quick demos and reviews.

Open **http://localhost:5173**, create an account, and start adding expenses. In development, Vite forwards `/api` requests to the API, so no CORS setup is needed.

### Environment variables (`server/.env`)
| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | – | MongoDB connection string |
| `JWT_SECRET` | dev-only fallback | **Required in production.** Secret used to sign tokens |
| `JWT_EXPIRES_IN` | `1d` | How long a token stays valid |
| `PORT` | `5000` | API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

---

## Deployment

| Part | Host | Notes |
| --- | --- | --- |
| Frontend | **Vercel** (`client/`) | Vite build. `client/vercel.json` forwards `/api/*` to the Render API, so the browser only ever talks to one origin, and sends every other path to `index.html` for client-side routing. |
| API | **Render** web service (`server/`) | Build `npm ci --omit=dev`, start `npm start`, health check `/api/health`. Env: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`. |
| Database | **MongoDB Atlas** (free M0 cluster) | Connection string goes in Render's `MONGODB_URI`. |

Both hosts redeploy automatically on every push to `main`.

---

## Screenshots

| Login | Register validation |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Register validation](docs/screenshots/register-validation.png) |

| Filtering by category | Edit with validation error |
| --- | --- |
| ![Filter](docs/screenshots/filter.png) | ![Edit validation](docs/screenshots/edit-validation.png) |

---

## Testing

```bash
npm test                 # runs both suites
npm --prefix server test # 21 API tests
npm --prefix client test # 9 UI tests
```

**API tests (Jest + Supertest, real in-memory MongoDB). These check the HTTP responses and what was actually written to the database:**
- Register, login and `/me`: passwords are hashed and never returned, duplicate emails are rejected (case-insensitive), and each field gets its own validation error.
- Malformed JSON → 400; unknown route → 404; missing or invalid token → 401.
- Full create → read → update → delete cycle, checked against the database after each step.
- A partial update leaves other fields alone (for example, the note isn't wiped).
- **User isolation:** user B can't read, edit, delete or list user A's expense.
- Filtering by category, date range and search text (including regex characters), plus pagination and sort order.
- Monthly summary totals, the breakdown by category, and the over-budget calculation.

**UI tests (Vitest + React Testing Library):**
- The validation rules for login, register and expenses.
- `ExpenseForm`: blocks an empty submit, trims and converts values before sending, clears after a successful create, shows server field errors next to the right input, and pre-fills in edit mode.

**Bugs found and fixed while testing:**
- An update request without a `note` was overwriting the note with an empty string, because the create schema's default was reused for updates. The update schema now has no defaults, and a test covers this.
- Setting `NODE_ENV=test` inside the test files had no effect, because ES module imports run before the rest of the file. It moved to a Jest `setupFiles` script.
- In the summary card, the budget "Change" button picked up the large heading font and wrapped onto its own line. The category bars were also too faint. Both were fixed after reviewing screenshots.

---

## Known limitations
- **Single currency (₹ INR)** with no conversion.
- **Dates are stored as UTC calendar days.** The "no future dates" check allows one day of slack for timezones ahead of the server.
- **The JWT is stored in `localStorage`.** That's simple, but an XSS bug could expose it. A production version should use httpOnly cookies with refresh tokens.
- **No password reset or email verification.**
- **The rate limiter keeps its counts in memory**, so they aren't shared across several server instances. Multiple instances would need a Redis store.
- **No CSV import or export, no recurring expenses, and no charts beyond the category bars.**
- On Render's free plan the API goes to sleep when idle, so the first request after a while is slow.

---

## AI development experience – Code0

> ✍️ **To be completed by the author.** Describe 3–5 real tasks you did with the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) in this repository. For each one, say what you asked Code0, how it helped, what you checked yourself, and the result.

### Activity 1 – _title_
- **Task:**
- **How Code0 helped:**
- **What I verified independently:**
- **Outcome:**

### Activity 2 – _title_
- **Task:**
- **How Code0 helped:**
- **What I verified independently:**
- **Outcome:**

### Activity 3 – _title_
- **Task:**
- **How Code0 helped:**
- **What I verified independently:**
- **Outcome:**

### Overall experience
_What worked well, where Code0's suggestions needed correcting, and how it fit into your workflow._

---

## Author
**H M Akshay** – [github.com/akshay-hudev](https://github.com/akshay-hudev)
