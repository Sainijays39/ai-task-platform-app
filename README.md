# AI Task Processing Platform — Application Repository

A MERN application where authenticated users submit text-processing tasks
(uppercase, lowercase, reverse, word count) that run asynchronously on a
Python worker via a Redis queue.

Related repo: **Infrastructure Repository** (Kubernetes manifests + Argo CD) — see `ai-task-platform-infra`.

## Architecture

```
client (React/Vite) --> server (Express API) --> Redis queue --> worker (Python)
                              |                                      |
                              +-------------> MongoDB <--------------+
```

See [`docs/architecture.md`](../docs/architecture.md) for the full architecture document.

## Repo layout

```
client/   React frontend (Vite)
server/   Node.js + Express API
worker/   Python background worker
```

## Local development (Docker Compose)

Requirements: Docker + Docker Compose.

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- MongoDB: localhost:27017
- Redis: localhost:6379

## Local development (without Docker)

### Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### Worker
```bash
cd worker
cp .env.example .env
python -m venv .venv && .venv\Scripts\activate   # Windows
pip install -r requirements.txt
python worker.py
```

### Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Prerequisites for non-Docker setup: local MongoDB on `27017` and Redis on `6379`.

## Running worker tests

```bash
cd worker
python -m unittest discover
```

## API overview

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Register a new user |
| POST | /api/auth/login | No | Log in, returns JWT |
| POST | /api/tasks | Yes | Create + enqueue a task |
| GET | /api/tasks | Yes | List current user's tasks |
| GET | /api/tasks/:id | Yes | Get a single task (status/result/logs) |
| GET | /healthz | No | Liveness check |
| GET | /readyz | No | Readiness check |

## Environment variables

See `.env.example` in `server/`, `worker/`, and `client/`.

## CI/CD

`.github/workflows/ci-cd.yml` runs on every push to `main`:
1. Lint backend, frontend; run worker unit tests.
2. Build and push Docker images for backend, frontend, worker to Docker Hub.
3. Update image tags in the Infrastructure Repository, which Argo CD then
   auto-syncs to the cluster.

Required GitHub secrets: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `INFRA_REPO_TOKEN`.

## Security notes

- Passwords hashed with bcrypt, never stored in plaintext.
- JWT-based auth on all `/api/tasks` routes.
- Helmet sets standard security headers; `express-rate-limit` throttles requests.
- No secrets are committed to this repo — `.env` files are gitignored, and
  Kubernetes deployments read secrets from `Secret`/`ConfigMap` objects.
