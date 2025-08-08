import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const gameStates = pgTable("game_states", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  adventureType: text("adventure_type").notNull(),
  config: json("config").notNull(),
  currentState: json("current_state").notNull(),
  decisions: json("decisions").notNull().default([]),
  score: integer("score").default(0),
  isCompleted: integer("is_completed").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameStateSchema = createInsertSchema(gameStates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const gameConfigSchema = z.object({
  difficulty: z.enum(["easy", "medium", "hard"]),
  length: z.enum(["short", "medium", "long"]),
  characterType: z.enum(["warrior", "scholar", "rogue", "mystic", "leader"]),
  narrativeStyle: z.enum(["dramatic", "humorous", "mysterious", "epic", "realistic"]),
  specialParams: z.record(z.string()).optional(),
});

export const decisionSchema = z.object({
  id: z.string(),
  text: z.string(),
  effects: z.record(z.number()).optional(),
});

export const storyStateSchema = z.object({
  chapter: z.number(),
  totalChapters: z.number(),
  content: z.string(),
  imageUrl: z.string().optional(),
  decisions: z.array(decisionSchema),
  character: z.object({
    name: z.string(),
    type: z.string(),
    health: z.number(),
    items: z.number(),
    score: z.number(),
  }),
  inventory: z.array(z.object({
    id: z.string(),
    name: z.string(),
    icon: z.string(),
  })),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGameState = z.infer<typeof insertGameStateSchema>;
export type GameState = typeof gameStates.$inferSelect;
export type GameConfig = z.infer<typeof gameConfigSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type StoryState = z.infer<typeof storyStateSchema>;
