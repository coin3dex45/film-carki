# Film Çarkı - AI Coding Instructions

## Project Overview
Film Çarkı is a Turkish movie/TV show recommendation app with a spinning wheel interface. Users can filter recommendations and get random suggestions from TMDB API. The project includes social features, group wheels, and user authentication.

## Architecture & Key Patterns

### State Management Pattern
- **Custom hooks**: Use composition pattern with `useMovieWheelState` combining multiple focused hooks
- **Services layer**: Separate API logic in `/src/services/` - never inline API calls in components
- **Example**: `useSpinLogic.ts` + `useFilterLogic.ts` → `useMovieWheelState.ts`

### TMDB API Integration
- **API key check**: Always use `isApiConfigured` from `MovieService` before making calls
- **Error handling**: Wrap TMDB calls with Turkish error messages in try/catch
- **Language**: All TMDB requests use `language: 'tr-TR'` parameter
- **Key files**: `src/services/movieService.ts`, `src/types/movie.ts`

### Database & Authentication
- **Prisma**: SQLite with comprehensive social schema in `prisma/schema.prisma`
- **NextAuth**: Credentials provider with JWT strategy, custom user properties
- **User tracking**: All spins saved to DB with filters, ratings, and metadata
- **Protected routes**: Use `middleware.ts` for `/social/*` and `/groups/*` paths

### Theme System
- **Dynamic themes**: Context-based with predefined color schemes in `src/lib/themes.ts`
- **Pattern**: Always use `const { theme } = useTheme()` and `theme.colors.background.card`
- **Storage**: Themes persist to localStorage with smooth transitions

### Component Patterns
- **Glass morphism**: Use `GlassCard` wrapper for consistent styling
- **Framer Motion**: All animations through motion components, especially wheel spinning
- **Turkish UI**: All user-facing text in Turkish, use descriptive console.log messages

## Development Workflows

### Running the App
```bash
npm run dev          # Development with Turbopack
npm run build        # Production build with Turbopack
```

### Database Operations
```bash
npx prisma generate  # Generate client after schema changes
npx prisma db push   # Push schema changes to SQLite
npx prisma studio    # Open database browser
```

### Environment Setup
Required variables in `.env.local`:
```
NEXT_PUBLIC_TMDB_API_KEY=your_key_here
NEXT_PUBLIC_TMDB_BASE_URL=https://api.themoviedb.org/3
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET=your_secret_here
NEXTAUTH_URL=http://localhost:3000
```

## File Structure Conventions

### New Modular Architecture (2025)
The project uses a feature-first, modular architecture optimized for AI code analysis:

```
src/
├── core/                          # Application core
│   ├── auth/                      # Authentication system
│   ├── config/                    # App configuration & themes
│   ├── database/                  # Prisma client & models
│   └── types/                     # Global type definitions
│
├── features/                      # Feature-based modules
│   ├── movie/                     # Movie-related functionality
│   │   ├── components/
│   │   │   ├── cards/            # Movie display components
│   │   │   ├── filters/          # Filter UI components
│   │   │   └── modals/           # Movie modals
│   │   ├── hooks/                # Movie-specific hooks
│   │   └── services/             # Movie API services
│   ├── wheel/                     # Wheel spinning functionality
│   │   ├── components/           # Wheel UI & animations
│   │   ├── hooks/                # Spin logic hooks
│   │   └── services/             # Sound & animation services
│   ├── social/                    # Social features
│   │   ├── components/           # Social UI components
│   │   ├── hooks/                # Social interaction hooks
│   │   └── services/             # Friends, posts APIs
│   ├── profile/                   # User profile system
│   │   ├── components/
│   │   │   ├── settings/         # Profile settings
│   │   │   ├── avatar/           # Avatar management
│   │   │   ├── preferences/      # User preferences
│   │   │   └── activity/         # Activity tracking
│   │   ├── hooks/                # Profile management hooks
│   │   ├── services/             # Profile API services
│   │   ├── types/                # Profile type definitions
│   │   └── utils/                # Profile utilities
│   ├── notifications/             # Notification system
│   └── stats/                     # Statistics & analytics
│
├── shared/                        # Shared across features
│   ├── components/
│   │   ├── ui/                   # Reusable UI primitives
│   │   ├── layout/               # Layout components
│   │   ├── navigation/           # Navigation components
│   │   ├── forms/                # Form components
│   │   └── modals/               # Generic modals
│   ├── hooks/                    # Generic hooks
│   ├── utils/                    # Utility functions
│   └── constants/                # App constants
│
├── app/                          # Next.js App Router
│   ├── api/                      # API routes organized by feature
│   └── (route-groups)/           # Page routes
│
└── middleware.ts                 # Next.js middleware
```

