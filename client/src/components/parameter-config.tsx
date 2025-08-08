import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import type { GameConfig, AdventureType } from "@/types/game";

interface ParameterConfigProps {
  adventureType: AdventureType;
  onBack: () => void;
  onStartAdventure: (config: GameConfig) => void;
}

const adventureConfigs = {
  treasure: {
    title: "Configura tu Búsqueda del Tesoro",
    description: "Personaliza los parámetros de tu aventura pirata para una experiencia única en los mares.",
    specialParams: [
      {
        key: "treasureType",
        label: "Tipo de Tesoro",
        options: [
          { value: "gold", label: "Oro y Monedas" },
          { value: "artifacts", label: "Artefactos Antiguos" },
          { value: "magical", label: "Objetos Mágicos" },
        ]
      },
      {
        key: "location",
        label: "Ubicación",
        options: [
          { value: "island", label: "Isla Desierta" },
          { value: "cave", label: "Cueva Marina" },
          { value: "ship", label: "Barco Fantasma" },
        ]
      }
    ]
  },
  space: {
    title: "Configura tu Aventura Espacial",
    description: "Personaliza los parámetros de tu viaje intergaláctico para explorar los confines del universo.",
    specialParams: [
      {
        key: "missionType",
        label: "Tipo de Misión",
        options: [
          { value: "exploration", label: "Exploración" },
          { value: "rescue", label: "Rescate" },
          { value: "contact", label: "Primer Contacto" },
        ]
      },
      {
        key: "technology",
        label: "Tecnología",
        options: [
          { value: "advanced", label: "Avanzada" },
          { value: "experimental", label: "Experimental" },
          { value: "alien", label: "Alienígena" },
        ]
      }
    ]
  },
  fantasy: {
    title: "Configura tu Mundo Fantástico",
    description: "Personaliza los parámetros de tu aventura mágica en reinos llenos de criaturas místicas.",
    specialParams: [
      {
        key: "magicType",
        label: "Tipo de Magia",
        options: [
          { value: "elemental", label: "Elemental" },
          { value: "divine", label: "Divina" },
          { value: "dark", label: "Oscura" },
        ]
      },
      {
        key: "realm",
        label: "Reino",
        options: [
          { value: "forest", label: "Bosque Encantado" },
          { value: "kingdom", label: "Reino Medieval" },
          { value: "otherworld", label: "Otro Mundo" },
        ]
      }
    ]
  },
  horror: {
    title: "Configura tu Historia de Terror",
    description: "Personaliza los parámetros de tu experiencia terrorífica. ¿Estás preparado para los horrores que te esperan?",
    specialParams: [
      {
        key: "horrorType",
        label: "Tipo de Horror",
        options: [
          { value: "psychological", label: "Psicológico" },
          { value: "supernatural", label: "Sobrenatural" },
          { value: "survival", label: "Supervivencia" },
        ]
      },
      {
        key: "environment",
        label: "Ambiente",
        options: [
          { value: "mansion", label: "Mansión Embrujada" },
          { value: "asylum", label: "Asilo Abandonado" },
          { value: "forest", label: "Bosque Maldito" },
        ]
      }
    ]
  }
};

