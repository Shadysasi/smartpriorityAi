# SmartPriority AI — MERN Stack

A responsive AI-assisted support ticket prioritization application built with React, Tailwind CSS, Node.js, Express, MongoDB and an optional OpenAI integration.

## Features

- Customer registration and login with JWT authentication
- Create, search and filter support tickets
- Rule-based ticket scoring with optional OpenAI contextual analysis
- Priority bands: Low (0–24), Medium (25–49), High (50–74), Critical (75–100)
- Sentiment detection, reasoning and recommended next action
- Admin/agent priority override and re-analysis
- Dashboard analytics and priority distribution chart
- Role-aware ticket access and responsive interface

## Requirements

- Node.js 18+
- MongoDB local instance or MongoDB Atlas
- Optional OpenAI API key

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

On Windows PowerShell use:

```powershell
Copy-Item .env.example .env
```

Edit `server/.env` and set `MONGODB_URI` and a long random `JWT_SECRET` (at least 32 characters). The backend validates this secret at startup so registration cannot create a database user and then fail while signing the JWT. Public registration always creates a `customer` account; promote a trusted test account to `agent` or `admin` manually in MongoDB for role testing.

The `.env.example` is preconfigured for this project's MongoDB Atlas cluster. Replace `YOUR_DB_PASSWORD` with the password for the Atlas database user `sasieng5851_db_user`. The configured database name is `smartpriority`.

If the password contains reserved URL characters (for example `@`, `:`, `/`, `?`, `#` or `%`), URL-encode the password before inserting it into the URI. Do not share your real password or commit the `.env` file. In MongoDB Atlas, also ensure your current IP is allowed under **Network Access** and that the database user has read/write access to the `smartpriority` database.

Start the API:

```bash
npm run dev
```

API runs at `http://localhost:5000`. Health check: `GET /api/health`.

### 2. Frontend

Open a second terminal:

```bash
cd client
npm install
```

Create `client/.env` (optional if using the default API URL):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

## First account and roles

Public registration creates a `customer` account. To promote a trusted account to admin or agent, update its `role` field in MongoDB using a secure administrative process. Do not expose role selection in public registration.

Example MongoDB shell command:

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

For local testing, create a second account and promote it to `agent` or `admin` in the database.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register customer |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/tickets/dashboard` | Authenticated | Dashboard metrics |
| GET | `/api/tickets` | Authenticated | List tickets |
| POST | `/api/tickets` | Authenticated | Create and analyze ticket |
| GET | `/api/tickets/:id` | Authorized | Ticket details |
| PATCH | `/api/tickets/:id` | Authorized | Update status/priority |
| POST | `/api/tickets/:id/reanalyze` | Agent/Admin | Re-run analysis |

Send the access token in `Authorization: Bearer <token>`.

## AI behavior

If `OPENAI_API_KEY` is absent or the model request fails, the backend uses its deterministic rule-based engine. The AI response is schema-constrained and the backend derives the final priority from the validated numeric score rather than trusting the model's priority label.

AI output is advisory, not a guarantee. Agents should review critical decisions. Do not submit sensitive personal, payment-card, authentication-secret or regulated data to an external AI provider.

## Current scope and production hardening

This is a complete runnable MVP focused on smart prioritization. Before production deployment, add refresh-token rotation, password reset/email verification, audit logging, automated tests, file storage scanning, SLA jobs, tenant isolation if serving multiple companies, and stronger operational monitoring. Use HTTPS, secure secret management, database backups, and a restrictive production CORS allowlist.

## Priority model

- Base score: 8
- Text signals: urgency, outages, failures and negative sentiment
- Business impact: Individual, Team, Department, Business-wide
- Affected-user count: additional score for multi-user impact
- Score is clamped to 0–100

Priority thresholds are configurable in `server/utils/priorityEngine.js`.
