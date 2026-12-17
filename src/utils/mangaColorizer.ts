export type MangaColorThemeId =
  | 'anime-fantasia'
  | 'shonen-fogo'
  | 'seinen-noir'
  | 'aquarela'
  | 'original';

export interface MangaColorTheme {
  id: MangaColorThemeId;
  label: string;
  swatch: string;
  // RGB stops for shadow -> midtone -> warm highlight -> sky/ambient tint
  shadow: [number, number, number];
  midtone: [number, number, number];
  highlight: [number, number, number];
  topWash: [number, number, number];
  bottomWash: [number, number, number];
}

export const MANGA_COLOR_THEMES: MangaColorTheme[] = [
  {
    id: 'anime-fantasia',
    label: 'Fantasia Cor',
    swatch: '#d6a25e',
    shadow: [28, 34, 62],       // Deep dungeon indigo
    midtone: [194, 140, 96],    // Warm skin & adventure leather
    highlight: [252, 232, 188], // Golden torchlight parchment
    topWash: [92, 152, 198],    // Cool sky / magic upper wash
    bottomWash: [138, 92, 62],  // Warm earthy lower depth
  },
  {
    id: 'shonen-fogo',
    label: 'Shonen Ação',
    swatch: '#d96b43',
    shadow: [24, 30, 56],
    midtone: [212, 118, 86],
    highlight: [255, 224, 178],
    topWash: [220, 122, 74],
    bottomWash: [56, 86, 148],
  },
  {
    id: 'seinen-noir',
    label: 'Seinen Cinema',
    swatch: '#a68b67',
    shadow: [22, 27, 36],
    midtone: [158, 134, 108],
    highlight: [242, 232, 212],
    topWash: [112, 136, 162],
    bottomWash: [120, 96, 72],
  },
  {
    id: 'aquarela',
    label: 'Aquarela',
    swatch: '#6fa89c',
    shadow: [38, 56, 74],
    midtone: [164, 186, 152],
    highlight: [250, 238, 214],
    topWash: [116, 178, 212],
    bottomWash: [218, 158, 132],
  },
  {
    id: 'original',
    label: 'Original P&B',
    swatch: '#a1a1aa',
    shadow: [18, 18, 20],
    midtone: [128, 128, 130],
    highlight: [246, 245, 242],
    topWash: [240, 240, 240],
    bottomWash: [240, 240, 240],
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Checks if a rendered manga page already has native artist colors (e.g. cover page or color spread).
 */
function isAlreadyColored(data: Uint8ClampedArray): boolean {
  let chromaSum = 0;
  let samples = 0;
  for (let i = 0; i < data.length; i += 64) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    chromaSum += max - min;
    samples += 1;
  }
  return samples > 0 && chromaSum / samples > 16;
}

/**
 * Applies real-time artistic anime/manga colorization onto a canvas while preserving razor-sharp
 * black ink linework and clean readable white speech bubbles, AND extracts a crisp 3D foreground
 * ink-parallax layer!
 */
export function processMangaPageArt(
  sourceCanvas: HTMLCanvasElement,
  colorOutCanvas: HTMLCanvasElement,
  inkLayerCanvas: HTMLCanvasElement,
  themeId: MangaColorThemeId
): void {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  if (w === 0 || h === 0) return;

  colorOutCanvas.width = w;
  colorOutCanvas.height = h;
  inkLayerCanvas.width = w;
  inkLayerCanvas.height = h;

  const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const outCtx = colorOutCanvas.getContext('2d');
  const inkCtx = inkLayerCanvas.getContext('2d');
  if (!srcCtx || !outCtx || !inkCtx) return;

  const srcData = srcCtx.getImageData(0, 0, w, h);
  const outImg = outCtx.createImageData(w, h);
  const inkImg = inkCtx.createImageData(w, h);

  const src = srcData.data;
  const dst = outImg.data;
  const ink = inkImg.data;

  const theme = MANGA_COLOR_THEMES.find((t) => t.id === themeId) ?? MANGA_COLOR_THEMES[0];
  const nativeColor = isAlreadyColored(src);

  for (let y = 0; y < h; y++) {
    const ny = y / h; // 0 top -> 1 bottom
    // Smooth spatial atmospheric wash (top sky/ambient -> bottom ground warmth)
    const washR = lerp(theme.topWash[0], theme.bottomWash[0], ny);
    const washG = lerp(theme.topWash[1], theme.bottomWash[1], ny);
    const washB = lerp(theme.topWash[2], theme.bottomWash[2], ny);

    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r0 = src[idx];
      const g0 = src[idx + 1];
      const b0 = src[idx + 2];
      const a0 = src[idx + 3];

      const lum = r0 * 0.299 + g0 * 0.587 + b0 * 0.114;

      // 1. Colorization output
      if (nativeColor || themeId === 'original') {
        // Keep native cover colors vibrant OR render crisp high-contrast original B&W
        if (nativeColor && themeId !== 'original') {
          const avg = lum;
          const satBoost = 1.18;
          dst[idx] = Math.min(255, Math.max(0, avg + (r0 - avg) * satBoost));
          dst[idx + 1] = Math.min(255, Math.max(0, avg + (g0 - avg) * satBoost));
          dst[idx + 2] = Math.min(255, Math.max(0, avg + (b0 - avg) * satBoost));
          dst[idx + 3] = a0;
        } else {
          dst[idx] = r0;
          dst[idx + 1] = g0;
          dst[idx + 2] = b0;
          dst[idx + 3] = a0;
        }
      } else {
        // B&W Manga Page -> Intelligent Multi-Tone Anime Colorization!
        const nx = x / w;
        // Subtle radial focal warmth in center of page panels
        const dx = nx - 0.5;
        const dy = ny - 0.45;
        const centerFocus = Math.max(0, 1 - Math.hypot(dx, dy) * 1.45);

        if (lum < 42) {
          // Pure crisp ink lines preserved in deep rich ink
          const t = lum / 42;
          dst[idx] = lerp(12, theme.shadow[0] * 0.6, t);
          dst[idx + 1] = lerp(13, theme.shadow[1] * 0.6, t);
          dst[idx + 2] = lerp(18, theme.shadow[2] * 0.65, t);
          dst[idx + 3] = a0;
        } else if (lum > 236) {
          // Pure white speech bubbles & panel borders stay clean & ultra-legible!
          const t = (lum - 236) / 19;
          dst[idx] = lerp(theme.highlight[0], 252, t * 0.85);
          dst[idx + 1] = lerp(theme.highlight[1], 250, t * 0.85);
          dst[idx + 2] = lerp(theme.highlight[2], 246, t * 0.85);
          dst[idx + 3] = a0;
        } else {
          // Rich anime midtone color mapping (screentones, shading, characters, skies)
          const norm = (lum - 42) / (236 - 42); // 0..1
          let cr: number;
          let cg: number;
          let cb: number;
          if (norm < 0.5) {
            const t = norm * 2;
            cr = lerp(theme.shadow[0], theme.midtone[0], t);
            cg = lerp(theme.shadow[1], theme.midtone[1], t);
            cb = lerp(theme.shadow[2], theme.midtone[2], t);
          } else {
            const t = (norm - 0.5) * 2;
            cr = lerp(theme.midtone[0], theme.highlight[0], t);
            cg = lerp(theme.midtone[1], theme.highlight[1], t);
            cb = lerp(theme.midtone[2], theme.highlight[2], t);
          }

          // Blend spatial atmospheric wash subtly so top & bottom panels feel vibrantly alive
          const washWeight = 0.24 * (1 - centerFocus * 0.45) * (1 - Math.abs(norm - 0.5) * 0.9);
          dst[idx] = Math.min(255, lerp(cr, washR, washWeight));
          dst[idx + 1] = Math.min(255, lerp(cg, washG, washWeight));
          dst[idx + 2] = Math.min(255, lerp(cb, washB, washWeight));
          dst[idx + 3] = a0;
        }
      }

      // 2. 3D Foreground Ink & Depth Pop-Out Layer (for true stereo/parallax Z-depth!)
      // Extracts strong ink strokes & character silhouettes in the inner 86% of the page
      const inMargin = x > w * 0.04 && x < w * 0.96 && y > h * 0.03 && y < h * 0.97;
      if (inMargin && lum < 86) {
        const strength = (86 - lum) / 86;
        ink[idx] = dst[idx] * 0.45;
        ink[idx + 1] = dst[idx + 1] * 0.45;
        ink[idx + 2] = dst[idx + 2] * 0.5;
        ink[idx + 3] = Math.min(255, Math.floor(strength * 155));
      } else {
        ink[idx] = 0;
        ink[idx + 1] = 0;
        ink[idx + 2] = 0;
        ink[idx + 3] = 0;
      }
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  inkCtx.putImageData(inkImg, 0, 0);
}
