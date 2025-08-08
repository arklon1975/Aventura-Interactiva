import { Card, CardContent } from "@/components/ui/card";

export default function Credits() {
  return (
    <Card className="retro-panel mt-6">
      <CardContent className="p-4 text-xs text-slate-400">
        Recursos gráficos 8‑bit proporcionados por terceros. Si utilizas imágenes de Freepik, recuerda mantener la atribución requerida por su licencia.
        <a href="https://www.freepik.es/fotos-vectores-gratis/8bit" target="_blank" rel="noreferrer" className="underline ml-1">Freepik - 8bit</a>.
      </CardContent>
    </Card>
  );
}

