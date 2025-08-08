import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateInitialStory, continueStory, generateEnding } from "./services/openai";
import { gameConfigSchema, decisionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create new adventure
  app.post("/api/adventures", async (req, res) => {
    try {
      const { adventureType, config } = req.body;
      
      // Validate adventure type
      const validTypes = ["treasure", "space", "fantasy", "horror"];
      if (!validTypes.includes(adventureType)) {
        return res.status(400).json({ error: "Invalid adventure type" });
      }
      
      // Validate config
      const validatedConfig = gameConfigSchema.parse(config);
      
      // Generate initial story with AI
      const initialState = await generateInitialStory(adventureType, validatedConfig);
      
      // Save game state
      const gameState = await storage.createGameState({
        userId: null, // Anonymous for now
        adventureType,
        config: validatedConfig,
        currentState: initialState,
        decisions: [],
        score: initialState.character.score,
        isCompleted: 0,
      });
      
      res.json({ gameId: gameState.id, initialState });
    } catch (error) {
      console.error("Error creating adventure:", error);
      res.status(500).json({ error: "Failed to create adventure" });
    }
  });
  
  // Make decision and continue story
  app.post("/api/adventures/:gameId/decisions", async (req, res) => {
    try {
      const { gameId } = req.params;
      const { decision } = req.body;
      
      // Validate decision
      const validatedDecision = decisionSchema.parse(decision);
      
      // Get current game state
      const gameState = await storage.getGameState(gameId);
      if (!gameState) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const currentState = gameState.currentState as any;
      const config = gameState.config as any;
      
      // Check if game is completed
      if (currentState.chapter >= currentState.totalChapters) {
        // Generate ending
        const ending = await generateEnding(
          gameState.adventureType as any,
          currentState,
          [...(gameState.decisions as any[]), validatedDecision]
        );
        
        // Mark game as completed
        await storage.updateGameState(gameId, {
          isCompleted: 1,
          decisions: [...(gameState.decisions as any[]), validatedDecision],
        });
        
        return res.json({ ending, isCompleted: true });
      }
      
      // Continue story with AI
      const newState = await continueStory(
        gameState.adventureType as any,
        currentState,
        validatedDecision,
        config
      );
      
      // Update game state
      const updatedGameState = await storage.updateGameState(gameId, {
        currentState: newState,
        decisions: [...(gameState.decisions as any[]), validatedDecision],
        score: newState.character.score,
      });
      
      res.json({ newState, isCompleted: false });
    } catch (error) {
      console.error("Error processing decision:", error);
      res.status(500).json({ error: "Failed to process decision" });
    }
  });
  
  // Get game state
  app.get("/api/adventures/:gameId", async (req, res) => {
    try {
      const { gameId } = req.params;
      const gameState = await storage.getGameState(gameId);
      
      if (!gameState) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      res.json(gameState);
    } catch (error) {
      console.error("Error fetching game state:", error);
      res.status(500).json({ error: "Failed to fetch game state" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
