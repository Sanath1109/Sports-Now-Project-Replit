# Score Now - Design Guidelines

## Design Approach: Hybrid System (Material Design + Sports App Best Practices)

**Inspiration**: ESPN, FlashScore, FotMob - proven patterns for real-time sports data
**Rationale**: Information-dense utility app requiring quick data scanning, live updates, and multi-sport navigation

---

## Core Design Principles

1. **Data First**: Prioritize score visibility and information hierarchy over decorative elements
2. **Live Clarity**: Instant recognition of live vs upcoming vs finished matches
3. **Sport Identity**: Each sport maintains visual distinction while fitting cohesive system
4. **Speed**: Minimal cognitive load for finding desired information

---

## Color Palette

### Dark Mode (Primary)
- **Background Primary**: 220 13% 13% (deep blue-gray)
- **Background Secondary**: 220 13% 18% (elevated surfaces)
- **Background Tertiary**: 220 13% 22% (cards, interactive elements)

### Accent & Status Colors
- **Live Indicator**: 142 76% 36% (vibrant green)
- **Football**: 211 100% 50% (bright blue)
- **Cricket**: 168 76% 42% (teal)
- **Basketball**: 24 100% 50% (orange)
- **F1**: 0 84% 60% (racing red)
- **Tennis**: 142 71% 45% (green)
- **Chess**: 262 52% 47% (purple)

### Text & Borders
- **Text Primary**: 210 40% 98%
- **Text Secondary**: 215 20% 65%
- **Border Subtle**: 220 13% 25%
- **Border Emphasis**: 220 13% 35%

---

## Typography

**Fonts**: 
- Primary: Inter (Google Fonts) - clean, highly legible for data
- Numeric: Tabular numbers variant for score alignment

**Hierarchy**:
- **H1 (App Title)**: text-4xl font-bold (36px)
- **H2 (Section Headers)**: text-2xl font-semibold (24px)
- **H3 (Match Cards)**: text-lg font-semibold (18px)
- **Scores**: text-3xl font-bold tabular-nums (30px)
- **Body Text**: text-base (16px)
- **Small Labels**: text-sm text-secondary (14px)
- **Timestamps**: text-xs text-secondary (12px)

---

## Layout System

**Spacing Units**: Use Tailwind's 4, 8, 12, 16, 24 (p-1, p-2, p-3, p-4, p-6)
- Card padding: p-4 to p-6
- Section spacing: py-12 to py-16
- Component gaps: gap-4 to gap-6

**Container Strategy**:
- Max width: max-w-7xl (1280px)
- Responsive grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for match cards
- Full-width navigation and header

---

## Component Library

### Navigation Bar
- Fixed top position with backdrop blur
- Logo + Sport tabs (horizontal scroll on mobile)
- Active sport indicated with accent color underline
- Quick stats summary (total live matches count)

### Hero Section
- **NO large hero image** - this is a utility app
- Compact header with app branding
- Prominent "Live Now" section showing count of active matches
- Quick filter chips for match status (All, Live, Upcoming, Finished)

### Match Cards
**Layout**: Horizontal split design
- Left: Home team name + logo
- Center: Score + match status indicator
- Right: Away team name + logo
- Bottom: Match time/minute, competition name

**Live Match Treatment**:
- Pulsing green dot indicator
- Bold scores with slight glow effect
- "LIVE" badge in sport accent color
- Match minute in prominent position

**Upcoming Matches**:
- Muted text colors
- Start time instead of score
- Countdown timer for matches starting within 1 hour

**Finished Matches**:
- Reduced opacity (60%)
- "FT" (Full Time) badge
- Final score in normal weight

### Sport-Specific Views
- Tab navigation for sport selection
- Sport icon + name in accent color
- Competition/League grouping with collapsible sections
- Today's date prominently displayed
- Fixture density: Compact list view with clear separators

### Live Indicator System
- Pulsing animation (2s duration, subtle)
- Green circular badge with "LIVE" text
- Match minute updates in real-time
- Score changes highlighted briefly (300ms flash)

### Data Display Patterns
**Tables**: Use for standings, statistics
- Striped rows for scanability
- Sticky headers on scroll
- Responsive: Horizontal scroll on mobile with fixed first column

**Stats Cards**: Show team/player analytics
- Icon + Label + Value format
- Horizontal bar charts for comparative stats
- Sport accent color for active team

### Empty States
- Centered icon + message
- "No live matches right now" with next match time
- CTA to explore other sports or upcoming fixtures

---

## Responsive Behavior

**Mobile** (< 768px):
- Single column match cards
- Horizontal scrolling sport tabs
- Stacked team layout for match cards
- Bottom navigation for sport switching

**Tablet** (768px - 1024px):
- 2-column match grid
- Visible sport tabs without scrolling
- Side-by-side team layout maintained

**Desktop** (> 1024px):
- 3-column match grid for maximum density
- Sidebar navigation option for sport selection
- Wider cards with expanded match details

---

## Animations

**Minimal & Purposeful**:
- Live indicator pulse: 2s infinite
- Score update flash: 300ms highlight fade
- Tab transitions: 200ms ease
- Card hover: subtle lift (2px translate-y)
- NO scroll-triggered animations
- NO complex page transitions

---

## Images

**NO hero image** - This is a data-first application

**Sport Icons**:
- Use Font Awesome sports icons (CDN)
- Display in sport accent colors
- 24px standard size, 32px in headers

**Team Logos** (via API):
- 40px × 40px in match cards
- 64px × 64px in detailed views
- Circular clipping with subtle border
- Fallback: Team initials in colored circle

**Illustrations** (if needed):
- Empty state graphics only
- Minimal line-art style
- Sport accent colors

---

## Accessibility

- WCAG AA contrast ratios maintained
- Focus indicators on all interactive elements (2px accent color ring)
- Live region announcements for score updates (screen readers)
- Keyboard navigation through tabs and matches
- Touch targets minimum 44px × 44px

---

## Key UX Patterns

1. **Auto-Refresh**: Visual indicator when data updates (subtle toast notification)
2. **Match Filtering**: Quick toggle chips remain visible at top
3. **Sport Switching**: One tap/click access to any sport
4. **Match Details**: Tap card to expand with full statistics
5. **Favorite Teams**: Star icon to follow specific teams (future phase)
6. **Time Zones**: Display all times in user's local timezone

---

**Design Philosophy**: Clean, fast, functional - every element serves the core purpose of delivering live scores efficiently.