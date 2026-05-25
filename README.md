# Function Todos

Monorepo with a Next.js frontend and an ASP.NET Core API backed by SQLite.

## Apps

- `apps/web`: Next.js todo UI
- `apps/api`: ASP.NET Core minimal API with EF Core and SQLite persistence

## Features

- Register and sign in with email/password
- User profile with name, username, and email
- Unique email and username checks on sign-up and profile updates
- Per-user private todo lists
- Folder system for grouping todos
- Create, view, update, complete, and delete todos
- Optional todo descriptions with expandable details
- Search todos by title or description
- Filter todos by `all`, `active`, or `completed`
- Server-side pagination with page sizes of 10, 20, or 30
- Inline title editing
- Basic server-side validation
- PBKDF2 password hashing and ASP.NET Core JWT bearer auth
- SQLite persistence with automatic local database creation
- CORS configured for the local Next.js dev server

## Run locally

Install frontend dependencies:

```bash
npm install
```

Restore backend dependencies and local .NET tools:

```bash
dotnet restore apps/api
dotnet tool restore
```

The API applies EF Core migrations on startup. If you previously ran a pre-migration
version of this app, delete the old local SQLite database once so migrations can create a
clean schema:

```bash
rm apps/api/todos.db apps/api/todos.db-shm apps/api/todos.db-wal
```

Run the API:

```bash
npm run dev:api
```

Run the web app in another terminal:

```bash
npm run dev:web
```

The web app expects the API at `http://localhost:5000` by default. Override it with:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000 npm run dev:web
```

Run backend tests:

```bash
npm run test:api
```

## Database Migrations

Migrations live in `apps/api/Migrations` and are applied automatically when the API starts.

Create a new migration after model changes:

```bash
dotnet tool run dotnet-ef migrations add MigrationName --project apps/api --startup-project apps/api --output-dir Migrations
```

Apply migrations manually if needed:

```bash
dotnet tool run dotnet-ef database update --project apps/api --startup-project apps/api
```

## API

Base URL: `http://localhost:5000`

- `GET /health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/me`
- `GET /api/folders`
- `POST /api/folders`
- `PUT /api/folders/{id}`
- `DELETE /api/folders/{id}`
- `GET /api/todos?status=active|completed&search=text&folderId=1&page=1&pageSize=10`
- `GET /api/todos/{id}`
- `POST /api/todos`
- `PUT /api/todos/{id}`
- `DELETE /api/todos/{id}`

All `/api/todos`, `/api/folders`, and profile routes require an
`Authorization: Bearer <jwt>` header. Register and login both return a JWT.

Todo list responses are paginated:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 10,
  "totalCount": 0,
  "totalPages": 1
}
```

Example auth request:

```json
{
  "name": "Person Example",
  "username": "person",
  "email": "person@example.com",
  "password": "password123"
}
```

Example folder request:

```json
{
  "name": "Work"
}
```

Example create request:

```json
{
  "title": "Ship the take-home",
  "description": "Polish the README, verify builds, and push to GitHub.",
  "folderId": 1
}
```

Example update request:

```json
{
  "title": "Ship the take-home",
  "description": "Final review before submission.",
  "folderId": 1,
  "isComplete": true
}
```

## Architecture Notes

The backend is intentionally small but split into clear areas:

- `Contracts`: API request/response records
- `Data`: EF Core `DbContext`
- `Models`: database entities
- `Endpoints`: todo route definitions and endpoint handlers
- `Services`: password hashing, JWT creation, and authenticated user helpers

Users own todos and folders through required `UserId` foreign keys. ASP.NET Core JWT bearer
middleware validates tokens before protected endpoint handlers run, then database access is
scoped to the authenticated user id from the token claims. Todos can optionally reference a
folder; deleting a folder keeps its todos and marks them as unfiled.

The frontend keeps API calls in `apps/web/lib/api.ts`, app state in `apps/web/hooks`, and UI
sections split across `apps/web/components`.

## Assumptions and Tradeoffs

- Authentication is implemented with local users and ASP.NET Core JWT bearer auth. A real
  production deployment should consider managed identity/OIDC or ASP.NET Core Identity with
  refresh tokens.
- Bearer tokens are stored in `localStorage` for simplicity. HttpOnly secure cookies would
  be preferred for browser production deployments.
- EF Core migrations are used for schema management and are applied on API startup for local
  development simplicity.
- The API uses minimal APIs to keep ceremony low while retaining clear endpoint structure.
- The UI uses browser state and direct fetch calls. A larger app could add React Query or SWR.
- Validation covers auth basics, profile uniqueness, folder uniqueness per user, and todo
  title/description length.

## Production Follow-Ups

- Add migration deployment checks to CI/CD instead of applying migrations at app startup.
- Provide `Auth:TokenSecret` from environment-backed secret storage in deployed environments.
- Add refresh tokens, token revocation, email verification, and password reset.
- Add rate limiting for auth endpoints.
- Add drag-and-drop folder assignment and folder ordering.
- Add frontend component tests for create/edit/delete/filter flows.
- Add structured logging, request tracing, and centralized error responses.
- Add Docker Compose for one-command local startup.
