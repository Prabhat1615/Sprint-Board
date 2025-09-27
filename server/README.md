# Sprint Board Server (Express + MongoDB)

This is the backend API for the Sprint Board task management system.

## Features

- JWT authentication (`/api/auth/login`, `/api/auth/register`)
- Users management (admin only): list, create, delete
- Tasks CRUD with pagination, search, filter by assignee
- Task status update, priority move, assignment endpoints
- CORS enabled (configurable)
- MongoDB via Mongoose
- Seed default admin user (username: `admin`, password from `ADMIN_PASSWORD`)

## Requirements

- Node.js 18+
- A running MongoDB instance (local or cloud)

## Setup

1. Copy environment example and update values as needed:

```bash
cp .env.example .env
```

2. Install dependencies:

```bash
npm install
```

3. Run in development mode (with nodemon):

```bash
npm run dev
```

Server starts at `http://localhost:4000` by default.

## Environment Variables

- `PORT`: API port (default `4000`)
- `CORS_ORIGIN`: Allowed origin for CORS (default `http://localhost:3000`)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for signing JWT tokens
- `ADMIN_PASSWORD`: Initial password for seeded admin user

## API Overview

- `GET /api/health` — Health check

Auth
- `POST /api/auth/register` — { username, password }
- `POST /api/auth/login` — { username, password } -> { token, user }

Users (admin)
- `GET /api/users` — list users
- `POST /api/users` — create user { username, password, role }
- `DELETE /api/users/:id` — delete user

Tasks (auth)
- `GET /api/tasks?page=1&pageSize=10&assignedTo=&search=`
- `GET /api/tasks/:id`
- `POST /api/tasks` — { title, description?, dueDate, priority?, status?, assignedTo? }
- `PUT /api/tasks/:id` — update any fields
- `DELETE /api/tasks/:id`
- `PATCH /api/tasks/:id/status` — { status }
- `PATCH /api/tasks/:id/priority` — { priority }
- `PATCH /api/tasks/:id/assign` — { assignedTo|null }

Auth header format: `Authorization: Bearer <token>`
