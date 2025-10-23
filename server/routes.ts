import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchAllMatches, fetchMatchesBySport, fetchTopScorers, fetchTeamDetails, fetchTeamMatches } from "./api-sports";
import { SportType } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all matches grouped by sport
  app.get("/api/matches", async (req, res) => {
    try {
      const matches = await fetchAllMatches();
      res.json(matches);
    } catch (error) {
      console.error("Error fetching matches:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch matches";
      res.status(500).json({ error: errorMessage });
    }
  });

  // Get matches for a specific sport
  app.get("/api/matches/:sport", async (req, res) => {
    try {
      const sport = req.params.sport as SportType;
      const validSports = ["football", "cricket", "basketball", "f1", "tennis", "chess"];
      
      if (!validSports.includes(sport)) {
        return res.status(400).json({ error: "Invalid sport" });
      }
      
      const matches = await fetchMatchesBySport(sport);
      res.json(matches);
    } catch (error) {
      console.error(`Error fetching ${req.params.sport} matches:`, error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch matches";
      res.status(500).json({ error: errorMessage });
    }
  });

  // Get top scorers for a competition
  app.get("/api/football/scorers/:competitionCode", async (req, res) => {
    try {
      const { competitionCode } = req.params;
      const scorers = await fetchTopScorers(competitionCode);
      
      if (!scorers) {
        return res.status(404).json({ error: "Top scorers not found for this competition" });
      }
      
      res.json(scorers);
    } catch (error) {
      console.error(`Error fetching top scorers for ${req.params.competitionCode}:`, error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch top scorers";
      res.status(500).json({ error: errorMessage });
    }
  });

  // Get team details
  app.get("/api/football/team/:teamId", async (req, res) => {
    try {
      const teamId = parseInt(req.params.teamId);
      
      if (isNaN(teamId)) {
        return res.status(400).json({ error: "Invalid team ID" });
      }
      
      const team = await fetchTeamDetails(teamId);
      
      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      
      res.json(team);
    } catch (error) {
      console.error(`Error fetching team ${req.params.teamId}:`, error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch team details";
      res.status(500).json({ error: errorMessage });
    }
  });

  // Get team matches
  app.get("/api/football/team/:teamId/matches", async (req, res) => {
    try {
      const teamId = parseInt(req.params.teamId);
      
      if (isNaN(teamId)) {
        return res.status(400).json({ error: "Invalid team ID" });
      }
      
      const matches = await fetchTeamMatches(teamId);
      res.json(matches);
    } catch (error) {
      console.error(`Error fetching matches for team ${req.params.teamId}:`, error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch team matches";
      res.status(500).json({ error: errorMessage });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
