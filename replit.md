# Spino Math Drop

## Overview

Spino Math Drop is an educational math game where players control a Spinosaurus dinosaur to catch falling numbers and complete addition/subtraction problems. The game features progressive difficulty, a lives system, high score tracking, and bilingual support (Japanese/English). Built as a full-stack TypeScript application with a React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, React useState for local game state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for game animations and UI transitions
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: REST endpoints defined in shared/routes.ts with Zod validation
- **Authentication**: Replit Auth integration using OpenID Connect and Passport.js
- **Session Management**: PostgreSQL-backed sessions via connect-pg-simple

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: shared/schema.ts contains all table definitions
- **Tables**: 
  - `scores` - Player high scores with playerName, score, and timestamp
  - `users` - User accounts for Replit Auth
  - `sessions` - Session storage for authentication

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components (shadcn + game-specific)
    pages/        # Route pages (Game, not-found)
    hooks/        # Custom React hooks
    utils/        # Sound effects, speech utilities
    lib/          # Query client, utilities
server/           # Express backend
  replit_integrations/  # Replit Auth setup
shared/           # Shared types, schemas, routes
  models/         # Database models (auth)
  schema.ts       # Drizzle table definitions
  routes.ts       # API route definitions with Zod
```

### Key Design Patterns
- **Shared API Contracts**: API routes defined once in shared/routes.ts with Zod schemas for type-safe client-server communication
- **Component Library**: shadcn/ui components customized with playful dinosaur theme colors
- **Game Loop**: RequestAnimationFrame-based game loop in Game.tsx managing falling items, collision detection, and scoring

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via DATABASE_URL environment variable
- **Drizzle ORM**: Type-safe database queries and schema management
- **drizzle-kit**: Database migration tool (run with `npm run db:push`)

### Authentication
- **Replit Auth**: OpenID Connect authentication via Replit platform
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Frontend Libraries
- **@tanstack/react-query**: Data fetching and caching
- **framer-motion**: Animation library for game effects
- **canvas-confetti**: Celebration effects for achievements
- **lucide-react**: Icon library
- **@radix-ui/***: Headless UI primitives for shadcn components

### Build & Development
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `ISSUER_URL`: Replit OIDC issuer (defaults to https://replit.com/oidc)
- `REPL_ID`: Replit environment identifier