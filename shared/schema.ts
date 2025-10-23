import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Match types for API responses
export type MatchStatus = "live" | "upcoming" | "finished";
export type SportType = "football" | "cricket" | "basketball" | "f1" | "tennis" | "chess";

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  status: MatchStatus;
  time: string;
  date: string;
  league: string;
  country: string;
  sport: SportType;
  minute?: string;
}

export const matchSchema = z.object({
  id: z.string(),
  homeTeam: z.string(),
  awayTeam: z.string(),
  homeScore: z.number().optional(),
  awayScore: z.number().optional(),
  status: z.enum(["live", "upcoming", "finished"]),
  time: z.string(),
  date: z.string(),
  league: z.string(),
  country: z.string(),
  sport: z.enum(["football", "cricket", "basketball", "f1", "tennis", "chess"]),
  minute: z.string().optional(),
});

export type MatchResponse = z.infer<typeof matchSchema>;

// Top Scorer types
export interface TopScorer {
  player: {
    id: number;
    name: string;
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    nationality?: string;
    position?: string;
  };
  team: {
    id: number;
    name: string;
    shortName?: string;
    crest?: string;
  };
  goals: number;
  assists?: number;
  penalties?: number;
}

export interface TopScorersResponse {
  competition: {
    id: number;
    name: string;
    code: string;
    emblem?: string;
  };
  season: {
    id: number;
    startDate: string;
    endDate: string;
    currentMatchday?: number;
  };
  scorers: TopScorer[];
}

// Team types
export interface Player {
  id: number;
  name: string;
  position?: string;
  dateOfBirth?: string;
  nationality?: string;
}

export interface Team {
  id: number;
  name: string;
  shortName?: string;
  tla?: string;
  crest?: string;
  address?: string;
  website?: string;
  founded?: number;
  clubColors?: string;
  venue?: string;
  squad?: Player[];
}

// Search result types
export interface TeamSearchResult {
  id: number;
  name: string;
  shortName?: string;
  crest?: string;
  area: string;
}

export interface PlayerSearchResult {
  id: number;
  name: string;
  position?: string;
  dateOfBirth?: string;
  nationality?: string;
  currentTeam?: {
    id: number;
    name: string;
    crest?: string;
  };
}

export type SearchResultType = 'team' | 'player';

export interface SearchResult {
  type: SearchResultType;
  data: TeamSearchResult | PlayerSearchResult;
}
