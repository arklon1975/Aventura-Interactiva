import { useState } from "react";

interface AdventureSelectorProps {
  onSelectAdventure: (type: string) => void;
}

const adventureTypes = [
  {
    id: "treasure",
    title: "Búsqueda del Tesoro",
    description: "Aventúrate en islas misteriosas, descifra mapas antiguos y enfrenta piratas en busca del tesoro más codiciado de los siete mares.",
    icon: "fas fa-treasure-chest",
    gradient: "from-yellow-600 to-orange-700",
    bgGradient: "from-yellow-800/80 to-orange-900/80",
    textColor: "text-yellow-100",
    descColor: "text-yellow-200",
    accentColor: "text-yellow-300",
    difficulty: "Media",
    difficultyDots: [true, true, false],
    backgroundImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
  },
  {
    id: "space",
    title: "Aventura Espacial",
    description: "Explora galaxias lejanas, contacta civilizaciones alienígenas y navega por los peligros del espacio profundo.",
    icon: "fas fa-rocket",
    gradient: "from-blue-600 to-purple-700",
    bgGradient: "from-blue-800/80 to-purple-900/80",
    textColor: "text-blue-100",
    descColor: "text-blue-200",
    accentColor: "text-blue-300",
    difficulty: "Alta",
    difficultyDots: [true, true, true],
    backgroundImage: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    fontFamily: "font-orbitron"
  },
  {
    id: "fantasy",
    title: "Mundo Fantástico",
    description: "Sumérgete en reinos mágicos, forja alianzas con criaturas místicas y domina antiguos hechizos en tu búsqueda épica.",
    icon: "fas fa-magic",
    gradient: "from-green-600 to-emerald-700",
    bgGradient: "from-green-800/80 to-emerald-900/80",
    textColor: "text-green-100",
    descColor: "text-green-200",
    accentColor: "text-green-300",
    difficulty: "Media",
    difficultyDots: [true, true, false],
    backgroundImage: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    fontFamily: "font-cinzel"
  },
  {
    id: "horror",
    title: "Historia de Terror",
    description: "Atrévete a adentrarte en casas embrujadas, enfrentar tus miedos más profundos y sobrevivir a los horrores que acechan en las sombras.",
    icon: "fas fa-ghost",
    gradient: "from-red-600 to-gray-800",
    bgGradient: "from-red-800/80 to-gray-900/80",
    textColor: "text-red-100",
    descColor: "text-red-200",
    accentColor: "text-red-300",
    difficulty: "Extrema",
    difficultyDots: [true, true, true],
    backgroundImage: "https://images.unsplash.com/photo-1520637836862-4d197d17c53a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    fontFamily: "font-creepster"
  }
];

export default function AdventureSelector({ onSelectAdventure }: AdventureSelectorProps) {
  return (
    <div className="min-h-screen py-12 px-4" data-testid="adventure-selector">
      <div className="container mx-auto max-w-6xl">
        {/* Header Section */}
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 bg-clip-text text-transparent">
            Elige Tu Aventura
          </h2>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Embárcate en una experiencia única donde tus decisiones determinarán tu destino. 
            Selecciona tu aventura favorita y deja que la IA te guíe a través de mundos extraordinarios.
          </p>
        </div>

        {/* Adventure Type Selection */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 mb-12">
          {adventureTypes.map((adventure, index) => (
            <div
              key={adventure.id}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${adventure.gradient} p-1 hover:scale-105 transition-all duration-300 cursor-pointer animate-fade-in`}
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => onSelectAdventure(adventure.id)}
              data-testid={`adventure-card-${adventure.id}`}
            >
              {/* Background image */}
              <div className="absolute inset-0 opacity-30">
                <img 
                  src={adventure.backgroundImage}
                  alt={`${adventure.title} background`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className={`relative bg-gradient-to-br ${adventure.bgGradient} rounded-xl p-8 h-64 flex flex-col justify-between ${adventure.fontFamily || ''}`}>
                <div>
                  <div className="flex items-center mb-4">
                    <i className={`${adventure.icon} text-4xl ${adventure.accentColor} mr-4`}></i>
                    <h3 className={`text-2xl font-bold ${adventure.textColor}`}>
                      {adventure.title}
                    </h3>
                  </div>
                  <p className={`${adventure.descColor} text-sm leading-relaxed ${adventure.fontFamily === 'font-creepster' || adventure.fontFamily === 'font-cinzel' ? 'font-inter' : ''}`}>
                    {adventure.description}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`${adventure.accentColor} text-sm font-medium ${adventure.fontFamily === 'font-creepster' ? 'font-inter' : ''}`}>
                    Dificultad: {adventure.difficulty}
                  </span>
                  <div className="flex space-x-1">
                    {adventure.difficultyDots.map((active, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          active 
                            ? `${adventure.accentColor.replace('text-', 'bg-')}${adventure.id === 'space' ? ' animate-pulse-slow' : ''}${adventure.id === 'fantasy' ? ' animate-glow' : ''}`
                            : adventure.accentColor.replace('text-', 'bg-').replace('300', '600')
                        }`}
                        style={adventure.id === 'space' && active ? { animationDelay: `${i * 0.5}s` } : adventure.id === 'fantasy' && active ? { animationDelay: `${i * 0.3}s` } : {}}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <p className="text-slate-400 text-lg mb-6">
            Selecciona una aventura para comenzar tu viaje personalizado
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center text-slate-300">
              <i className="fas fa-robot mr-2 text-blue-400"></i>
              <span className="text-sm">Narrativa generada por IA</span>
            </div>
            <div className="flex items-center text-slate-300">
              <i className="fas fa-random mr-2 text-green-400"></i>
              <span className="text-sm">Múltiples finales</span>
            </div>
            <div className="flex items-center text-slate-300">
              <i className="fas fa-gamepad mr-2 text-purple-400"></i>
              <span className="text-sm">Decisiones interactivas</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
