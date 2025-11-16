# Campus Connect 🌍

A web application where college students can easily find and connect with others from the same country, high school, or language.

## 🎯 Features

- **User Authentication**: Register and log in using verified university email (e.g., @drexel.edu)
- **Profile Management**: Create and edit profiles with country, languages, university, high school, major, hobbies, and profile picture
- **Matching System**: Discover users with matching countries, languages, or hobbies
- **Friend Requests**: Send, accept, or reject friend requests
- **Real-time Chat**: Chat with accepted friends using Socket.io
- **Community Circles**: Auto-generated groups for countries, languages, and interests
- **Event Board**: Post and discover meetups or cultural events (optional bonus feature)

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + TailwindCSS + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (via Prisma ORM)
- **Authentication**: Supabase Auth
- **Realtime**: Socket.io
- **Hosting**: Frontend → Vercel, Backend → Render/Railway

## 📁 Project Structure

```
find-me/
├── frontend/          # React + Tailwind client
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── lib/          # Utilities and helpers
│   │   ├── hooks/        # Custom React hooks
│   │   └── types/        # TypeScript type definitions
│   └── package.json
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── routes/       # API route handlers
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/   # Express middleware
│   │   ├── services/     # Service layer
│   │   └── utils/        # Utility functions
│   └── package.json
├── prisma/            # Prisma schema and migrations
│   └── schema.prisma
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database (local or cloud)
- Supabase account (for authentication)

### 1. Database Setup

1. Create a PostgreSQL database (locally or on a cloud provider like Supabase, Railway, or Render)
2. Copy the connection string

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your DATABASE_URL, SUPABASE credentials, etc.

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Seed the database with sample data
npm run prisma:seed

# Start the development server
npm run dev
```

The backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Authentication → Settings
3. Enable email authentication
4. Add email domain restrictions (e.g., `@drexel.edu`) if needed
5. Copy your project URL and anon key to `.env` files

## 📝 Environment Variables

### Backend (.env)

```env
PORT=3001
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/campus_connect?schema=public"
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_key
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SOCKET_URL=http://localhost:3001
```

## 🗄️ Database Schema

The Prisma schema includes the following models:

- **User**: User profiles with country, languages, university, etc.
- **FriendRequest**: Friend request management
- **ChatRoom**: Chat rooms (direct or community)
- **ChatMessage**: Individual chat messages
- **Community**: Auto-generated community circles
- **CommunityMember**: User-community relationships
- **Event**: Cultural events and meetups
- **EventParticipant**: Event participation tracking

## 📚 Available Scripts

### Backend

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)
- `npm run prisma:seed` - Seed database with sample data

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🧪 Development Workflow

1. Start PostgreSQL database
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm run dev`
4. Open `http://localhost:5173` in your browser

## 🚢 Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables
4. Deploy

### Backend (Render/Railway)

1. Connect your GitHub repository
2. Set environment variables
3. Set build command: `npm install && npm run build`
4. Set start command: `npm start`
5. Deploy

## 📖 Next Steps

After setting up the base structure:

1. ✅ Complete folder structure and base setup
2. ⏳ Create Prisma schema (✅ Done)
3. ⏳ Build backend API routes with Express
4. ⏳ Build frontend pages with React and Tailwind
5. ⏳ Add Supabase authentication and integrate endpoints
6. ⏳ Implement Socket.io chat and matching algorithm
7. ⏳ Test locally, seed sample users, and show working UI

## 🤝 Contributing

This is a project template. Feel free to extend it with additional features!

## 📄 License

MIT
