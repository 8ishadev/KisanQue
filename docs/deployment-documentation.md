# KisanQue — Deployment Documentation (Render + MongoDB Atlas)

Because `frontend/` and `backend/` are completely separate, each deploys independently on free hosting tiers.

---

## 1. Database — MongoDB Atlas (Free M0 Tier)

1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access.
3. Under **Network Access**, allow `0.0.0.0/0` (required for Render dynamic IPs).
4. Copy the connection string (`MONGO_URI`) and set the database name to `kisanque`.

---

## 2. Backend Deployment — Render Web Service

1. Push the `KisanQue` repository to GitHub.
2. On [Render](https://render.com), click **New -> Web Service** and connect your GitHub repository.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add Environment Variables on Render:
   - `PORT` = `5000` (or leave Render's default `PORT`)
   - `MONGO_URI` = `<your-mongodb-atlas-uri>`
   - `JWT_SECRET` = `<strong-production-secret>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `<your-deployed-frontend-url>` (e.g., `https://kisanque.onrender.com`)
5. Deploy and verify `https://<your-backend>.onrender.com/api/health`.
   - Note: Render Web Services natively support WebSockets for **Socket.IO**.

---

## 3. Frontend Deployment — Render Static Site (or Vercel)

1. On Render, click **New -> Static Site** and select the same GitHub repository.
2. Configure:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
3. Add Environment Variables:
   - `VITE_API_URL` = `https://<your-backend>.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://<your-backend>.onrender.com`
4. Add a Rewrite Rule for React Router SPA routes:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
5. Update `CLIENT_URL` on the Backend service with your final Frontend URL so CORS and Socket.IO allow requests from production.
