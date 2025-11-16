# Campus Connect - Quick Setup Guide

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

### Step 2: Set Up Database

1. Create a PostgreSQL database (use Supabase, Railway, or local PostgreSQL)
2. Copy your database connection string

### Step 3: Configure Environment Variables

**Backend** (`backend/.env`):
```env
PORT=3001
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/campus_connect?schema=public"
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SOCKET_URL=http://localhost:3001
```

### Step 4: Initialize Database

```bash
cd backend

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed with sample data
npm run prisma:seed
```

### Step 5: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 6: Open the App

Visit `http://localhost:5173` in your browser.

## 📋 Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] PostgreSQL database created
- [ ] Supabase account created
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Both servers running

## 🐛 Troubleshooting

**Database connection issues:**
- Verify your `DATABASE_URL` is correct
- Ensure PostgreSQL is running (if local)
- Check firewall settings (if cloud database)

**Supabase issues:**
- Verify your Supabase project URL and keys
- Check that email authentication is enabled
- Ensure domain restrictions are set correctly

**Port conflicts:**
- Backend default: 3001
- Frontend default: 5173
- Change in `.env` files if needed

