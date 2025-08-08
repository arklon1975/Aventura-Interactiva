import OpenAI from "openai";
import type { GameConfig, StoryState, Decision } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ImagePrompts {
  treasure: string;
  space: string;
  fantasy: string;
  horror: string;
}

const IMAGE_STYLE_PROMPTS: ImagePrompts = {
  treasure: "Pixel art retro 8/16-bit, paleta limitada tipo EGA/CGA, baja resolución escalada con nearest-neighbor, temática pirata, alto contraste",
  space: "Pixel art retro 8/16-bit, paleta limitada tipo EGA/CGA, baja resolución escalada con nearest-neighbor, temática espacial futurista",
  fantasy: "Pixel art retro 8/16-bit, paleta limitada tipo EGA/CGA, baja resolución escalada con nearest-neighbor, temática de fantasía épica",
  horror: "Pixel art retro 8/16-bit, paleta limitada tipo EGA/CGA, baja resolución escalada con nearest-neighbor, temática de terror atmosférico"
};

export interface AdventurePrompts {
  treasure: string;
  space: string;
  fantasy: string;
  horror: string;
}

const ADVENTURE_PROMPTS: AdventurePrompts = {
  treasure: "Eres un maestro narrador creando una aventura interactiva de búsqueda del tesoro pirata. Crea escenarios inmersivos que involucren islas misteriosas, mapas antiguos, piratas peligrosos y tesoros legendarios. IMPORTANTE: Toda la narrativa debe estar en español.",
  space: "Eres un maestro narrador creando una aventura interactiva espacial. Crea escenarios inmersivos que involucren civilizaciones alienígenas, exploración espacial, tecnología avanzada y misterios cósmicos. IMPORTANTE: Toda la narrativa debe estar en español.",
  fantasy: "Eres un maestro narrador creando una aventura interactiva de fantasía. Crea escenarios inmersivos que involucren reinos mágicos, criaturas místicas, hechizos antiguos y misiones épicas. IMPORTANTE: Toda la narrativa debe estar en español.",
  horror: "Eres un maestro narrador creando una aventura interactiva de terror. Crea escenarios suspensivos que involucren lugares embrujados, entidades sobrenaturales, terror psicológico y elementos de supervivencia. IMPORTANTE: Toda la narrativa debe estar en español."
};

// Fallback: construir una URL de imagen temática cuando no sea posible usar OpenAI (límites/errores)
const FALLBACK_KEYWORDS: Record<keyof AdventurePrompts, string[]> = {
  treasure: ["pixel art", "8bit", "pirate", "treasure", "island"],
  space: ["pixel art", "8bit", "space", "galaxy", "starship"],
  fantasy: ["pixel art", "8bit", "fantasy", "dragon", "castle"],
  horror: ["pixel art", "8bit", "horror", "haunted", "night"],
};

function computeSimpleSeed(input: string): number {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return hash % 1000;
}

function getFallbackImageUrl(
  adventureType: keyof AdventurePrompts,
  sceneDescription: string,
): string {
  const keywords = FALLBACK_KEYWORDS[adventureType] ?? ["adventure"];
  const seed = computeSimpleSeed(sceneDescription);
  // Unsplash Source devuelve una imagen aleatoria acorde a los keywords; `sig` asegura variación determinista
  return `https://source.unsplash.com/1024x1024/?${keywords
    .map(encodeURIComponent)
    .join(",")}&sig=${seed}`;
}

