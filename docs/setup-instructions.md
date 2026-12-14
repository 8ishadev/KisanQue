# KisanQue — Local Setup Instructions

## Prerequisites

- **Node.js** (v18+ LTS recommended) and **npm**
- **Git**
- **MongoDB Atlas** free cluster account (or local MongoDB instance)

---

## 1. Clone / Open Project

```powershell
cd "D:\Mini Project\KisanQue"
```

---

## 2. Backend Setup

1. Navigate to the backend folder:
   ```powershell
   cd backend
   npm install
   ```
2. Create `backend/.env` by copying `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/kisanque?retryWrites=true&w=majority
   JWT_SECRET=replace_with_a_long_random_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
3. (After Module 1 is built) Seed default Admin & Government Officer accounts and start the backend:
   ```powershell
   npm run seed
   npm run dev
   ```
   Backend runs at `http://localhost:5000`.

---

## 3. Frontend Setup

1. Open a new terminal in `frontend/`:
   ```powershell
   cd "D:\Mini Project\KisanQue\frontend"
   npm install
   ```
2. Create `frontend/.env` by copying `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```
3. Start the Vite development server:
   ```powershell
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.