export default function ParameterConfig({ adventureType, onBack, onStartAdventure }: ParameterConfigProps) {
  const [config, setConfig] = useState<GameConfig>({
    difficulty: "medium",
    length: "medium",
    characterType: "warrior",
    narrativeStyle: "dramatic",
    specialParams: {}
  });

  const adventureConfig = adventureConfigs[adventureType];

  const handleSubmit = () => {
    onStartAdventure(config);
  };

  return (
    <div className="min-h-screen py-12 px-4" data-testid="parameter-config">
      <div className="container mx-auto max-w-4xl">
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
          <CardContent className="p-8">
            <div className="mb-8">
              <button 
                onClick={onBack}
                className="flex items-center text-slate-400 hover:text-white transition-colors mb-4"
                data-testid="button-back"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Volver a selección
              </button>
              <h2 className="text-3xl font-bold mb-4">{adventureConfig.title}</h2>
              <p className="text-slate-300">{adventureConfig.description}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Difficulty Level */}
              <div className="space-y-4">
                <Label className="text-sm font-medium text-slate-300">Nivel de Dificultad</Label>
                <RadioGroup 
                  value={config.difficulty} 
                  onValueChange={(value) => setConfig({...config, difficulty: value as any})}
                  className="space-y-3"
                >
                  <div className="flex items-center p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors">
                    <RadioGroupItem value="easy" id="easy" className="text-blue-400" />
                    <Label htmlFor="easy" className="ml-3 flex-1 cursor-pointer">
                      <div className="font-medium">Principiante</div>
                      <div className="text-sm text-slate-400">Aventura relajada con decisiones claras</div>
                    </Label>
                  </div>
                  <div className="flex items-center p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors">
                    <RadioGroupItem value="medium" id="medium" className="text-yellow-400" />
                    <Label htmlFor="medium" className="ml-3 flex-1 cursor-pointer">
                      <div className="font-medium">Intermedio</div>
                      <div className="text-sm text-slate-400">Equilibrio entre desafío y narrativa</div>
                    </Label>
                  </div>
                  <div className="flex items-center p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors">
                    <RadioGroupItem value="hard" id="hard" className="text-red-400" />
                    <Label htmlFor="hard" className="ml-3 flex-1 cursor-pointer">
                      <div className="font-medium">Experto</div>
                      <div className="text-sm text-slate-400">Decisiones complejas y consecuencias impredecibles</div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Adventure Length */}
              <div className="space-y-4">
                <Label className="text-sm font-medium text-slate-300">Duración de la Aventura</Label>
                <RadioGroup 
                  value={config.length} 
                  onValueChange={(value) => setConfig({...config, length: value as any})}
                  className="space-y-3"
                >
                  <div className="flex items-center p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors">
                    <RadioGroupItem value="short" id="short" className="text-green-400" />
                    <Label htmlFor="short" className="ml-3 flex-1 cursor-pointer">
                      <div className="font-medium">Corta (10-15 min)</div>
                      <div className="text-sm text-slate-400">Historia breve con final rápido</div>
                    </Label>
                  </div>
                  <div className="flex items-center p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors">
                    <RadioGroupItem value="medium" id="medium-length" className="text-blue-400" />
                    <Label htmlFor="medium-length" className="ml-3 flex-1 cursor-pointer">
                      <div className="font-medium">Mediana (20-30 min)</div>
                      <div className="text-sm text-slate-400">Desarrollo completo de la narrativa</div>
                    </Label>
                  </div>
                  <div className="flex items-center p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors">
                    <RadioGroupItem value="long" id="long" className="text-purple-400" />
                    <Label htmlFor="long" className="ml-3 flex-1 cursor-pointer">
                      <div className="font-medium">Larga (45+ min)</div>
                      <div className="text-sm text-slate-400">Experiencia épica con múltiples capítulos</div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Character Type */}
              <div className="space-y-4">
                <Label className="text-sm font-medium text-slate-300">Tipo de Protagonista</Label>
                <Select value={config.characterType} onValueChange={(value) => setConfig({...config, characterType: value as any})}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warrior">Guerrero/a Valiente</SelectItem>
                    <SelectItem value="scholar">Erudito/a Sabio</SelectItem>
                    <SelectItem value="rogue">Aventurero/a Astuto</SelectItem>
                    <SelectItem value="mystic">Místico/a Poderoso</SelectItem>
                    <SelectItem value="leader">Líder Carismático</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Narrative Style */}
              <div className="space-y-4">
                <Label className="text-sm font-medium text-slate-300">Estilo Narrativo</Label>
                <Select value={config.narrativeStyle} onValueChange={(value) => setConfig({...config, narrativeStyle: value as any})}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dramatic">Dramático e Intenso</SelectItem>
                    <SelectItem value="humorous">Ligero y Divertido</SelectItem>
                    <SelectItem value="mysterious">Misterioso y Enigmático</SelectItem>
                    <SelectItem value="epic">Épico y Grandioso</SelectItem>
                    <SelectItem value="realistic">Realista y Detallado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Special Parameters */}
            <div className="mt-8 p-6 bg-slate-700/30 rounded-xl border border-slate-600">
              <h4 className="font-semibold mb-4 text-slate-200">Parámetros Específicos</h4>
              <div className="grid md:grid-cols-2 gap-4">
                {adventureConfig.specialParams.map((param) => (
                  <div key={param.key} className="space-y-2">
                    <Label className="text-sm font-medium text-slate-300">{param.label}</Label>
                    <Select 
                      value={config.specialParams?.[param.key] || param.options[0].value}
                      onValueChange={(value) => setConfig({
                        ...config, 
                        specialParams: {...config.specialParams, [param.key]: value}
                      })}
                    >
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {param.options.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </div>

            {/* Start Adventure Button */}
            <div className="mt-8 text-center">
              <Button 
                onClick={handleSubmit}
                className="px-12 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-lg font-semibold transform hover:scale-105 transition-all duration-300"
                data-testid="button-start-adventure"
              >
                <i className="fas fa-play mr-3"></i>
                Comenzar Aventura
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
