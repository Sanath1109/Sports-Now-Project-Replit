# Score Now - Live Sports Scores Application

## Overview

Score Now is a real-time sports score tracking application that aggregates and displays live match data across multiple sports (Football, Cricket, Basketball, F1, Tennis, and Chess). The application is designed as an information-dense utility following Material Design principles and best practices from established sports apps like ESPN, FlashScore, and FotMob. It prioritizes rapid data scanning, live updates, and clear visual hierarchy to help users quickly find and track their favorite sports matches.

**Current Status**: MVP Complete with Multi-Sport Integration + League Grouping ✅
- **Live data from API-Sports**: Football, Basketball, and F1 (when races scheduled)
- **League-grouped Football view**: Matches organized by competition with collapsible sections
- Real-time score updates with 30-second auto-refresh
- Complete UI with sport tabs, filters, and match cards
- Theme toggle (dark/light mode)
- Responsive design for all devices
- Graceful fallback to sample data when APIs return no results

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server, providing fast HMR and optimized production builds
- **Wouter** for lightweight client-side routing (alternative to React Router)

**UI Component System**
- **shadcn/ui** component library built on Radix UI primitives
- Components follow the "New York" style variant with custom styling
- **Tailwind CSS** for utility-first styling with extensive customization via CSS variables
- Design system supports both light and dark modes with dark mode as primary

**State Management & Data Fetching**
- **TanStack Query (React Query)** for server state management
  - Auto-refresh interval of 30 seconds for live match data
  - Centralized query client configuration with custom fetch logic
  - Disabled refetch on window focus and infinite stale time by default
- No global client state management - relying on React Query's cache and local component state

**Styling Approach**
- Custom CSS variables defined in `index.css` for theming
- Sport-specific color coding (Football: blue, Cricket: teal, Basketball: orange, F1: red, Tennis: green, Chess: purple)
- Hierarchical elevation system using `hover-elevate` and `active-elevate` utilities
- Tabular numbers for score alignment

### Backend Architecture

**Runtime & Server Framework**
- **Node.js** with TypeScript (ESM modules)
- **Express.js** for HTTP server and API routing
- Development uses `tsx` for TypeScript execution; production uses compiled JavaScript

**API Structure**
- RESTful API with two main endpoints:
  - `GET /api/matches` - Returns all matches grouped by sport
  - `GET /api/matches/:sport` - Returns matches filtered by specific sport
- API responses follow the `Match` interface defined in shared schema
- Custom middleware for request logging and error handling

**Development Tools**
- Custom Vite middleware integration for SSR in development
- Replit-specific plugins for development banner, error overlay, and cartographer (in development mode only)
- Separate build processes for client (Vite) and server (esbuild)

### Data Storage Solutions

**Current Implementation**
- **In-Memory Storage** via `MemStorage` class for user data
- Simple Map-based storage for development/prototyping
- Interface-based design (`IStorage`) allows for easy swap to database implementation

**Database Configuration (Prepared)**
- **Drizzle ORM** configured for PostgreSQL
- **Neon Database** serverless driver (`@neondatabase/serverless`)
- Schema defined in `shared/schema.ts` with Zod validation
- Users table schema prepared with UUID primary keys
- Migration setup configured via `drizzle.config.ts`

**Data Models**
- `User`: id, username, password (defined but not actively used)
- `Match`: Represents sports matches with status, scores, teams, league, and country info
  - Key fields: `league` (competition name), `country` (location), `homeTeam`, `awayTeam`, `homeScore`, `awayScore`, `status`, `time`, `date`
  - `date` field: Formatted date string (e.g., "Oct 12, 2025") displayed alongside time
  - Separate league and country fields enable league-based grouping
- TypeScript interfaces shared between client and server via `shared/schema.ts`

### External Dependencies

