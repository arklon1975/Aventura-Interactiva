import { type User, type InsertUser, type GameState, type InsertGameState } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getGameState(id: string): Promise<GameState | undefined>;
  createGameState(gameState: InsertGameState): Promise<GameState>;
  updateGameState(id: string, updates: Partial<GameState>): Promise<GameState>;
  getGameStatesByUser(userId?: string): Promise<GameState[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private gameStates: Map<string, GameState>;

  constructor() {
    this.users = new Map();
    this.gameStates = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getGameState(id: string): Promise<GameState | undefined> {
    return this.gameStates.get(id);
  }

  async createGameState(insertGameState: InsertGameState): Promise<GameState> {
    const id = randomUUID();
    const now = new Date();
    const gameState: GameState = {
      ...insertGameState,
      id,
      createdAt: now,
      updatedAt: now,
      decisions: insertGameState.decisions || [],
      score: insertGameState.score || 0,
      isCompleted: insertGameState.isCompleted || 0,
      userId: insertGameState.userId || null,
    };
    this.gameStates.set(id, gameState);
    return gameState;
  }

  async updateGameState(id: string, updates: Partial<GameState>): Promise<GameState> {
    const existing = this.gameStates.get(id);
    if (!existing) {
      throw new Error("Game state not found");
    }
    
    const updated: GameState = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.gameStates.set(id, updated);
    return updated;
  }

  async getGameStatesByUser(userId?: string): Promise<GameState[]> {
    return Array.from(this.gameStates.values()).filter(
      (gameState) => !userId || gameState.userId === userId
    );
  }
}

export const storage = new MemStorage();
