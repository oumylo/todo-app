# Task Manager – Full Stack App

A task manager where each user signs up, logs in and manages their own tasks.

**Live demo:** https://todo-app-front-ro60.onrender.com
**API:** https://todo-app-7zzk.onrender.com/api/health


## Features

- Sign up and log in with JWT authentication (passwords hashed with bcrypt)
- Create, edit, complete and delete tasks
- Filters: all, to do, done
- Paginated task list
- Error messages from the API shown in the interface
- Responsive design (desktop and mobile)
- Automated API tests (Jest + Supertest)

## Tech stack

- **Front end:** HTML, CSS, JavaScript
- **Back end:** Node.js, Express
- **Database:** MySQL
- **Tests:** Jest, Supertest
- **Hosting:** Render (API and static front end), TiDB Cloud (MySQL-compatible database)

## API endpoints

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in and get a token |
| GET | /api/tasks?page=1&limit=5&status=all | List tasks (paginated) |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/:id | Edit or complete a task |
| DELETE | /api/tasks/:id | Delete a task |

All `/api/tasks` routes need the header `Authorization: Bearer <token>`.

## Run locally

1. Create the database with `database.sql` in MySQL.
2. In `backend`, create a `.env` file:

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=todo_app
JWT_SECRET=your_secret
```

3. Install and start the API:

```bash
cd backend
npm install
npm start
```

4. Open `frontend/index.html` in a browser.

## Tests

```bash
cd backend
npm test
```

## Author

Oumy LO – [LinkedIn](https://www.linkedin.com/in/oumy-lo-734b33246)
