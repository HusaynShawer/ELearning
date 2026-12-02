# Elevate — ELearning frontend

A React + TypeScript frontend for the ELearning .NET API in the repository
root. It covers authentication, the student catalog and lesson player, the
instructor workspace, and the admin area using only endpoints that exist in the
backend.

## Stack

- React 19, Vite 8, TypeScript 7
- Tailwind CSS 4 with a token-based design system
- TanStack Query 5 for server state
- React Router 7
- React Hook Form + Zod
- Phosphor Icons
- Oxlint

## Design system

The UI follows a **modern professional education** direction:

- Teal primary (`#0f766e`) with an amber accent (`#d97706`)
- Plus Jakarta Sans for display and body text
- Soft 16px cards, restrained shadows, and a subtle grid texture
- 44px minimum interactive targets, visible focus rings, reduced-motion support
- Teal was darkened from the brighter reference swatch to keep button and text
  contrast accessible; the brighter tone is used for focus rings

Tokens live in [`src/index.css`](src/index.css). Shared primitives live in
`src/components/ui` and layout components in `src/components/layout`.

## Run everything with Docker

Requirements: Docker with Compose v2.

```bash
# From the repository root
docker compose up --build
```

That single command starts the whole stack:

| Service | URL / purpose |
| --- | --- |
| `postgres` | PostgreSQL 16 on `localhost:5432` |
| `migrator` | One-shot container that applies the Identity, Catalog, and Enrollment migrations, then exits |
| `backend` | .NET API on `http://localhost:5269` (Swagger at `/swagger`) |
| `frontend` | Nginx-served production build on `http://localhost:5173` |

The frontend container proxies `/api` and `/Confirm` to the backend, so no CORS
configuration is needed. Uploaded videos are kept in the `video_storage`
volume, database data in `pgdata`. Roles are seeded by the API on startup.

To stop the stack run `docker compose down`; add `-v` to also delete the
database and video volumes.

## Run the frontend outside Docker

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` and `/Confirm`
to `VITE_API_PROXY_TARGET` (default `http://localhost:5269`), so start the
backend either with Docker (`docker compose up postgres migrator backend`) or
directly:

```bash
# From the repository root, with PostgreSQL running
dotnet ef database update --context AppIdentityDbContext
dotnet ef database update --context CatalogDbContext
dotnet ef database update --context EnrollmentDbContext
dotnet run
```

The API listens on `http://localhost:5269` and Swagger is available at
`http://localhost:5269/swagger` in Development.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Browser-facing API base. Keep `/api` in development so requests use the Vite proxy. |
| `VITE_API_PROXY_TARGET` | `http://localhost:5269` | Backend origin used by the Vite proxy for `/api` and `/Confirm`. |

The backend has no CORS configuration, so requests must be proxied. The Vite
dev server proxies `/api` and `/Confirm`, and the Docker frontend uses Nginx to
do the same, so the browser always talks to a single origin. If you host the
static build elsewhere, add CORS to the API or put it behind a reverse proxy.

### Scripts

```bash
npm run dev      # Vite dev server
npm run build    # TypeScript build + production bundle
npm run lint     # Oxlint
npm run preview  # Preview the production build
```

## Roles

