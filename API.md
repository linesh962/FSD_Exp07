# Social Media API Documentation

Base URL: `http://localhost:3000`. Authentication: none. Bodies and responses are JSON.

## Users

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| GET | /api/users | - | 200 | - |
| GET | /api/users/:id | - | 200 | 404 |
| POST | /api/users | name, email (valid address) | 201 | 400 |
| PUT | /api/users/:id | name, email (valid address) | 200 | 400, 404 |
| DELETE | /api/users/:id | - | 204 | 404 |

User object: `{"id":1,"name":"Asha","email":"asha@example.com"}`

## Posts

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| GET | /api/posts | - | 200 | - |
| GET | /api/posts/:id | - | 200 | 404 |
| POST | /api/posts | author, text | 201 | 400 |
| PUT | /api/posts/:id | author, text | 200 | 400, 404 |
| DELETE | /api/posts/:id | - | 204 | 404 |

Post object: `{"id":1,"author":"Asha","text":"Learning APIs!"}`

## Errors

Errors use the form `{"message": "..."}`. Unknown routes return 404.
