# Interactive Adventure Game

## Overview

This is an AI-powered interactive adventure game application that allows users to create and play "Choose Your Own Adventure" style stories. The system generates dynamic narratives using OpenAI's GPT models, where players make decisions that influence the story progression. The application supports multiple adventure themes (treasure hunting, space exploration, fantasy, and horror) with customizable difficulty levels and character types.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React and TypeScript, using modern patterns and libraries:

- **Component Architecture**: Functional components with hooks for state management
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (@tanstack/react-query) for server state and local React state for UI
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **Build System**: Vite for fast development and optimized production builds

### Backend Architecture
Express.js server with TypeScript providing RESTful API endpoints:

- **Framework**: Express.js with middleware for JSON parsing and logging
- **Storage Layer**: Abstracted storage interface with in-memory implementation (MemStorage class)
- **API Design**: RESTful endpoints for adventure creation and decision processing
- **AI Integration**: OpenAI GPT-4o integration for story generation and continuation

### Data Layer
The application uses Drizzle ORM with PostgreSQL schema definitions:

- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Defined game states, user data, and adventure configurations
- **Migrations**: Drizzle Kit for schema management and database migrations

### Game Logic Architecture
The core game mechanics are built around a story state system:

- **Story States**: JSON objects containing chapter content, character stats, and available decisions
- **Decision Processing**: Server-side logic that processes player choices and generates new story states
- **Adventure Types**: Four distinct themes with customized prompts and narrative styles
- **Character System**: Stats tracking (health, score, items) that influence story progression

### Authentication and Session Management
Currently implements anonymous gameplay with provisions for user accounts:

- **Session Storage**: Connect-pg-simple for PostgreSQL-backed sessions
- **User Management**: Database schema supports user accounts (currently unused)
- **Game State Persistence**: Adventure progress saved per session/user

### AI Story Generation
OpenAI integration powers the narrative generation:

- **Model**: GPT-4o for high-quality story generation
- **Prompt Engineering**: Specialized prompts for different adventure types
- **Response Format**: Structured JSON responses with story content and decision options
- **Context Preservation**: Adventure history and character state maintained across interactions

### Development and Build System
Modern development workflow with TypeScript throughout:

- **Monorepo Structure**: Shared types and schemas between client and server
- **Hot Reloading**: Vite dev server with HMR for frontend development
- **Type Safety**: Full TypeScript coverage with strict configuration
- **Path Aliases**: Configured aliases for clean imports (@/, @shared/, etc.)

## External Dependencies

### Database and Storage
- **Neon Database**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: Type-safe database operations and schema management
- **Connect PG Simple**: PostgreSQL session store for Express sessions

### AI and Content Generation
- **OpenAI API**: GPT-4o model for story generation and narrative continuation
- **Structured AI Responses**: JSON-formatted responses for consistent game state management

### Frontend Libraries
- **React Query**: Server state management and API caching
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Wouter**: Lightweight routing solution for React

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety and development experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind integration

### UI and Styling
- **Shadcn/ui**: Pre-built component library based on Radix UI
- **Lucide Icons**: Icon library for UI elements
- **Google Fonts**: Custom typography (Inter, Creepster, Orbitron, Cinzel)
- **Font Awesome**: Additional icon support

### Utilities and Validation
- **Zod**: Schema validation for API requests and responses
- **Class Variance Authority**: Utility for component variant styling
- **CLSX**: Conditional className utility
- **Date-fns**: Date manipulation and formatting