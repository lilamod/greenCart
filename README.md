# Purple Merit - Delivery Simulation

A delivery operations simulation tool with:
- React (Hooks) frontend (Vite)
- Node.js + Express backend with MongoDB (Mongoose)
- JWT auth (bcrypt)
- Simulation logic implementing company rules, simulation history persistence
- CRUD for Drivers, Routes, Orders
- Charts using Chart.js

## Quick Setup

### Backend
1. `cd backend`
2. Copy `.env.example` → `.env` and set:
   - `MONGO_URI`
   - `JWT_SECRET`
3. `npm install`
4. `npm run dev` (nodemon) or `npm start` (node)
5. Load sample data (optional): POST `/api/admin/load-sample` with JSON body containing `drivers`, `routes`, `orders` (or use DB GUI).

### Frontend
1. `cd frontend`
2. Copy `.env.example` → `.env` and set `VITE_API_BASE` (e.g. `http://localhost:4000/api`)
3. `npm install`
4. `npm run dev`

## Default admin
- When you call `/api/admin/load-sample` the backend will create a default admin: `admin@purple.com` / `password`

## API Summary
- POST `/api/auth/register`
- POST `/api/auth/login`
- CRUD `/api/drivers`
- CRUD `/api/routes`
- CRUD `/api/orders`
- POST `/api/simulation/run`
- GET `/api/simulation/history`
- POST `/api/admin/load-sample`

## Notes
- Ensure `.env` is in backend and not committed.
- Expand tests locally (we provide a base test).
