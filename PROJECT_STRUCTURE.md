# Campus Connect - Project Structure

## 📁 Complete Folder Structure

```
find-me/
├── frontend/                    # React + TailwindCSS + Vite
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components (login, signup, profile, etc.)
│   │   ├── lib/                 # Utilities and helpers
│   │   │   └── supabase.ts       # Supabase client setup
│   │   ├── hooks/               # Custom React hooks
│   │   ├── types/               # TypeScript type definitions
│   │   │   └── index.ts         # Shared types (User, FriendRequest, etc.)
│   │   ├── App.tsx              # Main app component with routing
│   │   ├── main.tsx             # React entry point
│   │   └── index.css            # TailwindCSS imports
│   ├── public/                  # Static assets
│   ├── .env.example             # Frontend environment variables template
│   ├── .gitignore
│   ├── index.html
│   ├── package.json             # Frontend dependencies
│   ├── postcss.config.js        # PostCSS config for Tailwind
│   ├── tailwind.config.js       # TailwindCSS configuration
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts           # Vite configuration
│
├── backend/                     # Node.js + Express API
│   ├── src/
│   │   ├── routes/              # API route handlers
│   │   ├── controllers/         # Business logic controllers
│   │   ├── middleware/          # Express middleware (auth, validation)
│   │   ├── services/            # Service layer (matching, community generation)
│   │   ├── utils/               # Utility functions
│   │   ├── lib/
│   │   │   └── prisma.ts        # Prisma client singleton
│   │   ├── types/
│   │   │   └── index.ts         # TypeScript types (AuthRequest, etc.)
│   │   └── index.ts             # Express server entry point
│   ├── prisma/
│   │   ├── schema.prisma        # Prisma database schema
│   │   └── seed.ts              # Database seeding script
│   ├── .env.example             # Backend environment variables template
│   ├── .gitignore
│   ├── package.json             # Backend dependencies
│   └── tsconfig.json            # TypeScript configuration
│
├── README.md                    # Main project documentation
├── SETUP.md                     # Quick setup guide
└── PROJECT_STRUCTURE.md         # This file
```

## 🗄️ Database Schema Overview

### Models Created:

1. **User** - User profiles with:
   - Basic info (name, email, country, university)
   - Languages, hobbies, major, high school
   - Profile picture and bio
   - Relations to friends, messages, communities, events

2. **FriendRequest** - Friend request management:
   - Sender/receiver relationships
   - Status (pending, accepted, rejected)

3. **ChatRoom** - Chat rooms:
   - Direct messages (1-on-1)
   - Community chats (group)

4. **ChatMessage** - Individual messages:
   - Linked to chat rooms and senders
   - Timestamps for ordering

5. **Community** - Auto-generated circles:
   - Type: country, language, or interest
   - Unique by type+value combination

6. **CommunityMember** - User-community relationships

7. **Event** - Cultural events and meetups:
   - Title, description, location, date
   - Creator and participants

8. **EventParticipant** - Event participation tracking

## 📦 Key Dependencies

### Frontend:
- `react` + `react-dom` - UI framework
- `react-router-dom` - Routing
- `@supabase/supabase-js` - Authentication
- `socket.io-client` - Real-time chat
- `tailwindcss` - Styling
- `zod` - Validation

### Backend:
- `express` - Web framework
- `@prisma/client` - Database ORM
- `@supabase/supabase-js` - Auth verification
- `socket.io` - Real-time communication
- `cors` - CORS middleware
- `zod` - Schema validation

## 🚀 Next Steps

1. ✅ **Step 1**: Folder structure and base setup (COMPLETE)
2. ✅ **Step 2**: Prisma schema (COMPLETE)
3. ⏳ **Step 3**: Build backend API routes
4. ⏳ **Step 4**: Build frontend pages
5. ⏳ **Step 5**: Add Supabase authentication
6. ⏳ **Step 6**: Implement Socket.io chat
7. ⏳ **Step 7**: Test and seed data

## 📝 Environment Variables Needed

See `.env.example` files in:
- `backend/.env.example`
- `frontend/.env.example`

## 🔧 Setup Commands

```bash
# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed  # Optional

# Frontend setup
cd frontend
npm install
cp .env.example .env
# Edit .env with your credentials
```

## 🎯 API Endpoints (To Be Built)

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update profile
- `GET /api/users/matches` - Get matching users
- `POST /api/friends/request` - Send friend request
- `GET /api/friends/requests` - Get friend requests
- `PUT /api/friends/requests/:id` - Accept/reject request
- `GET /api/chat/rooms` - Get chat rooms
- `GET /api/chat/rooms/:id/messages` - Get messages
- `GET /api/communities` - Get communities
- `POST /api/communities/:id/join` - Join community
- `GET /api/events` - Get events
- `POST /api/events` - Create event

