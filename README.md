# Lawawa

Functional MVP of a bus transport planning system built with Nest.js, MongoDB/Mongoose with Typegoose, and Next.js.

The domain covers drivers, vehicles, routes and duties. A duty assigns a route, a vehicle and a driver to a time window. The API rejects a duty when the vehicle **or** the driver already has an overlapping active duty.

## Get started with Docker

Docker and Docker Compose are the only prerequisites. Compose starts MongoDB first, then the backend, then the frontend, waiting for each healthcheck.

```bash
# 1. Create your local environment file from the tracked template.
cp .env.example .env

# 2. Review .env and adjust ports, database name and public values.
#    Never commit .env.

# 3. Build and start the whole stack.
docker compose up -d --build
```

Open:

- Frontend: <http://localhost:3001> (or the value of `FRONTEND_PORT`)
- Backend API: <http://localhost:3000/api> (or the value of `BACKEND_PORT`)
- Swagger UI: <http://localhost:3000/api/docs>
- OpenAPI JSON: <http://localhost:3000/api/docs-json>

Useful commands:

```bash
docker compose ps                 # health of mongo, backend and frontend
docker compose logs -f backend    # follow backend logs
docker compose down              # stop containers; MongoDB data is kept in the named volume
```

All variables are read from the root `.env` and passed to the backend and frontend containers. The main ones are:

| Variable | Default | Purpose |
| --- | --- | --- |
| `BACKEND_PORT` | `3000` | host port for the Nest.js API |
| `FRONTEND_PORT` | `3001` | host port for the Next.js app |
| `MONGO_PORT` | `27017` | host port for MongoDB |
| `MONGO_DB` | `lawawa` | database name |
| `NEXT_PUBLIC_API_BASE_URL` | `/api` | frontend API base URL |
| `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` | empty | optional public token for route maps |

Inside the Compose network the backend reaches MongoDB at `mongodb://mongo:<MONGO_PORT>/<MONGO_DB>`; the `.env` host binding is for connections from your machine.

## API endpoints

All routes are prefixed with `/api`.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/drivers` | create a driver |
| `GET` | `/api/drivers` | list active drivers |
| `GET` | `/api/drivers/:id` | get one driver |
| `PATCH` | `/api/drivers/:id` | edit a driver |
| `DELETE` | `/api/drivers/:id` | soft-delete a driver |
| `POST` | `/api/vehicles` | create a vehicle |
| `GET` | `/api/vehicles` | list active vehicles |
| `GET` | `/api/vehicles/:id` | get one vehicle |
| `PATCH` | `/api/vehicles/:id` | edit a vehicle |
| `DELETE` | `/api/vehicles/:id` | soft-delete a vehicle |
| `POST` | `/api/routes` | create a route with ordered points |
| `GET` | `/api/routes` | list active routes |
| `GET` | `/api/routes/:id` | get one route |
| `PATCH` | `/api/routes/:id` | edit a route |
| `DELETE` | `/api/routes/:id` | soft-delete a route |
| `POST` | `/api/duties` | assign a duty (409 on vehicle or driver overlap) |
| `GET` | `/api/duties` | list active duties |
| `GET` | `/api/duties/:id` | get one duty |
| `PATCH` | `/api/duties/:id` | edit a duty (409 on overlap) |
| `DELETE` | `/api/duties/:id` | soft-delete a duty |

Ready-to-run Kulala/Nvim request files live in `backend/docs/http/`.

## Local development without Docker

Start MongoDB on `127.0.0.1:27017`, then:

```bash
cd backend && npm install && npm run start:dev
cd frontend && npm install && npm run dev
```

## Verification

```bash
cd backend && npm test && npm run test:e2e && npm run lint && npm run build
cd frontend && npm run typecheck && npm run lint && npm run build
```
