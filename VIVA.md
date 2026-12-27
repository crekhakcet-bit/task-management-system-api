# Viva Preparation Guide – Task Management System

## 1. Core Concepts & Interview Questions

1. **Node.js:** A JavaScript runtime built on Chrome's V8 engine that lets us run JavaScript on the server.
2. **Express.js:** A minimal web framework for Node.js that simplifies routing, middleware, and HTTP request/response handling.
3. **REST APIs:** Architectural style for APIs using standard HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`) and stateless JSON communication.
4. **HTTP Methods:** `GET` (read), `POST` (create), `PATCH` (partial update), `DELETE` (remove).
5. **MongoDB:** A NoSQL document database that stores data as flexible JSON-like (BSON) documents in collections.
6. **Mongoose:** An ODM (Object Data Modeling) library for MongoDB and Node.js that provides schemas, validation, and query helpers.
7. **Schemas and Models:** A Schema defines the structure and validation rules of a document; a Model is the compiled class used to query/modify the collection.
8. **CRUD Operations:** Create (`Task.create`), Read (`Task.find`, `Task.findById`), Update (`Task.findByIdAndUpdate`), Delete (`Task.findByIdAndDelete`).
9. **Route Parameters:** Dynamic URL segments like `/:id` accessed via `req.params.id`.
10. **Query Parameters:** Key-value pairs after `?` like `?status=Pending&sort=latest` accessed via `req.query`.
11. **Request Bodies:** JSON payloads sent in `POST`/`PATCH` requests, parsed by `express.json()` and accessed via `req.body`.
12. **Middleware:** Functions with `(req, res, next)` that run before or after route handlers (e.g., validation, error handling).
13. **Async/Await:** Syntax for writing asynchronous database operations cleanly with `try/catch` instead of nested callbacks.
14. **Environment Variables:** Configuration values (`PORT`, `MONGO_URI`) stored in `.env` and loaded via `dotenv` so secrets aren't hard-coded.
15. **HTTP Status Codes:** `200` OK, `201` Created, `400` Bad Request, `404` Not Found, `500` Internal Server Error.
16. **Error Handling:** Centralized `errorHandler` middleware catches `SyntaxError` (malformed JSON), `CastError` (invalid ObjectId), `ValidationError`, and 500 errors.
17. **Search and Filtering:** Building a dynamic MongoDB `filter` object from `req.query`, using `$regex` with escaped special characters for safe case-insensitive search.
18. **Pagination:** Using `.skip((page - 1) * limit).limit(limit)` and returning metadata (`totalTasks`, `totalPages`, `hasNextPage`, `hasPreviousPage`).
19. **Database Persistence:** Data is stored in local MongoDB on disk, so restarting the Express server does not lose tasks.
20. **Git and GitHub:** Version control tracking incremental commits; `.gitignore` prevents committing `.env` and `node_modules`.

## 2. Purpose of Every Project File

- `server.js`: Entry point; loads `.env`, connects to MongoDB, registers JSON parser, routes, and error middleware, and starts Express.
- `config/db.js`: Connects to local MongoDB using Mongoose and exits on connection failure.
- `models/taskModel.js`: Defines the `Task` schema, enums, defaults, and timestamps.
- `controllers/taskController.js`: Contains business logic for CRUD, filtering, search, sorting, pagination, stats, and overdue tasks.
- `routes/taskRoutes.js`: Maps `/api/tasks` endpoints to validation middleware and controller functions.
- `middleware/validationMiddleware.js`: Validates ObjectIds, request bodies, and query parameters.
- `middleware/errorMiddleware.js`: Handles 404 routes and centralized error formatting.
- `postman/`: Contains the importable Postman collection and local environment.
- `.env` / `.env.example`: Stores environment variables (`PORT`, `MONGO_URI`, `NODE_ENV`).

## 3. 2–3 Minute Project Demonstration Script

1. **Intro (20s):** "This is my Milestone 3 Task Management REST API built with Node.js, Express, and local MongoDB using Mongoose."
2. **Architecture (30s):** Show the folder structure (`config`, `models`, `controllers`, `routes`, `middleware`).
3. **Live Demo in Postman (90s):**
   - Run `GET /` (200 OK).
   - Run `POST /api/tasks` (201 Created, show `taskId` saved).
   - Run `GET /api/tasks?status=Pending&sort=dueDate&page=1&limit=10`.
   - Run `GET /api/tasks/stats` and `GET /api/tasks/overdue`.
   - Run `PATCH /api/tasks/:id` and `DELETE /api/tasks/:id`.
   - Show a `400` validation error (missing title) and `404` not found.
4. **Wrap-up (20s):** Mention Git commit history, `.env` security, and local MongoDB persistence.
