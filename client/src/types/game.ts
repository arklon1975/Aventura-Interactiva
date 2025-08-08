export interface GameConfig {
  difficulty: "easy" | "medium" | "hard";
  length: "short" | "medium" | "long";
  characterType: "warrior" | "scholar" | "rogue" | "mystic" | "leader";
  narrativeStyle: "dramatic" | "humorous" | "mysterious" | "epic" | "realistic";
  specialParams?: Record<string, string>;
}

export interface Decision {
  id: string;
  text: string;
  effects?: Record<string, number>;
}

export interface Character {
  name: string;
  type: string;
  health: number;
  items: number;
  score: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  icon: string;
}

export interface StoryState {
  chapter: number;
  totalChapters: number;
  content: string;
  imageUrl?: string;
  decisions: Decision[];
  character: Character;
  inventory: InventoryItem[];
}

export interface GameState {
  id: string;
  adventureType: string;
  config: GameConfig;
  currentState: StoryState;
  decisions: Decision[];
  score: number;
  isCompleted: number;
  createdAt: Date;
  updatedAt: Date;
}

export type AdventureType = "treasure" | "space" | "fantasy" | "horror";

export interface AdventureEnding {
  story: string;
  achievement: string;
  stats: {
    score: number;
    decisions: number;
    timeSpent: string;
    ending_type: string;
  };
}
