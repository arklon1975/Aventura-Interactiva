# Aventuras Interactivas – App IA (Cliente/Servidor)

Aplicación full‑stack que genera aventuras interactivas tipo "Elige tu propia aventura" en español, con ilustraciones para escenas clave y estética retro 8/16‑bit.

## Índice
- Arquitectura
- Características
- Demo local
- Variables de Entorno
- Imágenes 8‑bit
- Accesibilidad (TTS)
- Control de Edad
- Scripts
- Estructura del Proyecto
- Tecnologías
- Créditos / Licencias

## Arquitectura
- Cliente: React + Vite + TypeScript (Wouter, TanStack Query, Tailwind + Radix UI)
- Servidor: Express + TypeScript
- Generación IA: OpenAI (GPT‑4o para texto; DALL·E 3 para imágenes, opcional)
- Almacenamiento: memoria (in‑memory) para estados de juego (intercambiable por DB)
- Estilo: tema retro (CGA/EGA), filtros CRT y pixel‑art

## Características
- Historias dinámicas en español con decisiones y estadísticas de personaje.
- Ilustraciones por escena:
  - IA (DALL·E 3) si está activo.
  - Fallback automático a assets 8‑bit locales o a búsqueda temática.
- Modo retro (scanlines, fuente monoespaciada `VT323`).
- Narración por voz en el cliente (Web Speech API – Text‑to‑Speech).
- Pantalla de control de edad con declaración de responsabilidad y música 8‑bit (WebAudio).

## Demo local
Requisitos: Node 20+

```
# Instalar dependencias
npm install

# Desarrollo (servidor + cliente con Vite en middleware)
npm run dev

# Compilar cliente + servidor
npm run build

# Arrancar compilado (dist/)
npm start
```

El servidor se levanta por defecto en `http://localhost:5000`.

## Variables de Entorno
Coloca estas variables en tu entorno (Replit/host/local):

- OPENAI_API_KEY: clave para generar texto/imagen con OpenAI (opcional si usas solo assets locales)
- ENABLE_OPENAI_IMAGES: `true|false` (por defecto true). Si `false`, no se llama a DALL·E 3
- PREFER_LOCAL_8BIT_ASSETS: `true|false`. Si `true`, el servidor usa primero assets locales
- LOCAL_8BIT_ASSETS_COUNT_TREASURE: número de imágenes disponibles para `treasure` (por defecto 8)
- LOCAL_8BIT_ASSETS_COUNT_SPACE: número de imágenes para `space` (por defecto 8)
- LOCAL_8BIT_ASSETS_COUNT_FANTASY: número de imágenes para `fantasy` (por defecto 8)
- LOCAL_8BIT_ASSETS_COUNT_HORROR: número de imágenes para `horror` (por defecto 8)
- PORT: puerto HTTP (por defecto 5000)

Sugerencias
- Si tienes límites de tasa de OpenAI o sin clave, define `ENABLE_OPENAI_IMAGES=false` y `PREFER_LOCAL_8BIT_ASSETS=true`.

## Imágenes 8‑bit
La app puede usar imágenes locales por defecto. Estructura esperada:

```
client/public/assets/8bit/
  ├─ treasure/
  │   ├─ 1.jpg
  │   ├─ 2.jpg
  │   └─ ...
  ├─ space/
  │   ├─ 1.jpg
  │   └─ ...
  ├─ fantasy/
  │   ├─ 1.jpg
  │   └─ ...
  └─ horror/
      ├─ 1.jpg
      └─ ...
```

- El servidor selecciona la imagen de forma determinista por escena.
- Puedes usar `.png` si lo prefieres (ajusta nombres si es necesario).
- Estilos de imagen retro aplicados automáticamente.

Si no hay imágenes locales, la app usa IA (si está activa) o una búsqueda temática de fallback.

## Accesibilidad (TTS)
- Botones de reproducción/pausa/detener narración en la interfaz de juego.
- Selección de voz del sistema y control de velocidad.
- Basado en Web Speech API (compatibilidad varía según navegador).

## Control de Edad
Al entrar, se muestra una pantalla de verificación:
- Confirmación de ser mayor de 18 años.
- Aceptación de la declaración de responsabilidad (texto editable en `client/src/components/age-gate.tsx`).
- Música 8‑bit opcional con WebAudio (se inicia tras interacción del usuario).

## Scripts
- `npm run dev`: servidor Express con Vite (middleware HMR)
- `npm run build`: compila cliente y bundle del servidor
- `npm start`: ejecuta el servidor compilado (sirviendo `dist/public`)
- `npm run check`: `tsc` sin emitir (typecheck)
- `npm run db:push`: placeholder de Drizzle (no se usa en almacenamiento in‑memory)

## Estructura del Proyecto
```
client/
  public/assets/8bit/{treasure,space,fantasy,horror}/
  src/
    components/
      age-gate.tsx       # Verificación + música 8‑bit
      game-interface.tsx # UI principal de juego
      credits.tsx        # Créditos/atribución
      ui/*               # Componentes Radix/Tailwind
    pages/{home,game,not-found}.tsx
    hooks/
      use-speech-synthesis.ts  # TTS
      use-chiptune.ts          # Música 8‑bit
    lib/{queryClient.ts, utils.ts}
server/
  index.ts          # bootstrap express
  routes.ts         # API: crear aventura, decidir, obtener estado
  services/openai.ts# IA texto/imagen + fallbacks + locales 8‑bit
  storage.ts        # almacenamiento en memoria (intercambiable)
shared/
  schema.ts         # zod + tipos compartidos
```

## Tecnologías
- Frontend: React 18, Vite, TypeScript, Tailwind, Radix UI, Wouter, TanStack Query
- Backend: Express, TypeScript
- IA: OpenAI (GPT‑4o + DALL·E 3) opcional
- Estilo retro: CSS + filtros CRT + conversión a pixel‑art (canvas) de respaldo

## Créditos / Licencias
- Si usas imágenes descargadas de Freepik u otros bancos, revisa su licencia y añade la atribución requerida. Un ejemplo simple se incluye en `client/src/components/credits.tsx`.
- El contenido generado por IA puede variar; incluye un aviso y control de edad en la app.

---
¿Necesitas despliegue en producción (Docker, Railway, Fly.io) o cambiar el almacenamiento a Postgres/Neon con Drizzle? Se puede preparar una plantilla de infraestructura y CI/CD.