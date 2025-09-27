# Sprint Board (React + Express + MongoDB)

A simple, full‑stack sprint/task board with authentication, user management, and task workflows. The frontend is built with React 18 and Tailwind CSS. The backend is an Express API using MongoDB via Mongoose.

## Features

- Authentication with JWT (login/register)
- Role-based navigation and access (admin/user)
- Sprint board and list views for tasks
- Tasks CRUD with pagination, search, assignment, priority, and status updates
- Users management (admin only)
- Clean UI built with Tailwind CSS

## Tech Stack

- Frontend: React 18, React Router, Tailwind CSS, Create React App tooling
- Backend: Node.js, Express, Mongoose, JSON Web Tokens, express-validator, bcryptjs
- Database: MongoDB

## Monorepo Structure

```
./
├─ src/                     # React app source
│  ├─ components/           # Reusable UI components
│  ├─ context/              # Auth context provider
│  ├─ pages/                # Route pages (Board, Tasks, Users, Auth, etc.)
│  ├─ services/             # API clients (e.g., tasks service)
│  ├─ App.jsx               # App routes and layout
│  └─ index.js              # App entry
├─ public/                  # CRA public assets
├─ server/                  # Express API
│  ├─ src/                  # Server source
│  ├─ .env.example          # Backend env template
│  └─ README.md             # Backend API details
├─ tailwind.config.js       # Tailwind config
├─ postcss.config.js        # PostCSS config
├─ package.json             # Frontend package/scripts
└─ server/package.json      # Backend package/scripts
```

## Prerequisites

- Node.js 18+
- A running MongoDB instance (local or Atlas)

## Quick Start (Local Development)

1) Install dependencies

```bash
# frontend (root)
npm install

# backend (server)
cd server && npm install
```

2) Configure environment variables

- Backend: copy and edit `server/.env.example` to `server/.env`

  Required variables (see `server/README.md` for descriptions):
  - `PORT` (default 4000)
  - `CORS_ORIGIN` (default http://localhost:3000)
  - `MONGO_URI`
  - `JWT_SECRET`
  - `ADMIN_PASSWORD` (used to seed `admin` user)

- Frontend: optionally create `.env` in the project root to point to your API

```
REACT_APP_API_URL=http://localhost:4000/api
```

3) Run the servers

```bash
# terminal 1 – backend
cd server
npm run dev     # starts at http://localhost:4000

# terminal 2 – frontend (root)
npm start       # opens http://localhost:3000
```

4) Sign in

- Either register a new user via the UI (`/register`), or
- Use the seeded `admin` user: username `admin` and password from `ADMIN_PASSWORD` you set in `server/.env`.

## Frontend Scripts

From the project root (`package.json`):

- `npm start` – Start the React dev server
- `npm run build` – Build the app for production
- `npm test` – Run tests (Create React App defaults)
- `npm run eject` – Eject CRA (irreversible)

## Backend Scripts

From `server/` (`server/package.json`):

- `npm run dev` – Start API with nodemon
- `npm start` – Start API with node

See `server/README.md` for complete backend instructions and API docs.

## UI Routes

Defined in `src/App.jsx`:

- `/` – Board (protected)
- `/tasks` – Tasks list (protected)
- `/tasks/:id` – Task details (protected)
- `/users` – Users management (admin only)
- `/login` – Login
- `/register` – Register

A `ProtectedRoute` component guards protected routes using the `AuthProvider` from `src/context/AuthContext`.

## Client–Server Integration

- Base API URL is read from `REACT_APP_API_URL` (defaults to `http://localhost:4000/api`). See `src/services/tasks.js`.
- Auth token is stored in `localStorage` under `sb_token` and sent as `Authorization: Bearer <token>`.

## Tailwind CSS

Tailwind is already configured:

- `tailwind.config.js` consumes files in `./src/**/*.{js,jsx}`
- `postcss.config.js` includes `tailwindcss` and `autoprefixer`
- Ensure `index.css` imports Tailwind directives if not already present:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Minimal API Examples

Refer to `server/README.md` for full details. Example login and tasks fetch:

```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"<ADMIN_PASSWORD>"}'

# List tasks (replace <TOKEN>)
curl "http://localhost:4000/api/tasks?page=1&pageSize=10" \
  -H "Authorization: Bearer <TOKEN>"
```

## Deployment Notes

- Host the frontend (CRA build) with any static host (Netlify, Vercel, S3, etc.). Set `REACT_APP_API_URL` at build time.
- Host the backend on a Node.js environment (Render, Railway, Fly.io, VPS). Set environment variables accordingly and allow the frontend origin via `CORS_ORIGIN`.

## Troubleshooting

- Ensure the backend is running and the frontend `REACT_APP_API_URL` matches it.
- Confirm `MONGO_URI` is correct and reachable from the server process.
- If you get 401 responses, your token may be missing/expired. Log in again.
- For CORS errors, set `CORS_ORIGIN` in `server/.env` to your frontend URL.

---

Maintained as a small demo/learning project. Contributions and suggestions are welcome!
