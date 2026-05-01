# Team Task Manager (Role-Based)

## Admin Login

Use this account after running the seed script:

```txt
Email: admin@example.com
Password: ChangeMe123!
```

If you changed `SEED_ADMIN_EMAIL` or `SEED_ADMIN_PASSWORD` inside `server/.env`, use those values instead.

---

## What This App Does

Team Task Manager is a full-stack project and task management app with role-based access.

Admins can create users, create projects, add members, assign project roles, create tasks, assign tasks, and delete projects. Members can work inside the projects they belong to, create and update tasks, move tasks on the Kanban board, and track their work from the dashboard.

The app uses secure HTTP-only cookies for authentication, so JWT tokens are not stored in localStorage.

---

## Tech Stack

### Frontend

- React with Vite
- Tailwind CSS
- Custom modern UI components
- React Context for auth and theme state
- Recharts for dashboard charts
- DnD Kit for drag-and-drop Kanban
- React Hot Toast for notifications

### Backend

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT access and refresh tokens
- bcrypt password hashing
- Zod validation
- Helmet, CORS, rate limiting, and MongoDB sanitization

---

## Main Features

- Signup and login
- Admin and Member roles
- First Admin created using a seed script
- Users cannot make themselves Admin during signup
- Admin can create another Admin from the Admin Panel
- Project creation
- Add members to projects
- Project roles: Manager, Contributor, Viewer
- Task creation, editing, deletion
- Assign tasks to project members
- Task priority: Low, Medium, High, Urgent
- Task status: Todo, In Progress, Completed
- Automatic overdue detection based on due date
- Dashboard with total, completed, pending, and overdue tasks
- Charts for task status and priority
- Kanban board with drag-and-drop
- Task search and filters
- Profile page
- Dark and light mode
- Responsive layout for desktop and mobile

---

## Folder Structure

```txt
team-task-manager-role-based/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── state/
│   │   ├── lib/
│   │   ├── main.jsx
│   │   └── router.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── package.json
├── package-lock.json
└── README.md
```

---

## Setup

Install all dependencies from the root folder:

```bash
npm install
```

Create the backend environment file:

```bash
copy server\.env.example server\.env
```

For Mac/Linux:

```bash
cp server/.env.example server/.env
```

Now open `server/.env` and add your MongoDB connection string.

Local MongoDB example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/team-task-manager
```

MongoDB Atlas example:

```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/team-task-manager?retryWrites=true&w=majority
```

Full example:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/team-task-manager
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=replace-this-with-a-long-random-secret
JWT_REFRESH_SECRET=replace-this-with-another-long-random-secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
COOKIE_SECRET=replace-this-cookie-secret
SEED_ADMIN_NAME=Initial Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!
```

---

## Create First Admin

Run this command once:

```bash
npm run seed:admin
```

If everything is correct, you will see:

```txt
MongoDB connected
Admin created: admin@example.com
```

If you see this:

```txt
Admin already exists: admin@example.com
```

That means the Admin user already exists in MongoDB. Use the same email and the password that was used when it was first created.

---

## Run The App

Start frontend and backend together:

```bash
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

Frontend usually runs on:

```txt
http://localhost:5173
```

If port `5173` is busy, Vite may start on `5174` or `5175`. That is fine. The backend CORS setup allows local Vite ports during development.

---

## How The App Works

### 1. Login

Open the frontend URL and login using the Admin account:

```txt
Email: admin@example.com
Password: ChangeMe123!
```

After login, the backend sends JWT access and refresh tokens inside secure HTTP-only cookies.

### 2. Dashboard

The dashboard shows:

- Total tasks
- Completed tasks
- Pending tasks
- Overdue tasks
- Status chart
- Priority chart

Overdue tasks are calculated automatically. A task is overdue when its due date has passed and the task is not completed.

### 3. Admin Panel

Only Admin users can open the Admin Panel.

From here, an Admin can create:

- Member users
- Admin users

Normal signup always creates a Member account. No user can self-assign Admin.

### 4. Projects

Projects are used to group team work.

While creating a project, you can:

- Add project name
- Add description
- Add members
- Give project role to each member

Project roles are:

- Manager
- Contributor
- Viewer

Only Admins can delete projects.

### 5. Task Board

The Task Board is a Kanban board with these columns:

- Todo
- In Progress
- Completed

You can:

- Create tasks
- Edit tasks
- Delete tasks
- Assign tasks to members
- Set priority
- Set due date
- Drag tasks between columns
- Search tasks
- Filter by project
- Filter by priority

When a card is dragged to another column, the task status is updated in the database.

---

## API Routes

### Auth

```txt
POST   /api/auth/signup
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/auth/me
```

### Users

```txt
GET    /api/users
POST   /api/users
GET    /api/users/search?q=name
```

### Projects

```txt
GET    /api/projects
POST   /api/projects
PATCH  /api/projects/:id/members
DELETE /api/projects/:id
```

### Tasks

```txt
GET    /api/tasks
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
GET    /api/tasks/dashboard/stats
```

---

## Security Notes

- Passwords are hashed using bcrypt.
- JWT tokens are stored in HTTP-only cookies.
- Access token and refresh token are separate.
- Admin routes are protected with role middleware.
- Request body validation is done using Zod.
- Helmet is used for security headers.
- Rate limiting is enabled.
- MongoDB query sanitization is enabled.
- CORS is configured for local development and production.

---

## Railway Deployment

Railway can run this app from the root folder.

### Build Command

```bash
npm install && npm run build
```

### Start Command

```bash
npm start
```

### Railway Environment Variables

Add these variables in Railway:

```env
NODE_ENV=production
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=https://your-railway-domain.up.railway.app
JWT_ACCESS_SECRET=your_long_access_secret
JWT_REFRESH_SECRET=your_long_refresh_secret
COOKIE_SECRET=your_cookie_secret
SEED_ADMIN_NAME=Initial Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!
```

After deployment, run the seed command once from Railway shell:

```bash
npm run seed:admin
```

In production, Express serves the built React app from `client/dist`.

---

## Common Issues

### CORS Error

If the browser shows a CORS error, check that the backend is running and that the frontend URL is correct.

During development, local Vite ports like `5173`, `5174`, and `5175` are allowed.

### Invalid MongoDB URI

If you see:

```txt
Invalid scheme, expected connection string to start with "mongodb://" or "mongodb+srv://"
```

Your `MONGO_URI` is wrong. It must start with `mongodb://` or `mongodb+srv://`.

### Invalid Email Or Password

This means the user exists with a different password, or the seed was run with different credentials.

Fix options:

- Use the password that was originally seeded
- Delete the user from MongoDB and run `npm run seed:admin` again
- Change `SEED_ADMIN_EMAIL` in `.env` and seed a new Admin

### Dashboard Shows Unauthorized

This usually means the login cookie expired or the server was restarted after old cookies were created.

Fix:

- Logout and login again
- Or clear browser cookies for localhost and login again

---

## Useful Commands

```bash
npm install
npm run dev
npm run build
npm run lint
npm run seed:admin
npm start
```

---

## Final Note

This project is ready to run after adding a valid MongoDB URI. The first thing to do after setup is seed the Admin user, then login from the frontend and create projects, users, and tasks from the UI.