Registration always creates a **Student**. An Admin can promote an existing
account to **Instructor** from `/admin/users` (the endpoint replaces all of the
account's roles with Instructor). To create the first Admin, or to assign Admin
to another account, update the Identity database directly after the first
backend run has seeded roles:

```bash
docker compose exec postgres psql -U admin -d ELearningDb -c \
  "INSERT INTO identity.\"UserRoles\" (\"UserId\", \"RoleId\")
   SELECT u.\"Id\", r.\"Id\"
   FROM identity.\"Users\" u CROSS JOIN identity.\"Roles\" r
   WHERE u.\"Email\" = 'you@example.com' AND r.\"Name\" = 'Instructor'
   ON CONFLICT DO NOTHING;"
```

Sign out and back in so the new role claim is issued. Use `'Admin'` for the
admin role. An account can hold multiple roles; navigation prioritizes
Admin > Instructor > Student.

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login`, `/register` | Guests | Authentication |
| `/dashboard` | Authenticated | Redirects by primary role |
| `/catalog` | Authenticated | Course list with local search, filters, and sorting |
| `/catalog/:courseId` | Authenticated | Course detail, curriculum, enrollment |
| `/my-learning` | Authenticated | Locally tracked enrollments |
| `/learn/:courseId` | Authenticated | Lesson player with local progress |
| `/quizzes` | Authenticated | Unavailable-state page |
| `/certificates` | Authenticated | Unavailable-state page |
| `/profile` | Authenticated | Session and profile summary |
| `/instructor` | Instructor, Admin | Teaching overview |
| `/instructor/courses` | Instructor, Admin | Owned courses |
| `/instructor/courses/new` | Instructor, Admin | Create course |
| `/instructor/courses/:courseId` | Instructor, Admin | Course workspace with edit and delete |
| `/instructor/students` | Instructor, Admin | Enrollment list and status updates |
| `/instructor/analytics` | Instructor, Admin | Enrollment and curriculum metrics |
| `/admin` | Admin | Platform overview |
| `/admin/users` | Admin | User names, count, and instructor role assignment |
| `/admin/courses` | Admin | All courses with workspace access |
| `/admin/courses/new` | Admin | Create course |
| `/admin/categories` | Admin | Create, edit, and delete categories |

## API coverage

### Authentication

- `POST /api/AuthEndPoint/register`
- `POST /api/RefreshTokenEndpoint/login`
- `POST /api/RefreshTokenEndpoint/refresh` (automatic, one retry on 401)
- `POST /api/RefreshTokenEndpoint/revoke`

The API client stores the session in `localStorage`, refreshes expired access
tokens, and clears the session if refresh fails.

### Catalog

- `GET /api/Course` and `GET /api/Course/{courseId}`
- `POST /api/Course` (Instructor/Admin, owner assigned from the JWT)
- `PUT /api/Course/{courseId}` and `DELETE /api/Course/{courseId}`
  (owner or Admin)
- `GET /api/Learning/{courseId}` (only when the enrollment is `Completed`)
- `GET /api/Section?courseId=`, `POST /api/Section`,
  `PUT /api/Section/{id}`, and `DELETE /api/Section/{id}` (owner or Admin;
  creation is owner-only)
- `GET /api/Lesson?sectionId=`, `POST /api/Lesson`,
  `PUT /api/Lesson/{id}`, and `DELETE /api/Lesson/{id}` (owner or Admin;
  creation is owner-only)
- `POST /api/Lesson/{id}/video` (multipart field `video`)
- `GET /api/CategoryEndpoint`, `POST /api/CategoryEndpoint`,
  `PUT /api/CategoryEndpoint/{id}`, and `DELETE /api/CategoryEndpoint/{id}`
  (Admin only)

### Enrollment

- `POST /api/Enrollment` with `{ courseId }`
- `GET /api/Instructor` (Instructor/Admin)
- `GET /Confirm/{id}?id={id}&status={status}` (course-owner check)

The unusual `/Confirm/{id}` route is exposed through `apiRootRequest` and a
dedicated Vite proxy entry.

### Admin

- `GET /api/UserEndpoint/users`
- `GET /api/UserEndpoint/users/count`
- `PATCH /api/Admin?email={email}` (removes all current roles and assigns Instructor)

## Backend gaps reflected in the UI

These are limitations of the current API, not missing frontend work:

- No payments, checkout, orders, or invoices.
- No quiz, question, attempt, answer, or result endpoints.
- No certificate endpoints.
- No lesson progress read/write endpoints; progress is stored in
  `localStorage` per browser and user.
- No “my enrollments” endpoint. Enrollment is sent to the API, but the
  frontend keeps a local copy so the student area remains usable.
- No student identity in instructor enrollment responses (no names or emails).
- No reorder endpoint for courses, sections, or lessons; edit the `order`
  field on each record instead.
- No category detail endpoint.
- No user creation, profile update, password reset, deactivation, or deletion
  endpoints. Role assignment is limited to one endpoint that replaces the
  account's roles with Instructor; there is no way to assign Admin.
- Course responses now include `slug` and `status`, but not `currency`; prices
  are formatted as EGP.
- Categories are admin-only, so instructors must paste a category UUID when
  creating or editing a course.
- `GET /api/Enrollment` is broken (swapped arguments and always returns 200), so
  it is intentionally not used.
- `GET /api/Instructor` returns 404 for the entire list if any one of the
  instructor’s courses has no enrollments.
- `POST /api/Enrollment` does not check for an existing enrollment, so duplicate
  enrollments are possible if the same student enrolls from another browser.
- Section and lesson list endpoints hide content URLs from students; owners and
  administrators receive them. Only the Learning endpoint returns them for
  enrolled students.

## Project structure

```text
src/
  api/            typed client, endpoint wrappers, query keys
  components/     UI primitives, layout, feedback, learning widgets
  contexts/       auth and toast providers
  features/       auth, catalog, dashboard, learning, instructor, admin, profile
  hooks/          document title, debounce
  lib/            errors, formatting, JWT, local learning, session
  routes/         guards and route table
  types/          API and auth types
```

## Verification

```bash
cd frontend
npm run build
npm run lint
```

`npm run build` performs a TypeScript project build and a production Vite
bundle. There is no automated test suite configured yet.

## Security notes

- JWTs and refresh tokens are stored in `localStorage` for demo convenience.
  Prefer httpOnly, secure cookies for production.
- The JWT signing secret in `appsettings.json` is a development secret. Rotate
  it before any shared deployment.
- No payment data is collected or processed.
