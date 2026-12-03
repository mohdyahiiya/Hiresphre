# HireSphere — Applicant Tracking System (MERN)

HireSphere is a full-stack Applicant Tracking System (ATS) built with **MongoDB, Express.js, React.js, Redux Toolkit (`react-redux` + `@reduxjs/toolkit`), Node.js, Bootstrap 5, and CSS**.

## Project Structure

- `server/` — Express REST API, Mongoose models, JWT & role-based auth, Multer file uploads, Socket.IO real-time notifications, MongoDB aggregation analytics.
- `client/` — React + Vite frontend, Redux Toolkit state management, React Router nested & protected routes, Context API toasts, Bootstrap 5 + custom CSS.
- `postman_collection.json` — Import into Postman to test backend endpoints.

## Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/hiresphere_ats` (or update `MONGO_URI` in `server/.env`).

### 2. Backend Setup
```bash
cd server
npm install
# Optional: seed initial Admin, Recruiter, Candidate, Company, and Jobs into MongoDB
npm run seed
npm run dev
```
Backend runs on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Deploying the Frontend to Vercel

The Vercel project should use `client/` as its **Root Directory**. Vercel will detect Vite and run the frontend build; `client/vercel.json` provides the fallback needed for React Router routes.

Set these environment variables in the Vercel project before deploying:

- `VITE_API_URL` — the deployed backend URL followed by `/api` (for example, `https://your-backend.example.com/api`).
- `VITE_SERVER_URL` — the deployed backend origin (for example, `https://your-backend.example.com`). This is used for Socket.IO and uploaded-file URLs.

The Express backend must be deployed separately on a Node.js host that supports persistent Socket.IO connections. Configure its environment with a remotely accessible `MONGO_URI`, a strong `JWT_SECRET`, and `CLIENT_URL` set to the Vercel frontend's origin. Use persistent or cloud file storage for uploads; the backend currently writes uploaded files to its local `server/uploads` directory, which is not durable on serverless hosts.

For Vercel preview deployments, configure the backend's allowed client origin for the preview URL you use, or use the production domain for testing. See `client/.env.example` for the frontend variable names.

## Deploying the Full App to Render

The root `render.yaml` configures one Render Node.js web service to build the Vite frontend and serve it alongside the Express API. Socket.IO uses the same service origin, and a persistent disk is mounted for uploaded resumes and images.

1. Push the project to a GitHub repository and create a **Blueprint** in Render from that repository.
2. Render reads `render.yaml`. Enter `MONGO_URI` when prompted, using the Atlas URI for the database name your app should use. Do not commit the URI or other secrets.
3. Apply the Blueprint and wait for the service health check to pass. The service URL serves the frontend; `/api/health` checks the API.
4. If you use a custom domain, set `CLIENT_URL` in the Render service environment to that exact origin and redeploy.

The Blueprint includes a persistent disk and a paid web service plan; check Render's current pricing before applying it. If you do not need durable uploads, remove the disk configuration only if you accept that uploaded files can be lost when the service restarts or redeploys. The app still uses MongoDB Atlas for its database.

## Optional Seeded Accounts (if you run `npm run seed`)
- **Admin:** `admin@hiresphere.com` / `Password@123`
- **Recruiter:** `recruiter@techpulse.com` / `Password@123`
- **Candidate:** `candidate@hiresphere.com` / `Password@123`

Or register fresh accounts directly from `/register` (zero hardcoded frontend/backend data!).
