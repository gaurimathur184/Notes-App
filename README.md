# Notes app

A private notes web app. Sign up, log in, and keep notes that only you can see.

**Live site:** https://notes-app-gm8n.onrender.com

The site is on a free plan and sleeps when nobody is using it, so the first visit can take about a minute.

![The notes page with a form, a search box and three sample notes](docs/screenshot.png)

## Features

- Register, log in and log out
- Create, edit and delete notes
- Search notes by title
- Each user can only see and change their own notes
- Works on phones and computers

## Built with

| Part | Tools |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express 5, Zod |
| Database | MongoDB Atlas, Mongoose |
| Login | bcrypt, JWT in an httpOnly cookie |
| Tests | Vitest, Supertest |
| Hosting | Render |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.22 or newer, Git, and a MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

1. Download the code and install the packages:

   ```
   git clone https://github.com/gaurimathur184/Notes-App.git
   cd Notes-App
   npm install --prefix server
   npm install --prefix client
   ```

2. Copy `server/.env.example` to a new file named `server/.env` and fill in the values below.

3. Start the server and the client in two terminals:

   ```
   npm run dev --prefix server
   ```

   ```
   npm run dev --prefix client
   ```

4. Open http://localhost:5173.

## Environment variables

| Name | Needed | What it is |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | long random text used to sign login tokens |
| `PORT` | no | port for the server, 3000 if not set |
| `NODE_ENV` | live site only | `production`, so login cookies are only sent over HTTPS |
| `TRUST_PROXY` | live site only | number of proxies in front of the server, so the login limit counts each visitor separately |

To make a `JWT_SECRET`, run:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Tests

```
npm test --prefix server
```

The tests use a temporary database, so they never touch real data. The first run may download MongoDB, which can take a few minutes.

## Security

- Passwords are hashed with bcrypt and never sent back to the browser.
- The login token is in an httpOnly cookie, so scripts on the page can't read it.
- Every note request is filtered by the logged-in user. Someone else's note returns 404.
- Login and register are limited to 10 attempts every 15 minutes.
