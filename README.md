# Recipe Box 🍳

A full-stack recipe sharing app. Browse, search, and filter recipes, sign up
for an account, and create/edit/delete your own recipes with ingredients and
step-by-step instructions.

## Tech Stack

**Backend** (`/backend`)
- Node.js + Express + TypeScript
- Prisma ORM + SQLite
- JWT-based authentication (bcrypt password hashing)
- Zod for request validation

**Frontend** (`/frontend`)
- React + TypeScript + Vite
- React Router for client-side routing
- Plain CSS (no UI framework) with a custom design

## Features

- Browse all recipes with search (title/description), category filter, and
  difficulty filter
- View full recipe details: ingredients, instructions, prep/cook time,
  servings, difficulty, category, author
- Sign up / log in (JWT auth persisted in `localStorage`)
- Create, edit, and delete your own recipes (dynamic ingredient list)
- "My Recipes" page scoped to the logged-in user
- Seed data: 6 sample recipes across 6 categories, plus a sample login

## Project Structure

```
recipesapp/
├── backend/          Express API, Prisma schema, seed script
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── routes/       auth, recipes, categories
│       ├── middleware/   auth (JWT), error handling
│       ├── lib/          prisma client
│       └── index.ts      app entry point
└── frontend/         React app
    └── src/
        ├── api/          typed fetch client (auth, recipes, categories)
        ├── context/       AuthContext (login/register/logout, current user)
        ├── components/    Navbar, RecipeCard, ProtectedRoute
        ├── pages/         Home, Login, Register, RecipeDetail, RecipeForm, MyRecipes
        └── App.tsx        routes
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env       # defaults work out of the box for local dev
npx prisma migrate dev     # creates the SQLite db and applies the schema
npm run seed               # populates sample recipes + a demo user
npm run dev                # starts the API on http://localhost:4000
```

Sample login created by the seed script:
- Email: `chef@example.com`
- Password: `password123`

### 2. Frontend setup

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env       # points the frontend at http://localhost:4000/api
npm run dev                # starts the app on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## API Overview

| Method | Path                  | Auth        | Description                          |
|--------|------------------------|-------------|---------------------------------------|
| POST   | /api/auth/register     | -           | Create an account                    |
| POST   | /api/auth/login        | -           | Log in, returns JWT                  |
| GET    | /api/auth/me           | required    | Current user profile                 |
| GET    | /api/recipes           | optional    | List recipes (search/categoryId/difficulty/mine filters) |
| GET    | /api/recipes/:id       | -           | Recipe details                       |
| POST   | /api/recipes           | required    | Create a recipe                      |
| PUT    | /api/recipes/:id       | required    | Update a recipe (owner only)         |
| DELETE | /api/recipes/:id       | required    | Delete a recipe (owner only)         |
| GET    | /api/categories        | -           | List categories                      |
| POST   | /api/categories        | required    | Create a category                    |

Authenticated requests send `Authorization: Bearer <token>`.

## Building for production

```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build   # outputs static files to frontend/dist
```

## Notes

- The SQLite database file (`backend/prisma/dev.db`) is gitignored — each
  environment generates its own via `prisma migrate dev` + `npm run seed`.
- JWT secret and CORS origin are configurable via `backend/.env`.
