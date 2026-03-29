# Task Management Backend

This project is a simple task management REST API built with Node.js and Express. It supports user registration and login with JWT authentication, then lets each authenticated user create and manage their own tasks.

The project uses a dual-database approach:

- PostgreSQL stores user accounts and login credentials.
- MongoDB stores task data.

This split keeps user data in a relational database while allowing task documents to stay flexible and easy to update.

## Features

- User registration with hashed passwords
- User login with JWT token generation
- Protected profile route
- Create, read, update, and delete tasks
- Per-user task ownership checks
- Request validation with `express-validator`
- Centralized error handling

## Tech Stack

- Node.js
- Express
- PostgreSQL with `pg`
- MongoDB with `mongoose`
- JWT with `jsonwebtoken`
- Password hashing with `bcryptjs`

## Project Structure

The project follows a clean MVC-style structure:

- `src/controllers/` contains business logic for authentication and task operations.
- `src/models/` contains the Mongoose task schema.
- `src/routes/` defines API endpoints and validation rules.
- `src/middlewares/` contains auth, validation, and error-handling middleware.
- `src/config/` contains PostgreSQL and MongoDB connection setup.
- `src/app.js` configures Express, routes, and middleware.
- `src/server.js` starts the server and connects to MongoDB.
- `create_table.js` creates the PostgreSQL `users` table.

## How Authentication Works

1. A user registers with email and password.
2. The password is hashed before being stored in PostgreSQL.
3. The user logs in and receives a JWT token.
4. That token must be sent in the `Authorization` header for protected routes:

```http
Authorization: Bearer <your_token>
```

5. The token is verified by middleware, and the logged-in user info is attached to `req.user`.

## Local Setup

### 1. Prerequisites

Make sure you have the following installed:

- Node.js
- PostgreSQL
- MongoDB

You will also need a PostgreSQL database and a MongoDB database/cluster ready to use.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` into `.env` and fill in the correct values:

```ini
PORT=5000

# JWT
JWT_SECRET=your_jwt_secret_here

# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_USER=your_postgres_user
PG_PASSWORD=your_postgres_password
PG_DATABASE=your_database_name

# MongoDB
MONGO_URI=mongodb://username:password@cluster.mongodb.net/database_name?ssl=true&replicaSet=atlas-shard-0&authSource=admin&appName=Cluster0
```

If you are using local MongoDB, `MONGO_URI` can also look like:

```ini
MONGO_URI=mongodb://localhost:27017/task_manager
```

### 4. Create the PostgreSQL users table

Run the setup script once:

```bash
node create_table.js
```

This creates a `users` table with:

- `id`
- `email`
- `password`

### 5. Start the server

For development:

```bash
npm run dev
```

The API will start on the port defined in `.env`, or `5000` by default.

## Available Scripts

- `npm run dev` starts the API with `nodemon`
- `npm start` also starts the API with `nodemon`

## API Base URL

When running locally:

```text
http://localhost:5000
```

Health check:

```http
GET /
```

Response:

```json
"API is running..."
```

## API Endpoints

### Auth Routes

#### `POST /api/auth/register`

Register a new user.

Request body:

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

Validation rules:

- `email` must be a valid email
- `password` must be at least 6 characters

Success response:

```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "test@example.com"
  }
}
```

#### `POST /api/auth/login`

Log in an existing user and receive a JWT token.

Request body:

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

Success response:

```json
{
  "message": "Login successful",
  "token": "your_jwt_token"
}
```

#### `GET /api/auth/profile`

Returns the currently authenticated user.

Headers:

```http
Authorization: Bearer <your_token>
```

Success response:

```json
{
  "message": "Profile fetched successfully",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "iat": 1234567890,
    "exp": 1234654290
  }
}
```

### Task Routes

All task routes require authentication.

#### `POST /api/tasks`

Create a task.

Request body:

```json
{
  "title": "Review PR",
  "description": "Check the new task routes",
  "dueDate": "2026-04-10T12:00:00.000Z",
  "status": "pending"
}
```

Validation rules:

- `title` is required
- `status` must be either `pending` or `completed`
- `dueDate` must be a valid ISO 8601 date if provided

#### `GET /api/tasks`

Get all tasks for the logged-in user.

Success response shape:

```json
{
  "count": 2,
  "tasks": []
}
```

#### `GET /api/tasks/:id`

Get a single task by MongoDB task ID.

Returns:

- `404` if the task does not exist
- `403` if the task belongs to another user

#### `PATCH /api/tasks/:id`

Update one or more task fields.

Example request body:

```json
{
  "status": "completed"
}
```

You can also update:

- `title`
- `description`
- `dueDate`
- `status`

#### `DELETE /api/tasks/:id`

Delete a task by ID.

Success response:

```json
{
  "message": "Task deleted successfully"
}
```

## Testing With Postman

This API was tested using Postman.

Suggested flow in Postman:

### 1. Register a user

- Method: `POST`
- URL: `http://localhost:5000/api/auth/register`
- Body: `raw` -> `JSON`

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

### 2. Log in

- Method: `POST`
- URL: `http://localhost:5000/api/auth/login`
- Body: `raw` -> `JSON`

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

Copy the returned JWT token from the response.

### 3. Access protected routes

For routes like `/api/auth/profile` and all `/api/tasks` endpoints:

- Open the `Authorization` tab in Postman
- Select `Bearer Token`
- Paste the JWT token from login

### 4. Create a task

- Method: `POST`
- URL: `http://localhost:5000/api/tasks`
- Body: `raw` -> `JSON`

```json
{
  "title": "Finish README",
  "description": "Update docs with Postman testing steps",
  "status": "pending"
}
```

### 5. Test other task endpoints

You can use Postman to test:

- `GET /api/tasks` to fetch all your tasks
- `GET /api/tasks/:id` to fetch one task
- `PATCH /api/tasks/:id` to update a task
- `DELETE /api/tasks/:id` to remove a task

## Error Handling

The API includes:

- validation error responses for invalid request bodies
- `401` responses for missing or invalid tokens
- `403` responses when a user tries to access another user's task
- `404` responses for unknown routes or missing tasks
- a global error middleware for server-side failures

## Notes

- User data and task data are intentionally stored in different databases.
- Tasks are linked to users using the PostgreSQL user `id`, stored as `userId` in MongoDB.
- There are currently no automated tests included in the project.

## Future Improvements

- Add pagination and filtering for tasks
- Add task sorting by due date or status
- Add refresh tokens or logout support
- Add automated tests
- Add Docker setup for easier local development

## Author

Built as a task management backend assignment submission.
video link = https://drive.google.com/file/d/1JQhSq25s_U349c94horpwZ59I-E3_pqj/view?usp=sharing