// Preferir assets locales 8-bit ubicados en client/public/assets/8bit/{tipo}/{n}.jpg
function getLocalPixelArtUrl(
  adventureType: keyof AdventurePrompts,
  sceneDescription: string,
): string {
  const defaultCountByType: Record<string, number> = {
    treasure: parseInt(process.env.LOCAL_8BIT_ASSETS_COUNT_TREASURE || "8", 10),
    space: parseInt(process.env.LOCAL_8BIT_ASSETS_COUNT_SPACE || "8", 10),
    fantasy: parseInt(process.env.LOCAL_8BIT_ASSETS_COUNT_FANTASY || "8", 10),
    horror: parseInt(process.env.LOCAL_8BIT_ASSETS_COUNT_HORROR || "8", 10),
  };
  const count = Math.max(1, defaultCountByType[adventureType] || 8);
  const index = (computeSimpleSeed(sceneDescription) % count) + 1; // 1..count
  // Puedes usar .png o .jpg; mantenemos .jpg por defecto
  return `/assets/8bit/${adventureType}/${index}.jpg`;
}

export async function generateSceneImage(
  adventureType: keyof AdventurePrompts,
  sceneDescription: string
): Promise<string> {
  const useOpenAIImages = process.env.ENABLE_OPENAI_IMAGES !== "false";
  const preferLocalAssets = process.env.PREFER_LOCAL_8BIT_ASSETS === "true";
  // Si está deshabilitado explícitamente, usar fallback inmediato
  if (!useOpenAIImages) {
    return preferLocalAssets
      ? getLocalPixelArtUrl(adventureType, sceneDescription)
      : getFallbackImageUrl(adventureType, sceneDescription);
  }

  try {
    const imageStyle = IMAGE_STYLE_PROMPTS[adventureType];
    const prompt = `${sceneDescription}. ${imageStyle}. Sin texto en la imagen.`;

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    const url = response.data?.[0]?.url;
    if (url && url.length > 0) {
      return url;
    }
  } catch (error: any) {
    // Manejo explícito de rate limits u otros errores
    const code = error?.error?.code || error?.code || "unknown";
    const status = error?.status || error?.response?.status;
    console.error("Error generating scene image:", { code, status });
    // Continuamos a fallback
  }

  // Fallback siempre devuelve una imagen representativa
  if (preferLocalAssets) {
    return getLocalPixelArtUrl(adventureType, sceneDescription);
  }
  return getFallbackImageUrl(adventureType, sceneDescription);
}

