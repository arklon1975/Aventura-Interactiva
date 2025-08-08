import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Game from "@/pages/game";
import NotFound from "@/pages/not-found";
import type { AdventureType, StoryState } from "@/types/game";
import AgeGate from "@/components/age-gate";

function Router() {
  const [gameState, setGameState] = useState<{
    gameId: string;
    adventureType: AdventureType;
    initialState: StoryState;
  } | null>(null);
  const [isAgeVerified, setIsAgeVerified] = useState<boolean>(false);

  const handleStartGame = (gameId: string, adventureType: AdventureType, initialState: StoryState) => {
    setGameState({ gameId, adventureType, initialState });
  };

  const handleBackToHome = () => {
    setGameState(null);
  };

  return (
    <div className="min-h-screen bg-black text-white retro-ui">
      {/* Main Navigation */}
      <nav className="bg-black border-b border-cyan-400 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <i className="fas fa-book-open text-2xl text-cyan-400"></i>
              <h1 className="text-xl font-bold" style={{fontFamily: 'VT323, monospace'}}>
                Aventuras Interactivas
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                className="text-slate-300 hover:text-white transition-colors"
                data-testid="button-settings"
              >
                <i className="fas fa-cog"></i>
              </button>
              {gameState && (
                <button 
                  className="text-slate-300 hover:text-white transition-colors"
                  data-testid="button-save"
                >
                  <i className="fas fa-save"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {!isAgeVerified ? (
        <AgeGate onConfirm={() => setIsAgeVerified(true)} />
      ) : (
      <Switch>
        <Route path="/">
          {gameState ? (
            <Game
              gameId={gameState.gameId}
              adventureType={gameState.adventureType}
              initialState={gameState.initialState}
              onBackToHome={handleBackToHome}
            />
          ) : (
            <Home onStartGame={handleStartGame} />
          )}
        </Route>
        <Route component={NotFound} />
      </Switch>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
