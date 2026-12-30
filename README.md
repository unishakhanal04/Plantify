# Plantify

Plantify is a responsive botanical e-commerce homepage built from the supplied Stitch editorial boutique reference. It has a Vite-powered vanilla JavaScript frontend and a separate Express/MongoDB REST API using MVC.

## Structure

```
frontend/  Vite app, styles, UI components, API services, public assets
backend/   Express API, config, MVC models/controllers/routes, middleware, seed utility
```

## Setup

1. Install dependencies in each app:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```
2. Copy `backend/.env.example` to `backend/.env` and configure `MONGODB_URI`. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000/api`.
3. Start MongoDB, seed initial content, then run both servers in separate terminals:
   ```bash
   cd backend
   npm run seed
   npm run dev
   ```
   ```bash
   cd frontend
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:5000` by default.

## API

- `GET /api/products` (supports `category` and `search` queries)
- `GET /api/products/:id`
- `GET /api/products/category/:category`
- `GET /api/categories`
- `POST /api/newsletter/subscribe` with `{ "email": "name@example.com" }`
- `POST /api/auth/signup` with `fullName`, `email`, `password`, `dateOfBirth`, and optional `careNotes`
- `POST /api/auth/login` with `email` and `password`

The newsletter endpoint validates email addresses and returns `409` for duplicate subscriptions. Passwords are salted and hashed before storage; set `JWT_SECRET` in production. No payment or checkout flow is implemented.
