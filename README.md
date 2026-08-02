[README.md](https://github.com/user-attachments/files/30628897/README.md)
# EcoLearn — Gamified Environmental Education Platform

A full-stack rebuild of your EcoLearn project: Node.js/Express + MongoDB Atlas backend,
JWT authentication, admin dashboard, leaderboard, achievement badges, and progress
tracking — wired up to your original frontend.

```
ecolearn/
├── backend/            Node.js + Express + MongoDB API
│   ├── server.js       Entry point
│   ├── .env            Config (MongoDB URI, JWT secret, admin account)
│   ├── config/db.js    Mongoose connection
│   ├── models/         User, Contact, QuizResult schemas
│   ├── middleware/auth.js   JWT verification + admin guard
│   ├── routes/         auth, contact, progress, leaderboard, admin
│   └── utils/badges.js Badge-award rules
└── frontend/            Static site (open with Live Server or any static host)
    ├── index.html
    ├── style.css        Light/dark theme via CSS variables
    ├── script.js        Talks to the backend API
    └── assets/hero-video.mp4
```

## ⚠️ Do this first: rotate your database password

Your `config.env` had your real MongoDB Atlas username and password in plain text,
and it was shared in this chat. Before you go further:

1. In MongoDB Atlas → Database Access, change/reset the password for
   `daneshwarinandi2006_db_user`.
2. Update `MONGO_URI` in `backend/.env` with the new password.
3. Never commit `.env` to GitHub — `.gitignore` is already set up to exclude it.

## 1. Backend setup

```bash
cd backend
npm install
npm start          # or: npm run dev  (if you install nodemon)
```

The server starts on `http://localhost:4000`. On first run it automatically creates
an admin account using the `ADMIN_*` values in `.env` — **change `ADMIN_PASSWORD`
before your first run**, then log in with that email/password on the site to reach
the Admin tab.

### Environment variables (`backend/.env`)
| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `PORT` | API port (default 4000) |
| `FRONTEND_URL` | Allowed CORS origin |
| `JWT_SECRET` | Change this to a long random string |
| `JWT_EXPIRES_IN` | Token lifetime (default 7d) |
| `ADMIN_NAME/EMAIL/PASSWORD` | Seed admin account, created once on first boot |

## 2. Frontend setup

Just open `frontend/index.html` with VS Code's **Live Server** extension (or any
static file server). It talks to the API at `http://localhost:4000/api` (edit
`API_BASE` at the top of `script.js` if you change the port or deploy the backend
elsewhere).

## What's implemented

- ✅ **MongoDB Atlas** — Users, Contacts, QuizResults collections via Mongoose
- ✅ **JWT authentication** — signup/login issue a token; stored in `localStorage`
  and sent as `Authorization: Bearer <token>` on protected calls
- ✅ **Admin dashboard** — total users/messages/quiz attempts/games played/avg score,
  user list with delete, message list with delete (`/api/admin/*`, admin-only)
- ✅ **Leaderboard** — top 20 users ranked by coins (`/api/leaderboard`)
- ✅ **Achievement badges** — auto-awarded at coin thresholds (`backend/utils/badges.js`)
- ✅ **Progress tracking** — quizzes completed, best score, games completed,
  videos watched, tests submitted, shown as a progress bar on the Profile page
- ✅ **Dark mode** — toggle in the navbar, preference saved in `localStorage`
- ✅ **Responsive design** — flexbox/grid + media queries (kept from your original CSS)
- ✅ Coins still work instantly for guests (no login needed to play); logged-in
  users additionally get their coins/badges/progress persisted to MongoDB

## Deliberately left out (to keep this a working build, not a half-finished one)

These were in your roadmap's "Extra Features" — solid next steps once the core is
running and deployed:

- Email verification / forgot-password OTP (needs an email provider like SendGrid)
- PDF certificate generation after quiz score > 80%
- Cloudinary profile photo upload
- AI chatbot (OpenAI API key required)
- Admin dashboard charts (pie/bar/line — easy to add with Chart.js once you're
  comfortable with the data the `/api/admin/stats` endpoint returns)
- Deployment to Vercel (frontend) + Render (backend) — your `FRONTEND_URL`/`API_BASE`
  just need updating to the live URLs when you get there

## Talking points for interviews

- **Database design**: three Mongoose collections, referenced (`QuizResult.user`
  → `User._id`) rather than duplicated.
- **JWT vs sessions**: token issued on login/signup, verified per-request in
  `middleware/auth.js`, no server-side session store needed.
- **Authorization vs authentication**: `protect` checks *who* you are;
  `adminOnly` checks *what you're allowed to do*.
- **Gamification logic**: badge thresholds are data-driven
  (`utils/badges.js`), not hardcoded if/else chains — easy to extend.
