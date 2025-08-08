import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Convierte una imagen a estilo pixel-art usando canvas (posterización + escalado nearest-neighbor)
export async function toPixelArt(url: string, targetWidth = 320, targetHeight = 200): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // puede fallar por CORS, en tal caso devolvemos la original
    img.onload = () => {
      try {
        const off = document.createElement('canvas');
        const ctx = off.getContext('2d');
        if (!ctx) return resolve(url);
        off.width = targetWidth;
        off.height = targetHeight;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const data = imageData.data;
        // Paleta EGA simple (16 colores)
        const palette = [
          [0,0,0],[0,0,170],[0,170,0],[0,170,170],
          [170,0,0],[170,0,170],[170,85,0],[170,170,170],
          [85,85,85],[85,85,255],[85,255,85],[85,255,255],
          [255,85,85],[255,85,255],[255,255,85],[255,255,255]
        ];
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i+1], b = data[i+2];
          let best = 0; let bestDist = Infinity;
          for (let p = 0; p < palette.length; p++) {
            const [pr, pg, pb] = palette[p];
            const d = (r-pr)*(r-pr) + (g-pg)*(g-pg) + (b-pb)*(b-pb);
            if (d < bestDist) { bestDist = d; best = p; }
          }
          const [nr, ng, nb] = palette[best];
          data[i] = nr; data[i+1] = ng; data[i+2] = nb;
        }
        ctx.putImageData(imageData, 0, 0);

        const out = document.createElement('canvas');
        const octx = out.getContext('2d');
        if (!octx) return resolve(url);
        out.width = targetWidth * 3;
        out.height = targetHeight * 3;
        octx.imageSmoothingEnabled = false;
        octx.drawImage(off, 0, 0, out.width, out.height);
        resolve(out.toDataURL('image/png'));
      } catch {
        resolve(url);
      }
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}
