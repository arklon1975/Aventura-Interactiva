import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import useChiptune from "@/hooks/use-chiptune";

interface AgeGateProps {
  onConfirm: () => void;
}

export default function AgeGate({ onConfirm }: AgeGateProps) {
  const [isAdult, setIsAdult] = useState(false);
  const [acceptsResponsibility, setAcceptsResponsibility] = useState(false);
  const chip = useChiptune();

  const canContinue = isAdult && acceptsResponsibility;

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white retro-ui px-4">
      <Card className="retro-panel max-w-2xl w-full">
        <CardContent className="p-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{fontFamily: 'VT323, monospace'}}>Acceso para Mayores de 18</h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Este juego genera historias interactivas con IA que pueden incluir temática de terror, riesgo, violencia sugerida o situaciones intensas propias de aventuras. 
              Al continuar, confirmas que eres mayor de 18 años y aceptas la siguiente declaración de responsabilidad.
            </p>
          </div>

          <div className="bg-black border border-slate-600 p-4 text-sm leading-relaxed max-h-64 overflow-auto retro-story">
            <p className="mb-3">
              DECLARACIÓN DE RESPONSABILIDAD DEL USUARIO:
            </p>
            <p className="mb-3">
              Declaro bajo mi responsabilidad que soy mayor de 18 años. Comprendo que el contenido de esta experiencia interactiva es generado por una inteligencia artificial y puede incluir escenas intensas o no aptas para menores. 
              Al acceder, acepto que mi participación es voluntaria y eximo a los desarrolladores y operadores de responsabilidad por cualquier malestar, interpretación o impacto derivado del contenido generado.
            </p>
            <p>
              Si no cumples con este requisito o no estás de acuerdo, debes abandonar esta página.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Checkbox id="adult" checked={isAdult} onCheckedChange={(v) => setIsAdult(Boolean(v))} />
              <Label htmlFor="adult">Confirmo que tengo 18 años o más</Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox id="responsibility" checked={acceptsResponsibility} onCheckedChange={(v) => setAcceptsResponsibility(Boolean(v))} />
              <Label htmlFor="responsibility">Acepto la declaración de responsabilidad</Label>
            </div>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <Button
                type="button"
                variant="secondary"
                className="retro-button"
                onClick={() => chip.isPlaying ? void chip.pause() : void chip.play()}
                disabled={!chip.supported}
              >
                <i className={`fas ${chip.isPlaying ? 'fa-pause' : 'fa-music'} mr-2`} />
                {chip.isPlaying ? 'Pausar música' : 'Reproducir música 8-bit'}
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Volumen</span>
                <input
                  type="range"
                  min={0}
                  max={0.3}
                  step={0.01}
                  value={chip.volume}
                  onChange={(e) => chip.setVolume(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <a className="text-slate-400 text-sm underline" href="https://www.google.com" target="_blank" rel="noreferrer">Salir</a>
            <Button className="retro-button" disabled={!canContinue} onClick={() => { void chip.stop(); onConfirm(); }}>
              Entrar al Juego
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

