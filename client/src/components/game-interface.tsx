import { useState } from "react";
import { Button } from "@/components/ui/button";
import useSpeechSynthesis from "@/hooks/use-speech-synthesis";
import { toPixelArt } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { StoryState, Decision, AdventureType } from "@/types/game";

interface GameInterfaceProps {
  gameId: string;
  adventureType: AdventureType;
  storyState: StoryState;
  onMakeDecision: (decision: Decision) => void;
  isLoading: boolean;
  onEndAdventure: () => void;
}

export default function GameInterface({ 
  gameId, 
  adventureType, 
  storyState, 
  onMakeDecision, 
  isLoading,
  onEndAdventure 
}: GameInterfaceProps) {
  const progressPercentage = (storyState.chapter / storyState.totalChapters) * 100;
  const speech = useSpeechSynthesis({ defaultRate: 1, defaultPitch: 1 });

  const getDecisionEmoji = (decision: Decision) => {
    const text = decision.text.toLowerCase();
    if (text.includes('entrar') || text.includes('attack') || text.includes('fight')) return "🏴‍☠️";
    if (text.includes('examinar') || text.includes('study') || text.includes('read')) return "📜";
    if (text.includes('buscar') || text.includes('search') || text.includes('explore')) return "🗺️";
    if (text.includes('huir') || text.includes('escape') || text.includes('run')) return "🏃‍♂️";
    if (text.includes('hablar') || text.includes('talk') || text.includes('speak')) return "💬";
    if (text.includes('usar') || text.includes('use') || text.includes('cast')) return "✨";
    return "⚔️";
  };

  const getEffectColor = (effect: string, value: number) => {
    if (effect === "health") return value > 0 ? "text-green-400" : "text-red-400";
    if (effect === "score") return "text-blue-400";
    if (effect === "items") return "text-purple-400";
    return "text-slate-400";
  };

  const getEffectIcon = (effect: string) => {
    if (effect === "health") return "❤️";
    if (effect === "score") return "⭐";
    if (effect === "items") return "🎒";
    return "📈";
  };

  return (
    <div className="min-h-screen retro-ui" data-testid="game-interface">
      {/* Progress Bar */}
      <div className="bg-slate-800/90 backdrop-blur-sm border-b border-slate-700 sticky top-16 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">Progreso de la Aventura</span>
            <span className="text-sm text-slate-400" data-testid="text-progress">
              Capítulo {storyState.chapter} de {storyState.totalChapters}
            </span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
              data-testid="progress-bar"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Story Panel */}
          <div className="lg:col-span-3">
            <Card className="retro-panel mb-8">
              <CardContent className="p-8">
                {/* Character Status */}
                <div className="flex items-center justify-between mb-6 p-4 bg-slate-700/30 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                      <i className="fas fa-user text-white"></i>
                    </div>
                    <div>
                      <h3 className="font-semibold" data-testid="text-character-name">
                        {storyState.character.name}
                      </h3>
                      <p className="text-sm text-slate-400" data-testid="text-character-type">
                        {storyState.character.type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400" data-testid="text-character-health">
                        {storyState.character.health}
                      </div>
                      <div className="text-xs text-slate-400">Salud</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-400" data-testid="text-character-items">
                        {storyState.character.items}
                      </div>
                      <div className="text-xs text-slate-400">Objetos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-400" data-testid="text-character-score">
                        {storyState.character.score}
                      </div>
                      <div className="text-xs text-slate-400">Puntos</div>
                    </div>
                  </div>
                </div>

                {/* Scene Image */}
                {storyState.imageUrl && (
                  <div className="mb-8">
                    <div className="retro-image-wrapper overflow-hidden">
                      {/* Usamos un pequeño truco: generamos versión pixelada en segundo plano */}
                      <img 
                        src={storyState.imageUrl}
                        alt="Escena de la aventura"
                        className="retro-image w-full h-64 md:h-80 object-cover hidden"
                        onLoad={async (e) => {
                          const el = e.currentTarget as HTMLImageElement;
                          if ((el as any).dataset.pixelated === 'true') {
                            el.classList.remove('hidden');
                            return;
                          }
                          (el as any).dataset.pixelated = 'true';
                          const pixel = await toPixelArt(el.src);
                          el.src = pixel;
                          el.classList.remove('hidden');
                        }}
                        data-testid="img-scene"
                      />
                    </div>
                  </div>
                )}

                {/* Story Content + Accessibility: Narrador por voz */}
                <div className="flex items-center justify-between mb-4">
                  <div className="text-slate-400 text-sm">Narrador</div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Seleccionar voz"
                      className="bg-slate-700 text-sm rounded px-2 py-1 border border-slate-600"
                      value={speech.selectedVoice?.name || ""}
                      onChange={(e) => {
                        const v = speech.voices.find((x) => x.name === e.target.value);
                        speech.setVoice(v);
                      }}
                      disabled={!speech.supported}
                    >
                      {speech.voices.map((v) => (
                        <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                      ))}
                    </select>
                    <label className="text-xs text-slate-400" htmlFor="rate">Velocidad</label>
                    <input
                      id="rate"
                      type="range"
                      min={0.5}
                      max={1.5}
                      step={0.1}
                      value={speech.rate}
                      onChange={(e) => speech.setRate(Number(e.target.value))}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => speech.speak(`${storyState.content}\n\nOpciones: ${storyState.decisions.map(d => d.text).join(', ')}`)}
                      disabled={!speech.supported}
                      data-testid="button-tts-play"
                    >
                      <i className="fas fa-play mr-1" /> Reproducir
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => (speech.paused ? speech.resume() : speech.pause())}
                      disabled={!speech.supported || !speech.speaking}
                      data-testid="button-tts-pause"
                    >
                      <i className="fas fa-pause mr-1" /> {speech.paused ? 'Reanudar' : 'Pausar'}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => speech.cancel()}
                      disabled={!speech.supported}
                      data-testid="button-tts-stop"
                    >
                      <i className="fas fa-stop mr-1" /> Detener
                    </Button>
                  </div>
                </div>
                <div className="prose prose-invert max-w-none">
                  <div className="retro-story mb-8 whitespace-pre-wrap" data-testid="text-story-content">
                    {storyState.content}
                    <span className="caret" aria-hidden="true"></span>
                  </div>
                </div>

                {/* Decision Options */}
                <div className="space-y-4" data-testid="decision-options">
                  {storyState.decisions.map((decision, index) => (
                    <button
                      key={decision.id}
                      onClick={() => onMakeDecision(decision)}
                      disabled={isLoading}
                      className="w-full p-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl border border-slate-600 hover:border-slate-500 transition-all duration-300 text-left group"
                      data-testid={`button-decision-${index}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold mb-2 group-hover:text-blue-400 transition-colors">
                            {getDecisionEmoji(decision)} {decision.text}
                          </h4>
                          {decision.effects && (
                            <div className="flex items-center mt-2 text-xs space-x-4">
                              {Object.entries(decision.effects).map(([effect, value]) => (
                                <span key={effect} className={getEffectColor(effect, value)}>
                                  {getEffectIcon(effect)} {value > 0 ? '+' : ''}{value} {effect}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <i className="fas fa-arrow-right text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all"></i>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* AI Generation Status */}
            {isLoading && (
              <Card className="bg-blue-900/20 border border-blue-400/30 mb-8" data-testid="ai-status">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="animate-spin">
                      <i className="fas fa-robot text-blue-400"></i>
                    </div>
                    <div className="flex-1">
                      <span className="text-blue-300 block">La IA está generando tu próxima aventura...</span>
                      <div className="flex items-center mt-2 text-sm text-blue-400">
                        <i className="fas fa-image mr-2"></i>
                        <span>Creando imagen de la escena</span>
                        <div className="ml-2 flex space-x-1">
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '0ms'}}></div>
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '200ms'}}></div>
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '400ms'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Adventure Info */}
            <Card className="retro-panel">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 flex items-center">
                  <i className="fas fa-info-circle mr-2 text-blue-400"></i>
                  Información de la Aventura
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tipo:</span>
                    <span className="capitalize" data-testid="text-adventure-type">
                      {adventureType === 'treasure' && 'Búsqueda del Tesoro'}
                      {adventureType === 'space' && 'Aventura Espacial'}
                      {adventureType === 'fantasy' && 'Mundo Fantástico'}
                      {adventureType === 'horror' && 'Historia de Terror'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Capítulos:</span>
                    <span data-testid="text-total-chapters">{storyState.totalChapters}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Progreso:</span>
                    <span data-testid="text-progress-percentage">{Math.round(progressPercentage)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Inventory */}
            <Card className="retro-panel">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 flex items-center">
                  <i className="fas fa-backpack mr-2 text-green-400"></i>
                  Inventario
                </h3>
                <div className="space-y-2" data-testid="inventory-items">
                  {storyState.inventory.length > 0 ? (
                    storyState.inventory.map((item) => (
                      <div key={item.id} className="flex items-center p-2 bg-slate-700/50 rounded">
                        <i className={`${item.icon} text-yellow-400 mr-3`}></i>
                        <span className="text-sm">{item.name}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400">No hay objetos en tu inventario</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="retro-panel">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 flex items-center">
                  <i className="fas fa-bolt mr-2 text-yellow-400"></i>
                  Acciones Rápidas
                </h3>
                <div className="space-y-3">
                  <Button 
                    variant="secondary" 
                    className="w-full justify-start"
                    data-testid="button-save-progress"
                  >
                    <i className="fas fa-save mr-2"></i>
                    Guardar Progreso
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="w-full justify-start"
                    onClick={onEndAdventure}
                    data-testid="button-end-adventure"
                  >
                    <i className="fas fa-times mr-2"></i>
                    Terminar Aventura
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
