import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdventureEnding } from "@/types/game";

interface EndScreenProps {
  ending: AdventureEnding;
  onNewAdventure: () => void;
  onTryDifferentPath: () => void;
  onShare: () => void;
}

const endingImages = {
  victory: "https://images.unsplash.com/photo-1553830591-d8632a99e6ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  defeat: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  neutral: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
};

export default function EndScreen({ ending, onNewAdventure, onTryDifferentPath, onShare }: EndScreenProps) {
  const getEndingTitle = () => {
    switch (ending.stats.ending_type) {
      case 'victory':
        return '¡Aventura Completada con Éxito!';
      case 'defeat':
        return 'Fin de la Aventura';
      case 'neutral':
        return 'Aventura Concluida';
      default:
        return '¡Aventura Completada!';
    }
  };

  const getEndingGradient = () => {
    switch (ending.stats.ending_type) {
      case 'victory':
        return 'from-yellow-400 to-orange-500';
      case 'defeat':
        return 'from-red-400 to-red-600';
      case 'neutral':
        return 'from-blue-400 to-purple-500';
      default:
        return 'from-green-400 to-blue-500';
    }
  };

  const getEndingImage = () => {
    return endingImages[ending.stats.ending_type as keyof typeof endingImages] || endingImages.victory;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" data-testid="end-screen">
      <div className="max-w-2xl mx-auto text-center">
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
          <CardContent className="p-12">
            {/* Ending Image */}
            <div className="mb-8">
              <img 
                src={getEndingImage()}
                alt="Adventure ending scene"
                className="w-full h-64 object-cover rounded-xl shadow-lg"
                data-testid="img-ending"
              />
            </div>

            <h2 className={`text-4xl font-bold mb-4 bg-gradient-to-r ${getEndingGradient()} bg-clip-text text-transparent`}>
              {getEndingTitle()}
            </h2>
            
            <div className="text-lg text-slate-300 mb-8 whitespace-pre-wrap" data-testid="text-ending-story">
              {ending.story}
            </div>

            {/* Final Statistics */}
            <div className="grid grid-cols-3 gap-6 mb-8 p-6 bg-slate-700/30 rounded-xl">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400" data-testid="text-final-score">
                  {ending.stats.score.toLocaleString()}
                </div>
                <div className="text-sm text-slate-400">Puntuación Final</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400" data-testid="text-decisions-made">
                  {ending.stats.decisions}
                </div>
                <div className="text-sm text-slate-400">Decisiones Tomadas</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400" data-testid="text-time-spent">
                  {ending.stats.timeSpent}
                </div>
                <div className="text-sm text-slate-400">Tiempo Jugado</div>
              </div>
            </div>

            {/* Achievement Unlocked */}
            <div className="mb-8 p-4 bg-yellow-900/20 border border-yellow-400/30 rounded-xl">
              <div className="flex items-center justify-center mb-2">
                <i className="fas fa-trophy text-2xl text-yellow-400 mr-3"></i>
                <span className="font-semibold text-yellow-300">¡Nuevo Logro Desbloqueado!</span>
              </div>
              <p className="text-sm text-yellow-200" data-testid="text-achievement">
                {ending.achievement}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={onNewAdventure}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 font-semibold transform hover:scale-105 transition-all duration-300"
                data-testid="button-new-adventure"
              >
                <i className="fas fa-play mr-2"></i>
                Nueva Aventura
              </Button>
              <Button 
                onClick={onTryDifferentPath}
                variant="secondary"
                className="px-8 py-3 font-semibold transition-all duration-300"
                data-testid="button-try-different-path"
              >
                <i className="fas fa-redo mr-2"></i>
                Probar Otro Camino
              </Button>
              <Button 
                onClick={onShare}
                className="px-8 py-3 bg-green-600 hover:bg-green-700 font-semibold transition-all duration-300"
                data-testid="button-share-adventure"
              >
                <i className="fas fa-share mr-2"></i>
                Compartir Resultado
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
