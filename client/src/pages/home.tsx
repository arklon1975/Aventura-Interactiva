import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import AdventureSelector from "@/components/adventure-selector";
import ParameterConfig from "@/components/parameter-config";
import Credits from "@/components/credits";
import { apiRequest } from "@/lib/queryClient";
import type { GameConfig, AdventureType, StoryState } from "@/types/game";

interface HomeProps {
  onStartGame: (gameId: string, adventureType: AdventureType, initialState: StoryState) => void;
}

export default function Home({ onStartGame }: HomeProps) {
  const [currentScreen, setCurrentScreen] = useState<'selector' | 'config'>('selector');
  const [selectedAdventure, setSelectedAdventure] = useState<AdventureType | null>(null);
  const { toast } = useToast();

  const createAdventureMutation = useMutation({
    mutationFn: async ({ adventureType, config }: { adventureType: AdventureType; config: GameConfig }) => {
      const response = await apiRequest('POST', '/api/adventures', { adventureType, config });
      return await response.json();
    },
    onSuccess: (data) => {
      onStartGame(data.gameId, selectedAdventure!, data.initialState);
    },
    onError: (error) => {
      console.error('Error creating adventure:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la aventura. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleSelectAdventure = (type: string) => {
    setSelectedAdventure(type as AdventureType);
    setCurrentScreen('config');
  };

  const handleBack = () => {
    setCurrentScreen('selector');
    setSelectedAdventure(null);
  };

  const handleStartAdventure = (config: GameConfig) => {
    if (!selectedAdventure) return;
    
    createAdventureMutation.mutate({ 
      adventureType: selectedAdventure, 
      config 
    });
  };

  return (
    <>
      {/* Loading Overlay */}
      {createAdventureMutation.isPending && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-50 flex items-center justify-center" data-testid="loading-overlay">
          <div className="text-center">
            <div className="animate-spin text-6xl text-blue-400 mb-4">
              <i className="fas fa-cog"></i>
            </div>
            <h3 className="text-xl font-semibold mb-2">Preparando tu aventura...</h3>
            <p className="text-slate-400">La IA está creando una experiencia única para ti</p>
          </div>
        </div>
      )}

      {currentScreen === 'selector' && (
        <>
          <AdventureSelector onSelectAdventure={handleSelectAdventure} />
          <Credits />
        </>
      )}

      {currentScreen === 'config' && selectedAdventure && (
        <ParameterConfig
          adventureType={selectedAdventure}
          onBack={handleBack}
          onStartAdventure={handleStartAdventure}
        />
      )}
    </>
  );
}
