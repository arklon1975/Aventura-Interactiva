import OpenAI from "openai";
import type { GameConfig, StoryState, Decision } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AdventurePrompts {
  treasure: string;
  space: string;
  fantasy: string;
  horror: string;
}

const ADVENTURE_PROMPTS: AdventurePrompts = {
  treasure: "You are a master storyteller creating an interactive pirate treasure hunt adventure. Create immersive scenarios involving mysterious islands, ancient maps, dangerous pirates, and legendary treasures.",
  space: "You are a master storyteller creating an interactive space adventure. Create immersive scenarios involving alien civilizations, space exploration, advanced technology, and cosmic mysteries.",
  fantasy: "You are a master storyteller creating an interactive fantasy adventure. Create immersive scenarios involving magical realms, mystical creatures, ancient spells, and epic quests.",
  horror: "You are a master storyteller creating an interactive horror adventure. Create suspenseful scenarios involving haunted locations, supernatural entities, psychological terror, and survival elements."
};

export async function generateInitialStory(
  adventureType: keyof AdventurePrompts,
  config: GameConfig
): Promise<StoryState> {
  try {
    const systemPrompt = `${ADVENTURE_PROMPTS[adventureType]}

You are creating an interactive "Choose Your Own Adventure" story with the following parameters:
- Difficulty: ${config.difficulty}
- Length: ${config.length} 
- Character Type: ${config.characterType}
- Narrative Style: ${config.narrativeStyle}
- Special Parameters: ${JSON.stringify(config.specialParams || {})}

Create the opening chapter of the adventure. Respond with JSON in this exact format:
{
  "chapter": 1,
  "totalChapters": number,
  "content": "engaging story content with rich descriptions",
  "decisions": [
    {
      "id": "unique_id",
      "text": "decision option text",
      "effects": { "health": 0, "score": 10, "items": 0 }
    }
  ],
  "character": {
    "name": "Adventure appropriate name",
    "type": "${config.characterType}",
    "health": 100,
    "items": 3,
    "score": 0
  },
  "inventory": [
    {
      "id": "item_id",
      "name": "item name",
      "icon": "fas fa-icon-name"
    }
  ]
}

Ensure:
- Story content is immersive and detailed (200-300 words)
- Provide 3-4 meaningful decision options
- Each decision should have clear consequences
- Character stats should be appropriate for the adventure type
- Inventory should contain theme-appropriate starting items`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Start a ${adventureType} adventure.` }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    const storyData = JSON.parse(response.choices[0].message.content || "{}");
    return storyData as StoryState;
  } catch (error) {
    console.error("Error generating initial story:", error);
    throw new Error("Failed to generate initial story");
  }
}

export async function continueStory(
  adventureType: keyof AdventurePrompts,
  currentState: StoryState,
  selectedDecision: Decision,
  config: GameConfig
): Promise<StoryState> {
  try {
    const systemPrompt = `${ADVENTURE_PROMPTS[adventureType]}

Continue the interactive adventure story. The player has made a decision and you need to:
1. Advance the story based on their choice
2. Apply the effects of their decision
3. Present new challenges and decisions
4. Maintain narrative consistency

Current story state: ${JSON.stringify(currentState)}
Player's decision: ${JSON.stringify(selectedDecision)}
Game configuration: ${JSON.stringify(config)}

Respond with JSON in this exact format:
{
  "chapter": number,
  "totalChapters": number,
  "content": "continuation of the story based on player's decision",
  "decisions": [
    {
      "id": "unique_id", 
      "text": "decision option text",
      "effects": { "health": number, "score": number, "items": number }
    }
  ],
  "character": {
    "name": "same as before",
    "type": "same as before", 
    "health": updated_health,
    "items": updated_items,
    "score": updated_score
  },
  "inventory": [
    {
      "id": "item_id",
      "name": "item name", 
      "icon": "fas fa-icon-name"
    }
  ]
}

Ensure the story:
- Builds upon previous events naturally
- Reflects the consequences of the player's choice
- Maintains the chosen difficulty and narrative style
- Provides meaningful progression toward the adventure's conclusion`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Continue the story after the player chose: ${selectedDecision.text}` }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    const storyData = JSON.parse(response.choices[0].message.content || "{}");
    
    // Apply decision effects to character stats
    if (selectedDecision.effects) {
      storyData.character.health = Math.max(0, Math.min(100, storyData.character.health + (selectedDecision.effects.health || 0)));
      storyData.character.score = Math.max(0, storyData.character.score + (selectedDecision.effects.score || 0));
      storyData.character.items = Math.max(0, storyData.character.items + (selectedDecision.effects.items || 0));
    }
    
    return storyData as StoryState;
  } catch (error) {
    console.error("Error continuing story:", error);
    throw new Error("Failed to continue story");
  }
}

export async function generateEnding(
  adventureType: keyof AdventurePrompts,
  currentState: StoryState,
  allDecisions: Decision[]
): Promise<{ story: string; achievement: string; stats: any }> {
  try {
    const systemPrompt = `${ADVENTURE_PROMPTS[adventureType]}

Create an epic conclusion to the interactive adventure. The player has reached the end of their journey.

Current state: ${JSON.stringify(currentState)}
All player decisions: ${JSON.stringify(allDecisions)}

Create a satisfying ending that:
- Reflects the cumulative impact of all player decisions
- Provides closure to the adventure's main conflict
- Rewards or consequences based on choices made
- Includes an appropriate achievement unlock

Respond with JSON in this exact format:
{
  "story": "detailed ending narrative (300-400 words)",
  "achievement": "Achievement name based on player's choices",
  "stats": {
    "score": final_score,
    "decisions": number_of_decisions,
    "timeSpent": "estimated_time",
    "ending_type": "victory/defeat/neutral"
  }
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: "Generate the adventure ending." }
      ],
      response_format: { type: "json_object" },
      temperature: 0.9,
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Error generating ending:", error);
    throw new Error("Failed to generate ending");
  }
}
