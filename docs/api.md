# API Documentation

Base URL: http://localhost:8000

## Authentication and CSRF

The API uses Django session authentication.

For requests that change data:
1. Get a CSRF token.
2. Keep the cookies received from Django.
3. Send the token in the X-CSRFToken header.

For JSON request bodies, include:

Content-Type: application/json

Frontend fetch requests use credentials: "include".

Login rotates the CSRF token. Use the token returned by login,
or get a fresh token before the next write request.

## 1. Get CSRF Token

GET /api/auth/csrf/

Authentication: Not required.

Response: 200 OK

```json
{
  "csrfToken": "<generated-token>"
}
```

## 2. Register

POST /api/auth/register/

Authentication: Not required.
CSRF: Required.

Request:

```json
{
  "username": "demo_author",
  "email": "author@example.com",
  "password": "<strong-password>",
  "confirm_password": "<same-strong-password>"
}
```

Response: 201 Created

```json
{
  "message": "Registration successful. Please log in.",
  "user": {
    "id": 1,
    "username": "demo_author",
    "email": "author@example.com"
  }
}
```

Registration does not automatically log the user in.

Example validation error: 400 Bad Request

```json
{
  "username": [
    "A user with that username already exists."
  ]
}
```

## 3. Login

POST /api/auth/login/

Authentication: Not required.
CSRF: Required.

Request:

```json
{
  "username": "demo_author",
  "password": "<strong-password>"
}
```

Response: 200 OK

Returns a message, the authenticated user, and a new csrfToken.
Django also sets the session cookie.

Invalid credentials: 401 Unauthorized.

## 4. Current User

GET /api/auth/me/

Authentication: Required.

Response: 200 OK

```json
{
  "id": 1,
  "username": "demo_author",
  "email": "author@example.com"
}
```

No authenticated session: 401 Unauthorized.

## 5. Logout

POST /api/auth/logout/

Authentication: Required.
CSRF: Required.
Request body: None.

Response: 200 OK

Returns a logout confirmation message and ends the session.

## 6. List Blogs

GET /api/blogs/

Authentication: Not required.

Optional query parameter:

GET /api/blogs/?page=2

Response: 200 OK

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "title": "My first blog",
      "content": "Welcome to my blog.",
      "author": 1,
      "author_name": "demo_author",
      "created_at": "2026-11-29T10:00:00Z",
      "updated_at": "2026-11-29T10:00:00Z"
    }
  ]
}
```

The page size is 10 blogs.

## 7. Create Blog

POST /api/blogs/

Authentication: Required.
CSRF: Required.

Request:

```json
{
  "title": "My first blog",
  "content": "Welcome to my blog."
}
```

Response: 201 Created

Returns the created blog in the format shown in the list response.

Author and timestamps are assigned by the server.
Do not send them as editable fields.

## 8. Blog Details

GET /api/blogs/1/

Authentication: Not required.

Response: 200 OK

```json
{
  "id": 1,
  "title": "My first blog",
  "content": "Welcome to my blog.",
  "author": 1,
  "author_name": "demo_author",
  "created_at": "2026-11-29T10:00:00Z",
  "updated_at": "2026-11-29T10:00:00Z"
}
```

Unknown blog: 404 Not Found.

## 9. Update Blog

PUT /api/blogs/1/

Authentication: Required; must be the author.
CSRF: Required.

Request:

```json
{
  "title": "Updated title",
  "content": "Updated blog content."
}
```

Response: 200 OK

Returns the updated blog. The server updates updated_at.

A different authenticated user receives 403 Forbidden.
An unknown blog returns 404 Not Found.

## 10. Delete Blog

DELETE /api/blogs/1/

Authentication: Required; must be the author.
CSRF: Required.
Request body: None.

Response: 204 No Content

The response body is empty.

A different authenticated user receives 403 Forbidden.

## Validation

- Title and content are required.
- Whitespace-only titles and content are rejected.
- Title length must not exceed 200 characters.
- Registration validates email, username, and password.
- Registration passwords must match.
- Ownership is checked on the server.

Example blog validation response: 400 Bad Request

```json
{
  "title": [
    "This field may not be blank."
  ]
}
```

## Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful read, login, logout, or update |
| 201 | User or blog created |
| 204 | Blog deleted; empty response |
| 400 | Invalid request data |
| 401 | Authentication missing or invalid credentials |
| 403 | Permission denied or CSRF check failed |
| 404 | Resource not found |
| 405 | HTTP method not supported |
| 500 | Unexpected server error |

Serializer validation errors use field names with message lists.
Other DRF errors generally use a detail field.

Django's CSRF middleware may return an HTML error response rather
than JSON. Do not assume every failed response contains JSON.

## Example Values

IDs and timestamps in this document are illustrative.
Create accounts and blogs locally to obtain actual values.