export async function generateInitialStory(
  adventureType: keyof AdventurePrompts,
  config: GameConfig
): Promise<StoryState> {
  try {
    const systemPrompt = `${ADVENTURE_PROMPTS[adventureType]}

Estás creando una historia interactiva "Elige tu propia aventura" con los siguientes parámetros:
- Dificultad: ${config.difficulty}
- Duración: ${config.length} 
- Tipo de Personaje: ${config.characterType}
- Estilo Narrativo: ${config.narrativeStyle}
- Parámetros Especiales: ${JSON.stringify(config.specialParams || {})}

Crea el capítulo inicial de la aventura. Responde SOLO con JSON en este formato exacto:
{
  "chapter": 1,
  "totalChapters": número,
  "content": "contenido de historia envolvente con descripciones ricas EN ESPAÑOL",
  "decisions": [
    {
      "id": "id_unico",
      "text": "texto de opción de decisión EN ESPAÑOL",
      "effects": { "health": 0, "score": 10, "items": 0 }
    }
  ],
  "character": {
    "name": "Nombre apropiado para la aventura EN ESPAÑOL",
    "type": "${config.characterType}",
    "health": 100,
    "items": 3,
    "score": 0
  },
  "inventory": [
    {
      "id": "id_objeto",
      "name": "nombre del objeto EN ESPAÑOL",
      "icon": "fas fa-icon-name"
    }
  ]
}

Asegúrate de que:
- El contenido de la historia sea inmersivo y detallado (200-300 palabras) EN ESPAÑOL
- Proporciones 3-4 opciones de decisión significativas EN ESPAÑOL
- Cada decisión debe tener consecuencias claras
- Las estadísticas del personaje sean apropiadas para el tipo de aventura
- El inventario contenga objetos iniciales apropiados para el tema
- TODO EL TEXTO DEBE ESTAR EN ESPAÑOL CASTELLANO`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Inicia una aventura de tipo ${adventureType}. Recuerda: TODO debe estar en español.` }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    const storyData = JSON.parse(response.choices[0].message.content || "{}");
    
    // Generate image for the initial scene
    try {
      const imageUrl = await generateSceneImage(adventureType, storyData.content);
      storyData.imageUrl = imageUrl;
    } catch (error) {
      console.error("Failed to generate initial scene image:", error);
      storyData.imageUrl = "";
    }
    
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

Continúa la historia de aventura interactiva. El jugador ha tomado una decisión y necesitas:
1. Avanzar la historia basándote en su elección
2. Aplicar los efectos de su decisión
3. Presentar nuevos desafíos y decisiones
4. Mantener la consistencia narrativa

Estado actual de la historia: ${JSON.stringify(currentState)}
Decisión del jugador: ${JSON.stringify(selectedDecision)}
Configuración del juego: ${JSON.stringify(config)}

Responde SOLO con JSON en este formato exacto:
{
  "chapter": número,
  "totalChapters": número,
  "content": "continuación de la historia basada en la decisión del jugador EN ESPAÑOL",
  "decisions": [
    {
      "id": "id_unico", 
      "text": "texto de opción de decisión EN ESPAÑOL",
      "effects": { "health": número, "score": número, "items": número }
    }
  ],
  "character": {
    "name": "el mismo de antes",
    "type": "el mismo de antes", 
    "health": salud_actualizada,
    "items": objetos_actualizados,
    "score": puntuación_actualizada
  },
  "inventory": [
    {
      "id": "id_objeto",
      "name": "nombre del objeto EN ESPAÑOL", 
      "icon": "fas fa-icon-name"
    }
  ]
}

Asegúrate de que la historia:
- Se construya sobre eventos previos de forma natural
- Refleje las consecuencias de la elección del jugador
- Mantenga la dificultad y estilo narrativo elegidos
- Proporcione progresión significativa hacia la conclusión de la aventura
- TODO EL TEXTO DEBE ESTAR EN ESPAÑOL CASTELLANO`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Continúa la historia después de que el jugador eligió: ${selectedDecision.text}. Recuerda: TODO debe estar en español.` }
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
    
    // Generate image for the new scene (only for key chapters)
    const shouldGenerateImage = storyData.chapter % 2 === 1 || storyData.chapter === storyData.totalChapters;
    if (shouldGenerateImage) {
      try {
        const imageUrl = await generateSceneImage(adventureType, storyData.content);
        storyData.imageUrl = imageUrl;
      } catch (error) {
        console.error("Failed to generate scene image:", error);
        storyData.imageUrl = "";
      }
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

Crea una conclusión épica para la aventura interactiva. El jugador ha llegado al final de su viaje.

Estado actual: ${JSON.stringify(currentState)}
Todas las decisiones del jugador: ${JSON.stringify(allDecisions)}

Crea un final satisfactorio que:
- Refleje el impacto acumulativo de todas las decisiones del jugador
- Proporcione cierre al conflicto principal de la aventura
- Incluya recompensas o consecuencias basadas en las elecciones tomadas
- Incluya un logro apropiado desbloqueado

Responde SOLO con JSON en este formato exacto:
{
  "story": "narrativa detallada del final (300-400 palabras) EN ESPAÑOL",https://replit.com/~
  "achievement": "Nombre del logro basado en las elecciones del jugador EN ESPAÑOL",
  "stats": {
    "score": puntuación_final,
    "decisions": número_de_decisiones,
    "timeSpent": "tiempo_estimado",
    "ending_type": "victory/defeat/neutral"
  }
}

IMPORTANTE: TODO EL TEXTO DEBE ESTAR EN ESPAÑOL CASTELLANO`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: "Genera el final de la aventura. Recuerda: TODO debe estar en español." }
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
