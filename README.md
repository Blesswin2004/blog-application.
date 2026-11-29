# Blog Application

A full-stack blog application built with Next.js, TypeScript,
Django REST Framework, and SQLite.

## Features

- User registration, login, and logout.
- Public blog listing with pagination and individual blog pages.
- Authenticated users can create blogs.
- Authors can edit and delete only their own blogs.
- Server-side ownership checks.
- Client-side and server-side input validation.
- Responsive interfaces and error messages.

## Requirements

- Python compatible with the Django version in requirements.txt.
- Node.js compatible with the Next.js version in package.json.
- npm.

## Backend Setup

Open a terminal in the project root:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Generate a secret key:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Put the generated value in backend/.env:

```env
DJANGO_SECRET_KEY='your-generated-key'
```

Create the database and start Django:

```powershell
python manage.py migrate
python manage.py runserver
```

Backend URL: http://localhost:8000

## Frontend Setup

Open a separate terminal in the project root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npx next dev --webpack
```

Frontend environment variable:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Open http://localhost:3000.

Use localhost consistently for both applications.

## Database and Test Accounts

SQLite is used for local development. Running migrations creates
the database.

No seed data or shared test credentials are provided. Register
accounts through the application and create sample blogs.

Register two users to test ownership permissions.

## Authentication

The application uses Django session authentication.

After login, Django manages the session using an HTTP-only cookie.
Frontend requests include credentials. Requests that change data
include an X-CSRFToken header.

Session authentication was chosen because Django provides session
management and the browser does not need to store an authentication
token in localStorage.

## API Overview

All paths below are relative to http://localhost:8000.

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | /api/auth/csrf/ | Public | Obtain CSRF token |
| POST | /api/auth/register/ | Public; CSRF required | Register |
| POST | /api/auth/login/ | Public; CSRF required | Login |
| POST | /api/auth/logout/ | Required; CSRF required | Logout |
| GET | /api/auth/me/ | Required | Current user |
| GET | /api/blogs/ | Public | Paginated blogs |
| POST | /api/blogs/ | Required; CSRF required | Create blog |
| GET | /api/blogs/{id}/ | Public | Blog details |
| PUT | /api/blogs/{id}/ | Author; CSRF required | Update blog |
| DELETE | /api/blogs/{id}/ | Author; CSRF required | Delete blog |

Detailed request and response examples are documented in docs/api.md.

## Blog Data

- Title: required, maximum 200 characters.
- Content: required.
- Author: assigned from the authenticated user.
- Created date: assigned by the server.
- Updated date: updated by the server on edits.

## Design Decisions

- Next.js App Router and TypeScript organize frontend routes and types.
- Django REST Framework provides serialization and API permissions.
- SQLite simplifies local setup; PostgreSQL would suit a larger deployment.
- Blogs are displayed as plain text.
- Pagination limits the number of blogs returned per request.
- Author permissions are enforced by the backend, in addition to UI checks.

## Verification

Backend checks:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py check
```

Frontend production build:

```powershell
cd frontend
npm run build
```

Manual checks:

- Register, log in, refresh, and log out.
- Create, view, edit, and delete a blog.
- Read blogs while logged out.
- Verify another user cannot edit or delete the author's blog.
- Verify unauthorized PUT and DELETE requests are rejected by the API.
- Check empty inputs, invalid credentials, and missing blog IDs.
- Check the layout on a mobile-sized screen.

## Future Improvements

- Automated API and browser tests.
- Search and filtering.
- Reusable frontend API helpers and form components.
- Production deployment and monitoring.

## Local Development

The supplied setup is intended for local development.
Production requires deployment-specific settings, including
DEBUG=False, HTTPS, secure cookies, and configured hosts and origins.

Private environment files, dependencies, generated files, and the
local database are excluded from Git.