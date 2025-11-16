# Supabase Setup Guide for Campus Connect

## Quick Setup Steps

### 1. Create a Supabase Project

1. Go to https://supabase.com
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: Campus Connect (or any name)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to you
5. Click "Create new project"
6. Wait 2-3 minutes for project to initialize

### 2. Get Your Credentials

Once your project is ready:

1. Go to **Settings** → **API** (in the left sidebar)
2. You'll see:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

### 3. Update Environment Variables

#### Frontend (.env)
Edit `frontend/.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
```

#### Backend (.env)
Edit `backend/.env`:
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (from Settings → API)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
```

**Note**: For DATABASE_URL, you can find the connection string in:
- Settings → Database → Connection string → URI
- Replace `[YOUR-PASSWORD]` with the password you set when creating the project

### 4. Configure Email Authentication

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Make sure **Email** is enabled
3. (Optional) Configure email templates
4. (Optional) Add email domain restrictions (e.g., only @drexel.edu)

### 5. Restart Servers

After updating `.env` files:

```bash
# Stop current servers (Ctrl+C)
# Then restart:

# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### 6. Run Database Migrations

Once DATABASE_URL is set:

```bash
cd backend
npm run prisma:migrate
```

This will create all the database tables.

### 7. (Optional) Seed Sample Data

```bash
cd backend
npm run prisma:seed
```

## Quick Test

After setup, you should be able to:
1. Visit http://localhost:5173
2. See the login page (no more configuration warning)
3. Click "Sign Up" to create an account
4. Check your email for verification (if email verification is enabled)

## Troubleshooting

**"Invalid supabaseUrl" error:**
- Make sure URL starts with `https://`
- No trailing slashes
- Copy the exact URL from Supabase dashboard

**Database connection errors:**
- Verify DATABASE_URL format
- Check password is correct
- Ensure database is ready (wait 2-3 min after project creation)

**Authentication not working:**
- Check SUPABASE_ANON_KEY is correct
- Verify email provider is enabled
- Check browser console for errors
