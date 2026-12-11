# Track — Personal Job Application Tracker (MERN)

A clean, focused, SaaS-style personal job application tracker built with **MongoDB Atlas, Express.js, React + Vite, Tailwind CSS, and Node.js**. Designed strictly for manual daily tracking of applications, interview milestones, follow-ups, and notes — with zero AI features, automated emails, or unwanted workflows.

---

## Features

- **Authentication & Security**: Signup, Login, Logout, JWT authentication, protected routes, Profile management, Change Password, `bcrypt` password hashing, `helmet`, `cors`, rate limiting, and Zod request validation.
- **Dashboard**: Summary cards (Total, Active, Interviews in Progress, Offers, Rejected, On Hold), Recent Updates, Upcoming Follow-ups (with completion toggles), and Recently Added Applications.
- **Job Applications CRUD**: Auto-generated sequential ID (`JOB-0001`, `JOB-0002`, ...), Company Name, Job Title, Job URL, optional Job ID, Source, Work Mode, Employment Type, Location, Salary, Applied Date, Current Status, Priority, Recruiter details, Tags, Pinning, Favoriting, Archive & Restore, Permanent Delete, Duplicate Application Warning, and CSV Export.
- **Manual Application Updates (Timeline)**: Record every milestone (`Applied`, `Received Online Assessment`, `Technical Round 1`, `HR Round`, `Offer Received`, etc.) manually with date, status, interviewer name, 1–5 rating, description, and notes — displayed in chronological order.
- **Follow-ups**: Schedule manual follow-up dates with notes and completion tracking.
- **Multiple Views**: Table View, Card View, and 7-column drag-and-drop **Kanban View** (`Applied`, `Assessment`, `Interview`, `HR`, `Offer`, `Rejected`, `On Hold`).
- **Search, Filter & Sort**: Search across company, job title, job ID, and recruiter; slide-over Filter Drawer (Status, Priority, Source, Work Mode, Employment Type, Pinned, Favorites); sort by Latest, Oldest, Company Name, or Applied Date; pagination.
- **Dedicated Notes & Activity Log**: Structured notes section per application and full workspace action history (`Application Created`, `Application Updated`, `Update Added`, `Follow-up Added`, etc.).
- **UI**: Light & Dark mode, responsive sidebar + top navbar, loading skeletons, empty states, confirmation dialogs, and toast notifications.

---

## Project Structure

```text
Track/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection & shared constants
│   │   ├── controllers/     # Auth, Dashboard, Applications, Updates, FollowUps, Activities
│   │   ├── middleware/      # JWT auth, Zod validation, centralized error handler
│   │   ├── models/          # Users, Applications, ApplicationUpdates, FollowUps, Activities, Counters
│   │   ├── routes/          # Express route definitions
│   │   ├── utils/           # ApiError, asyncHandler, JWT generator, CSV exporter, activity logger
│   │   ├── validation/      # Zod request schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance & typed service wrappers
│   │   ├── components/      # Reusable UI, layout, Kanban, table, card, timeline, modals
│   │   ├── context/         # AuthContext & ThemeContext (Dark Mode)
│   │   ├── pages/           # Dashboard, Applications, Detail, FollowUps, Activity, Archive, Profile, Auth
│   │   └── utils/           # Formatters & UI constants
│   ├── .env.example
│   ├── vercel.json          # SPA rewrite rules for Vercel
│   └── package.json
└── render.yaml              # Render Blueprint for backend deployment
```

---

## Local Development

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in backend/.env
npm install
npm run dev
```

The API will start on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app will start on `http://localhost:5173` and proxy `/api` requests to `http://localhost:5000`.

---

## Production Deployment

### 1. MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render, or Render outbound IPs).
3. Copy the connection string into `MONGO_URI`.

### 2. Backend → Render
1. Connect this repository to Render (or use `render.yaml` Blueprint).
2. Set Root Directory to `backend`, Build Command to `npm install`, Start Command to `npm start`.
3. Configure environment variables:
   - `NODE_ENV=production`
   - `MONGO_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=<your-vercel-production-url>` (comma-separated if multiple origins)

### 3. Frontend → Vercel or Netlify

#### Option A: Netlify
1. Import this repository in Netlify.
2. Set **Base directory** to `frontend`, **Build command** to `npm run build`, and **Publish directory** to `frontend/dist` (or `dist` if Netlify auto-prefixes the base directory).
3. Configure environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. `frontend/public/_redirects` handles React Router SPA rewrites automatically.

#### Option B: Vercel
1. Import this repository in Vercel.
2. Set Root Directory to `frontend` (Framework Preset: `Vite`).
3. Configure environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. `frontend/vercel.json` handles React Router SPA rewrites automatically.