**Third-Party Sports Data APIs**
- **Football-Data.org** - ACTIVE for Football ⚽
  - API key configured via `FOOTBALL_DATA_API_KEY` environment variable (required)
  - Base URL: `https://api.football-data.org/v4`
  - Authentication: Uses `X-Auth-Token` header
  - **Season-based fetching**: Fetches ALL matches from 2025-26 season (not just today's matches)
  - **Competitions covered**: Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, Championship, Eredivisie, Primeira Liga, Campeonato Brasileiro Série A
  - **Total matches**: ~3,485 matches across 10 major competitions
  - **Caching**: 5-minute in-memory cache to avoid hitting rate limit
  - Status mapping: IN_PLAY/PAUSED → live, FINISHED/AWARDED → finished, all others → upcoming
  - Request limit: 10 requests/minute (free tier)
  - Better analysis capabilities: Standings, top scorers, detailed match stats available

- **API-Sports** - ACTIVE for Basketball and F1 🏀🏎️
  - API key configured via `API_SPORTS_KEY` environment variable (required)
  - Authentication: Uses `x-apisports-key` header
  - **Active Integrations:**
    - **Basketball** (v1.basketball.api-sports.io): Real-time games from NBA, international leagues (115+ competitions)
    - **F1** (v1.formula-1.api-sports.io): Race schedules, live timing when races are active
  - Status mapping from API-specific codes to normalized "live", "upcoming", "finished" states
  
- **Error Handling**: All APIs gracefully degrade to sample data when API fails or returns no results
- **Cricket, Tennis, Chess**: Using sample data (no API integration yet)

**API Endpoints**
- `GET /api/matches` - Returns all matches grouped by sport type
- `GET /api/matches/:sport` - Returns matches for a specific sport
- Both endpoints return 500 with error message on API failures

**UI Component Libraries**
- **Radix UI** - Headless, accessible component primitives (accordion, dialog, dropdown, popover, tabs, toast, etc.)
- **Lucide React** - Icon library for consistent iconography
- **cmdk** - Command menu component
- **date-fns** - Date manipulation and formatting
- **embla-carousel-react** - Carousel/slider functionality
- **react-day-picker** - Calendar date picker
- **vaul** - Drawer component primitive

**Form & Validation**
- **React Hook Form** - Form state management
- **@hookform/resolvers** - Validation resolver integration
- **Zod** - Schema validation library
- **drizzle-zod** - Integration between Drizzle ORM and Zod schemas

**Styling & Utilities**
- **class-variance-authority** - CVA for variant-based component styling
- **clsx** & **tailwind-merge** - Class name merging utilities
- **Inter font** (Google Fonts) - Primary typeface for clean, legible UI

**Session Management (Prepared)**
- **connect-pg-simple** - PostgreSQL session store for Express (configured but not actively used)

### Design Philosophy

The application follows a hybrid design approach combining Material Design with sports app best practices:

1. **Data-First Hierarchy**: Scores and match information take precedence over decorative elements
2. **Live Clarity**: Instant visual distinction between match states via color coding and badges
3. **Sport Identity**: Each sport maintains unique visual branding while fitting cohesive system
4. **Minimal Cognitive Load**: Quick scanning and information discovery optimized for speed
5. **Responsive Grid Layout**: Adaptive card-based layout for various screen sizes

## Implementation Notes

### Recent Changes (October 12, 2025)
- ✅ **Collapsed/Expanded League View with Date Display**
  - Added `date` field to Match schema (e.g., "Oct 12, 2025") displayed on all match cards
  - Implemented collapsed view showing exactly 5 next upcoming matches per league by default
  - Added "See All" / "Show Less" toggle button for each league to expand/collapse
  - Matches sorted intelligently: live first, then upcoming by date, then finished
  - Date and time displayed separately on match cards for better readability
  - All API integrations (Football, Basketball, F1, sample data) updated to include dates
  - Toggle only appears when league has more matches than collapsed view shows

- ✅ **Season-Based Football Data Fetching**
  - Changed from date-range fetching to season-based fetching using `/competitions/{code}/matches?season=2025`
  - Now fetching ALL 3,485 matches from entire 2025-26 season across 10 competitions
  - Implemented 5-minute in-memory cache to prevent rate limit issues (10 requests/minute)
  - First request: fetches from API (~1.8s), subsequent requests: cached (~20ms)
  - Leagues grouped view now shows complete season fixtures, not just today's matches
  
- ✅ **Switched Football to Football-Data.org API**
  - Migrated from API-Sports to football-data.org for better analysis capabilities
  - New API provides: league standings, top scorers, detailed match statistics
  - Improved status mapping: correctly handles POSTPONED, CANCELLED, SUSPENDED states
  - Better upcoming matches coverage with more comprehensive fixtures
  - 10 requests/minute limit (vs API-Sports 100/day) for more frequent updates
  - Basketball and F1 continue using API-Sports successfully

### Recent Changes (October 11, 2025)
- ✅ **League-Grouped Football View Implemented**
  - Updated Match schema to separate `league` and `country` fields (previously combined as `competition`)
  - Created LeagueGroupedMatches component for displaying matches grouped by league
  - Football page now shows collapsible accordion sections per league/competition
  - Leagues sorted by live match count (leagues with live matches appear first)
  - Each league section shows live count badge and total match count
  - Filters (All, Live, Upcoming, Finished) work seamlessly with league grouping
  - Other sports continue using flat list view
- ✅ **Basketball & F1 API Integration Complete**
  - Integrated Basketball API (v1.basketball.api-sports.io) with 115+ competitions
  - Integrated F1 API (v1.formula-1.api-sports.io) for race schedules and live timing
  - Implemented graceful fallback to sample data when APIs return no results
  - Basketball successfully fetching 20+ real games from NBA, international leagues
  - F1 gracefully shows sample data when no races scheduled
- ✅ Fixed API-Sports authentication header (changed from `x-rapidapi-key` to `x-apisports-key`)
- ✅ Improved error handling to surface API failures to frontend
- ✅ Removed silent error catching that masked configuration issues
- ✅ Added proper error propagation for missing API keys
- ✅ End-to-end testing completed successfully with Playwright

### Recent Changes (October 12, 2025) - Stats & Search Feature
- ✅ **Football Stats & Search Implementation**
  - Added Top Scorers section with league filter dropdown (PL, PD, BL1, SA, FL1, CL)
  - Displays top 20 scorers per league: player name, team, goals, assists
  - Team search functionality to find and view all matches for any team
  - Tabbed interface: Matches | Top Scorers | Search Teams
  - All features with proper loading states and error handling
  
- **Backend API Endpoints**:
  - `GET /api/football/scorers/:competitionCode` - Top scorers for a league (with retry logic)
  - `GET /api/football/team/:teamId` - Team details with squad
  - `GET /api/football/team/:teamId/matches` - All matches for a team
  - 5-minute caching on all endpoints to respect rate limits
  - Exponential backoff retry (1s, 2s) on 429 errors

- **API Budget Optimization**:
  - Match fetching reduced to 4 top leagues (PL, PD, BL1, SA) = 4 requests
  - Stats support for 6 leagues (PL, PD, BL1, SA, FL1, CL) = 6 requests
  - Total: 10 requests on initial load (exactly at free tier limit)
  - All 6 stat leagues work without rate limiting
  - Subsequent loads (< 5 min) use cache = 0 requests

- **Known Limitations**:
  - Free tier API: 10 requests/minute rate limit
  - Matches limited to 4 top leagues (Premier League, La Liga, Bundesliga, Serie A)
  - Stats available for 6 leagues (adds Ligue 1, Champions League)
  - Caching and retry logic ensure reliable operation within free tier constraints

### Next Phase Enhancements
- **Leverage Football-Data.org endpoints:**
  - Add league standings/table view (GET /competitions/{id}/standings)
  - Add match statistics and lineups (GET /matches/{id})
  - Add team profiles and squad info (GET /teams/{id})
- Apply league-grouped view and stats to other sports (Basketball, Cricket, etc.)
- Add Cricket API integration (API-Sports doesn't offer Cricket - need alternative like Sportmonks or Cricket.com)
- Add Tennis API integration (API-Sports doesn't offer Tennis - need alternative like Sportmonks Tennis)
- Add Chess API integration (Chess.com API or Lichess API)
- Implement user favorites and personalization
- Add push notifications for score updates
- Historical data and analytics features