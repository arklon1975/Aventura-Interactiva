import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import GameInterface from "@/components/game-interface";
import EndScreen from "@/components/end-screen";
import { apiRequest } from "@/lib/queryClient";
import type { AdventureType, StoryState, Decision, AdventureEnding } from "@/types/game";

interface GameProps {
  gameId: string;
  adventureType: AdventureType;
  initialState: StoryState;
  onBackToHome: () => void;
}

export default function Game({ gameId, adventureType, initialState, onBackToHome }: GameProps) {
  const [currentState, setCurrentState] = useState<StoryState>(initialState);
  const [isCompleted, setIsCompleted] = useState(false);
  const [ending, setEnding] = useState<AdventureEnding | null>(null);
  const { toast } = useToast();

  const makeDecisionMutation = useMutation({
    mutationFn: async (decision: Decision) => {
      const response = await apiRequest('POST', `/api/adventures/${gameId}/decisions`, { decision });
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.isCompleted) {
        setEnding(data.ending);
        setIsCompleted(true);
      } else {
        setCurrentState(data.newState);
      }
    },
    onError: (error) => {
      console.error('Error making decision:', error);
      toast({
        title: "Error",
        description: "No se pudo procesar tu decisión. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleMakeDecision = (decision: Decision) => {
    makeDecisionMutation.mutate(decision);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Mi Aventura Interactiva',
          text: 'Acabo de completar una increíble aventura interactiva generada por IA!',
          url: window.location.href
        });
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      try {
        const shareText = 'Acabo de completar una increíble aventura interactiva generada por IA!';
        await navigator.clipboard.writeText(shareText + ' ' + window.location.href);
        toast({
          title: "Éxito",
          description: "¡Enlace copiado al portapapeles!",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudo copiar el enlace.",
          variant: "destructive",
        });
      }
    }
  };

  if (isCompleted && ending) {
    return (
      <EndScreen
        ending={ending}
        onNewAdventure={onBackToHome}
        onTryDifferentPath={onBackToHome}
        onShare={handleShare}
      />
    );
  }

  return (
    <GameInterface
      gameId={gameId}
      adventureType={adventureType}
      storyState={currentState}
      onMakeDecision={handleMakeDecision}
      isLoading={makeDecisionMutation.isPending}
      onEndAdventure={onBackToHome}
    />
  );
}