### Import Patterns
- **Barrel exports**: Each module has index.ts for clean imports
- **Feature imports**: `import { MovieCard } from '@/features/movie'`
- **Shared imports**: `import { GlassCard } from '@/shared/components'`
- **Core imports**: `import { authOptions } from '@/core/auth'`

### Component Organization Rules
1. **Feature-specific components** go in their feature module
2. **Reusable UI components** go in `shared/components/ui/`
3. **Layout components** go in `shared/components/layout/`
4. **Feature services** stay within their feature boundaries

### API Route Patterns
- `/app/api/auth/` - NextAuth endpoints
- `/app/api/[resource]/` - RESTful resource endpoints
- `/app/api/[resource]/[id]/` - Specific resource operations

### Hook Patterns
- `use[Feature]State` - State management hooks within features
- `use[Feature]Logic` - Business logic hooks within features  
- **Shared hooks**: General purpose hooks in `shared/hooks/`
- **Feature hooks**: Feature-specific hooks in `features/[name]/hooks/`
- Always combine multiple concerns in main hooks

## New Development Guidelines

### Adding New Features
1. Create feature directory in `src/features/[feature-name]/`
2. Set up standard subdirectories: `components/`, `hooks/`, `services/`
3. Add barrel export files (index.ts) at each level
4. Update main `features/index.ts` to include new feature

### Profile Feature Structure
The profile feature follows the standard pattern:
- `profile/components/settings/` - Profile configuration UI
- `profile/components/avatar/` - Avatar upload/display
- `profile/components/preferences/` - User preference management
- `profile/components/activity/` - Activity feed & history
- `profile/hooks/` - Profile-specific state management
- `profile/services/` - Profile API calls
- `profile/types/` - Profile-related type definitions
- `profile/utils/` - Profile utility functions

## Critical Integration Points

### Sound System
- **WheelSoundService**: Handles spin/winner sounds with graceful fallbacks
- **Pattern**: Always wrap in try/catch, log errors as "(normal)"

### Movie Data Flow
1. User sets filters → State update
2. Spin action → `MovieService.getRandomSuggestion()`
3. Result → Save to DB (if authenticated) + UI update
4. Auto-scroll to result after animation

### Social Features
- **Posts/Likes/Comments**: Full social graph in Prisma schema
- **Follow system**: Includes pending approval flow
- **Groups**: Collaborative wheel sessions with voting

## Common Pitfalls

1. **TMDB Rate Limits**: Always implement loading states and error boundaries
2. **Turkish Content**: TMDB may have limited Turkish translations - handle gracefully
3. **Wheel Animation**: Coordinate 3-second spin duration with sound effects
4. **Session State**: User authentication affects data persistence and social features
5. **Mobile Responsive**: Use `useIsMobile` hook for conditional rendering

## Testing Patterns
- Test TMDB integration with API key validation
- Mock wheel spinning for deterministic tests
- Verify Turkish localization in error messages
- Test social features with multiple user sessions

When implementing new features, follow the service → hook → component pattern and maintain Turkish UI consistency throughout.
