import { HERO_DEFS } from './constants';
import type { AnimState, HeroId, Player } from './types';

const GRID_W = 48;
const GRID_H = 50;
const PIXEL_SCALE = 2.85; // 50 * 2.85 ≈ 142px visual height matching world proportions
const OUTLINE_COLOR = '#1F140E';

interface PixelPalette {
  skin: string;
  skinDark: string;
  skinLight: string;
  nose: string;
  eye: string;
  hair: string;
  hairDark: string;
  hairLight: string;
  beard?: string;
  beardDark?: string;
  beardLight?: string;
  cap?: string;
  capLight?: string;
  tunic: string;
  tunicDark: string;
  tunicLight: string;
  vest?: string;
  vestDark?: string;
  vestLight?: string;
  vestStripe?: string;
  under: string;
  underDark: string;
  scarf?: string;
  scarfDark?: string;
  sash: string;
  sashDark: string;
  sashLight: string;
  pants: string;
  pantsDark: string;
  pantsLight: string;
  wrap?: string;
  wrapDark?: string;
  bracer?: string;
  bracerDark?: string;
  boot: string;
  bootDark: string;
  bootLight: string;
  pendant?: string;
  pendantLight?: string;
}

const PIXEL_PALETTES: Record<HeroId, PixelPalette> = {
  // Exact match to poriya_6e16ae24.jpg
  porya: {
    skin: '#EBB696',
    skinDark: '#CC8F6E',
    skinLight: '#F7CEB4',
    nose: '#DE8869',
    eye: '#261812',
    hair: '#F2EFE9',
    hairDark: '#C6BEB2',
    hairLight: '#FFFFFF',
    beard: '#F2EFE9',
    beardDark: '#C7BFB2',
    beardLight: '#FFFFFF',
    tunic: '#8A7FA4',
    tunicDark: '#695F83',
    tunicLight: '#A89EC2',
    under: '#85BBD9',
    underDark: '#5F93B3',
    sash: '#6C3152',
    sashDark: '#4B1F38',
    sashLight: '#914870',
    pants: '#756A90',
    pantsDark: '#564C6E',
    pantsLight: '#8E83A8',
    boot: '#56392A',
    bootDark: '#362116',
    bootLight: '#73503D',
  },
  // Exact match to safi_0c39d698.webp
  safi: {
    skin: '#E7AF8A',
    skinDark: '#C48863',
    skinLight: '#F4C7A8',
    nose: '#D18C68',
    eye: '#1F1511',
    hair: '#2B211C',
    hairDark: '#17110E',
    hairLight: '#473830',
    tunic: '#EFE6D2',
    tunicDark: '#CCC0A8',
    tunicLight: '#F9F4E8',
    vest: '#C2A16D',
    vestDark: '#967848',
    vestLight: '#D8BC8E',
    vestStripe: '#F4ECE0',
    under: '#EFE6D2',
    underDark: '#CCC0A8',
    sash: '#AB3328',
    sashDark: '#751F17',
    sashLight: '#D14F40',
    pants: '#5C4739',
    pantsDark: '#3D2E24',
    pantsLight: '#755D4C',
    wrap: '#ECE3D2',
    wrapDark: '#7C6550',
    boot: '#573623',
    bootDark: '#361F13',
    bootLight: '#784E36',
  },
  // Exact match to yavar_74c4a954.webp
  yavar: {
    skin: '#E8B08C',
    skinDark: '#C78B67',
    skinLight: '#F5C9AA',
    nose: '#D48F6B',
    eye: '#1F1511',
    hair: '#8B4729',
    hairDark: '#5E2B14',
    hairLight: '#B0623F',
    tunic: '#48979F',
    tunicDark: '#306E75',
    tunicLight: '#6AB8C0',
    under: '#E9DC9E',
    underDark: '#C7B875',
    sash: '#D18936',
    sashDark: '#9B601C',
    sashLight: '#ECAA54',
    pants: '#A89167',
    pantsDark: '#7E6A47',
    pantsLight: '#C2AC82',
    bracer: '#A87547',
    bracerDark: '#6B4423',
    boot: '#764B2E',
    bootDark: '#4D2E1A',
    bootLight: '#966542',
    pendant: '#4E8245',
    pendantLight: '#7AB36B',
  },
  // Exact match to mofrad_d1a7b229.jpeg
  mofrad: {
    skin: '#EBB893',
    skinDark: '#CA936C',
    skinLight: '#F7CEAE',
    nose: '#D99672',
    eye: '#1F1511',
    hair: '#B0853E',
    hairDark: '#7D5B25',
    hairLight: '#D6AA59',
    beard: '#8C6730',
    beardDark: '#593F1A',
    cap: '#D95A3B',
    capLight: '#F28060',
    tunic: '#F2C94C',
    tunicDark: '#C99D28',
    tunicLight: '#FFE47B',
    vest: '#C9362C',
    vestDark: '#91201A',
    vestLight: '#E3564A',
    under: '#F2C94C',
    underDark: '#C99D28',
    scarf: '#C96336',
    scarfDark: '#933F1C',
    sash: '#D46631',
    sashDark: '#9B4218',
    sashLight: '#EC8650',
    pants: '#5E3D2E',
    pantsDark: '#3D251B',
    pantsLight: '#7A5340',
    wrap: '#F2E9DA',
    wrapDark: '#A08F7A',
    bracer: '#B8432E',
    bracerDark: '#7D291A',
    boot: '#C4602F',
    bootDark: '#8C3B17',
    bootLight: '#E07F4B',
  },
};

class PixelGrid {
  public readonly w: number;
  public readonly h: number;
  private readonly cells: Array<string | null>;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.cells = new Array(w * h).fill(null);
  }

  public clear() {
    this.cells.fill(null);
  }

  public get(x: number, y: number): string | null {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return null;
    return this.cells[iy * this.w + ix];
  }

  public px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    this.cells[iy * this.w + ix] = color;
  }

  public rect(x: number, y: number, w: number, h: number, color: string) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = Math.round(x + w);
    const y1 = Math.round(y + h);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.px(px, py, color);
      }
    }
  }

  public ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    const minX = Math.floor(cx - rx - 1);
    const maxX = Math.ceil(cx + rx + 1);
    const minY = Math.floor(cy - ry - 1);
    const maxY = Math.ceil(cy + ry + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          this.px(x, y, color);
        }
      }
    }
  }

  public line(x0: number, y0: number, x1: number, y1: number, thickness: number, color: string) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1) * 2;
    const r = Math.max(0.5, thickness * 0.5);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      if (thickness <= 1.2) {
        this.px(px, py, color);
      } else {
        this.ellipse(px, py, r, r, color);
      }
    }
  }

  public flushWithOutline(ctx: CanvasRenderingContext2D, outlineColor = OUTLINE_COLOR) {
    ctx.clearRect(0, 0, this.w, this.h);
    // Pass 1: crisp 4-neighbor outer pixel silhouette outline
    ctx.fillStyle = outlineColor;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.cells[y * this.w + x] !== null) continue;
        if (
          (x > 0 && this.cells[y * this.w + (x - 1)] !== null) ||
          (x < this.w - 1 && this.cells[y * this.w + (x + 1)] !== null) ||
          (y > 0 && this.cells[(y - 1) * this.w + x] !== null) ||
          (y < this.h - 1 && this.cells[(y + 1) * this.w + x] !== null)
        ) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    // Pass 2: crisp inner pixel art colors
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const c = this.cells[y * this.w + x];
        if (c !== null) {
          ctx.fillStyle = c;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
}

// Shared reusable offscreen buffer for zero GC pressure during 60fps gameplay
let sharedGrid: PixelGrid | null = null;
let sharedCanvas: HTMLCanvasElement | null = null;
let sharedCtx: CanvasRenderingContext2D | null = null;

function getSpriteBuffer() {
  if (!sharedCanvas) {
    sharedCanvas = document.createElement('canvas');
    sharedCanvas.width = GRID_W;
    sharedCanvas.height = GRID_H;
    sharedCtx = sharedCanvas.getContext('2d');
    sharedGrid = new PixelGrid(GRID_W, GRID_H);
  }
  return { canvas: sharedCanvas, ctx: sharedCtx!, grid: sharedGrid! };
}

interface PoseData {
  torsoX: number;
  torsoY: number;
  headX: number;
  headY: number;
  lLegX: number;
  lFootX: number;
  lFootY: number;
  rLegX: number;
  rFootX: number;
  rFootY: number;
  lArmX: number;
  lArmY: number;
  rArmX: number;
  rArmY: number;
  mood: 'calm' | 'fierce' | 'hurt' | 'proud' | 'block';
  scarfWave: number;
}

function getPose(anim: AnimState, t: number): PoseData {
  const bob = Math.floor((Math.sin(t * 4) + 1) * 0.55); // subtle 1px breathing bob
  const walkFrame = Math.floor(t * 8) % 4;
  const runFrame = Math.floor(t * 13) % 4;

  const base: PoseData = {
    torsoX: 23,
    torsoY: 20 + bob,
    headX: 23,
    headY: 11 + bob,
    lLegX: 19,
    lFootX: 18,
    lFootY: 46,
    rLegX: 27,
    rFootX: 28,
    rFootY: 46,
    lArmX: 14,
    lArmY: 31 + bob,
    rArmX: 33,
    rArmY: 30 + bob,
    mood: 'calm',
    scarfWave: Math.round(Math.sin(t * 5)),
  };

  switch (anim) {
    case 'idle':
      return base;
    case 'walk': {
      const stride = [0, 5, 0, -5][walkFrame];
      const liftL = walkFrame === 1 ? -2 : 0;
      const liftR = walkFrame === 3 ? -2 : 0;
      const wb = walkFrame % 2 === 1 ? -1 : 0;
      return {
        ...base,
        torsoY: 20 + wb,
        headY: 11 + wb,
        lFootX: 22 - stride,
        lFootY: 46 + liftL,
        rFootX: 24 + stride,
        rFootY: 46 + liftR,
        lArmX: 18 + Math.round(stride * 0.9),
        lArmY: 31 + wb,
        rArmX: 29 - Math.round(stride * 0.9),
        rArmY: 30 + wb,
        scarfWave: walkFrame % 2 === 0 ? -1 : 1,
      };
    }
    case 'run': {
      const stride = [6, 8, -6, -8][runFrame];
      const liftL = runFrame < 2 ? -3 : 0;
      const liftR = runFrame >= 2 ? -3 : 0;
      const rb = runFrame % 2 === 0 ? -2 : 0;
      return {
        ...base,
        torsoX: 24,
        torsoY: 19 + rb,
        headX: 25,
        headY: 10 + rb,
        lFootX: 22 - stride,
        lFootY: 45 + liftL,
        rFootX: 24 + stride,
        rFootY: 45 + liftR,
        lArmX: 15 + Math.round(stride * 0.8),
        lArmY: 28 + rb,
        rArmX: 33 - Math.round(stride * 0.8),
        rArmY: 26 + rb,
        mood: 'fierce',
        scarfWave: -2,
      };
    }
    case 'punch1':
      return {
        ...base,
        torsoX: 25,
        headX: 26,
        lFootX: 16,
        rFootX: 30,
        lArmX: 17,
        lArmY: 25,
        rArmX: 43,
        rArmY: 22,
        mood: 'fierce',
        scarfWave: -2,
      };
    case 'punch2':
      return {
        ...base,
        torsoX: 26,
        headX: 27,
        lFootX: 15,
        rFootX: 31,
        lArmX: 44,
        lArmY: 20,
        rArmX: 16,
        rArmY: 27,
        mood: 'fierce',
        scarfWave: -3,
      };
    case 'punch3':
      return {
        ...base,
        torsoX: 25,
        torsoY: 18,
        headX: 26,
        headY: 9,
        lFootX: 16,
        rFootX: 30,
        rFootY: 43,
        lArmX: 16,
        lArmY: 26,
        rArmX: 38,
        rArmY: 8,
        mood: 'fierce',
        scarfWave: -2,
      };
    case 'kick':
      return {
        ...base,
        torsoX: 21,
        torsoY: 19,
        headX: 21,
        headY: 10,
        lFootX: 17,
        lFootY: 46,
        rLegX: 32,
        rFootX: 43,
        rFootY: 27,
        lArmX: 10,
        lArmY: 24,
        rArmX: 29,
        rArmY: 18,
        mood: 'fierce',
        scarfWave: -2,
      };
    case 'special': {
      const sp = Math.floor(t * 16) % 2 === 0;
      return {
        ...base,
        torsoY: sp ? 17 : 19,
        headY: sp ? 8 : 10,
        lFootX: 13,
        lFootY: 40,
        rFootX: 33,
        rFootY: 41,
        lArmX: 6,
        lArmY: sp ? 20 : 25,
        rArmX: 42,
        rArmY: sp ? 25 : 20,
        mood: 'fierce',
        scarfWave: sp ? -3 : 3,
      };
    }
    case 'block':
      return {
        ...base,
        torsoX: 22,
        torsoY: 21,
        headX: 22,
        headY: 12,
        lFootX: 16,
        rFootX: 29,
        lArmX: 28,
        lArmY: 20,
        rArmX: 30,
        rArmY: 17,
        mood: 'block',
        scarfWave: 0,
      };
    case 'jump':
      return {
        ...base,
        torsoY: 18,
        headY: 9,
        lFootX: 17,
        lFootY: 40,
        rFootX: 29,
        rFootY: 38,
        lArmX: 12,
        lArmY: 20,
        rArmX: 34,
        rArmY: 18,
        mood: 'calm',
        scarfWave: -2,
      };
    case 'fall':
      return {
        ...base,
        torsoY: 19,
        headY: 10,
        lFootX: 16,
        lFootY: 44,
        rFootX: 30,
        rFootY: 42,
        lArmX: 11,
        lArmY: 16,
        rArmX: 35,
        rArmY: 15,
        mood: 'calm',
        scarfWave: 2,
      };
    case 'hurt':
      return {
        ...base,
        torsoX: 20,
        torsoY: 21,
        headX: 18,
        headY: 12,
        lFootX: 15,
        rFootX: 28,
        lArmX: 13,
        lArmY: 20,
        rArmX: 28,
        rArmY: 19,
        mood: 'hurt',
        scarfWave: 2,
      };
    case 'victory': {
      const vp = Math.floor(t * 5) % 2;
      return {
        ...base,
        torsoY: 19 - vp,
        headY: 10 - vp,
        lFootX: 18,
        rFootX: 28,
        lArmX: 12,
        lArmY: 9 - vp,
        rArmX: 34,
        rArmY: 9 - vp,
        mood: 'proud',
        scarfWave: 1,
      };
    }
    case 'defeat':
      return {
        ...base,
        torsoX: 22,
        torsoY: 28,
        headX: 24,
        headY: 20,
        lFootX: 15,
        lFootY: 46,
        rFootX: 29,
        rFootY: 46,
        lArmX: 16,
        lArmY: 38,
        rArmX: 31,
        rArmY: 40,
        mood: 'hurt',
        scarfWave: 0,
      };
  }
}

function drawHeroHeadPixels(
  g: PixelGrid,
  heroId: HeroId,
  p: PixelPalette,
  hx: number,
  hy: number,
  mood: PoseData['mood']
) {
  // Back hair layer
  if (heroId === 'porya') {
    g.ellipse(hx - 6, hy + 2, 3.2, 4.2, p.hairDark);
    g.ellipse(hx - 5, hy + 1, 2.8, 3.4, p.hair);
    g.ellipse(hx + 5, hy + 2, 2.2, 3.2, p.hairDark);
  } else if (heroId === 'yavar') {
    // Shoulder-length chestnut hair sweeping behind jaw
    g.rect(hx - 7, hy - 3, 4, 10, p.hairDark);
    g.rect(hx - 6, hy - 4, 3, 9, p.hair);
    g.rect(hx + 4, hy - 2, 3, 8, p.hairDark);
  }

  // Ear
  g.rect(hx - 5, hy, 2, 3, p.skinDark);

  // Face shape tailored to each character
  if (heroId === 'safi') {
    // Square muscular jaw (safi_0c39d698.webp)
    g.rect(hx - 4, hy - 4, 10, 9, p.skin);
    g.rect(hx - 4, hy + 3, 10, 2, p.skinDark);
    g.rect(hx - 3, hy - 5, 8, 2, p.skin);
    g.rect(hx - 3, hy - 4, 5, 2, p.skinLight);
  } else if (heroId === 'mofrad') {
    // Lean oval youthful face (mofrad_d1a7b229.jpeg)
    g.ellipse(hx + 0.5, hy + 0.5, 4.4, 5.2, p.skin);
    g.rect(hx - 2, hy + 3, 5, 2, p.skinDark);
    g.rect(hx - 2, hy - 3, 3, 2, p.skinLight);
  } else if (heroId === 'yavar') {
    // Determined strong jaw (yavar_74c4a954.webp)
    g.ellipse(hx + 0.5, hy, 4.8, 5.0, p.skin);
    g.rect(hx - 3, hy + 3, 7, 2, p.skinDark);
    g.rect(hx - 2, hy - 3, 4, 2, p.skinLight);
  } else {
    // Porya round warm face (poriya_6e16ae24.jpg)
    g.ellipse(hx + 0.5, hy, 5.2, 4.8, p.skin);
    g.rect(hx - 2, hy - 3, 5, 2, p.skinLight);
  }

  // Hair & Headwear per exact reference
  if (heroId === 'porya') {
    // White swept crown hair
    g.rect(hx - 5, hy - 6, 11, 2, p.hair);
    g.rect(hx - 4, hy - 7, 9, 1, p.hairLight);
    g.rect(hx - 6, hy - 4, 2, 4, p.hair);
  } else if (heroId === 'safi') {
    // Close-cropped dark buzzcut
    g.rect(hx - 4, hy - 6, 9, 2, p.hair);
    g.rect(hx - 5, hy - 5, 11, 2, p.hair);
    g.rect(hx - 3, hy - 6, 4, 1, p.hairLight);
  } else if (heroId === 'yavar') {
    // Parted flowing chestnut bangs
    g.rect(hx - 6, hy - 6, 12, 3, p.hair);
    g.rect(hx - 4, hy - 7, 8, 1, p.hairLight);
    g.rect(hx - 6, hy - 4, 3, 4, p.hair);
    g.rect(hx + 4, hy - 4, 2, 3, p.hairDark);
    g.px(hx, hy - 4, p.hairDark);
    g.px(hx + 1, hy - 4, p.skin); // center hair part
  } else {
    // Mofrad: iconic tilted red-orange pointed cap knot + sweeping golden side tuft!
    g.rect(hx - 2, hy - 9, 4, 3, p.cap!);
    g.px(hx - 1, hy - 10, p.cap!);
    g.px(hx, hy - 9, p.capLight!);
    g.px(hx + 1, hy - 8, p.cap!);
    // Golden-blonde swept hair tuft curving dramatically to front-right
    g.ellipse(hx + 1, hy - 4.5, 5.5, 2.8, p.hair);
    g.rect(hx + 3, hy - 4, 4, 5, p.hair);
    g.rect(hx + 4, hy - 1, 2, 3, p.hairDark);
    g.rect(hx - 2, hy - 6, 5, 1, p.hairLight);
  }

  // Eyes
  if (mood === 'hurt') {
    g.px(hx - 1, hy - 1, p.eye);
    g.px(hx, hy, p.eye);
    g.px(hx + 3, hy - 1, p.eye);
    g.px(hx + 2, hy, p.eye);
  } else if (mood === 'proud') {
    g.rect(hx - 1, hy - 1, 2, 1, p.eye);
    g.rect(hx + 2, hy - 1, 2, 1, p.eye);
  } else {
    g.px(hx - 1, hy - 1, '#FFFFFF');
    g.px(hx, hy - 1, p.eye);
    g.px(hx + 2, hy - 1, '#FFFFFF');
    g.px(hx + 3, hy - 1, p.eye);
  }

  // Eyebrows
  const browColor = heroId === 'porya' ? p.hairLight : heroId === 'mofrad' ? '#5E4222' : p.hair;
  if (mood === 'fierce' || mood === 'block') {
    g.rect(hx - 2, hy - 3, 2, 1, browColor);
    g.px(hx, hy - 2, browColor);
    g.px(hx + 2, hy - 2, browColor);
    g.rect(hx + 3, hy - 3, 2, 1, browColor);
  } else {
    g.rect(hx - 2, hy - 3, 3, 1, browColor);
    g.rect(hx + 2, hy - 3, 3, 1, browColor);
    if (heroId === 'porya') {
      g.px(hx - 2, hy - 2, p.hair);
      g.px(hx + 4, hy - 2, p.hair);
    }
  }

  // Nose
  if (heroId === 'porya') {
    // Signature rosy bulbous nose
    g.rect(hx + 1, hy, 3, 2, p.nose);
    g.px(hx + 2, hy, '#F2AE96');
  } else {
    g.rect(hx + 1, hy, 2, 2, p.nose);
  }

  // Facial hair exact to each card
  if (heroId === 'porya') {
    // Full rounded white beard + twin curled mustache
    g.ellipse(hx + 1, hy + 4.5, 5.8, 3.8, p.beardDark!);
    g.ellipse(hx + 1, hy + 3.5, 5.2, 3.2, p.beard!);
    g.rect(hx - 2, hy + 2, 6, 2, p.beardLight!);
    g.px(hx - 3, hy + 2, p.beardLight!);
    g.px(hx + 5, hy + 2, p.beardLight!);
  } else if (heroId === 'mofrad') {
    // Thin dark pencil mustache + pointed triangular chin goatee!
    g.rect(hx - 1, hy + 2, 2, 1, '#4A311D');
    g.rect(hx + 2, hy + 2, 2, 1, '#4A311D');
    g.rect(hx, hy + 4, 2, 2, p.beard!);
    g.px(hx + 1, hy + 6, p.beardDark!);
  } else {
    // Safi & Yavar are clean-shaven with determined mouths
    g.rect(hx, hy + 3, 3, 1, mood === 'fierce' ? '#703D2D' : '#8A5643');
  }
}

function drawHeroFramePixels(
  g: PixelGrid,
  heroId: HeroId,
  pose: PoseData,
  flash: boolean
) {
  g.clear();
  const base = PIXEL_PALETTES[heroId];
  const p: PixelPalette = flash
    ? {
        ...base,
        skin: '#FFF2E8',
        skinDark: '#F5D6C4',
        tunic: '#FFFFFF',
        tunicDark: '#F0E4DC',
        tunicLight: '#FFFFFF',
        vest: base.vest ? '#FFF5EE' : undefined,
      }
    : base;

  const isPorya = heroId === 'porya';
  const isSafi = heroId === 'safi';
  const isYavar = heroId === 'yavar';
  const isMofrad = heroId === 'mofrad';

  const tx = pose.torsoX;
  const ty = pose.torsoY;
  const hipY = ty + 12;
  const legThickness = isPorya ? 6 : isMofrad ? 4 : 5;
  const torsoHalfW = isPorya ? 9 : isSafi ? 9 : isYavar ? 8 : 6;

  // --- BACK LEG ---
  g.line(tx - 3, hipY + 1, pose.lFootX, pose.lFootY - 4, legThickness, p.pantsDark);
  // Lower leg (wraps for Safi & Mofrad, tall boots for Yavar, robe skirt for Porya)
  if (p.wrap) {
    g.line(
      (tx - 3 + pose.lFootX) * 0.5,
      (hipY + 1 + pose.lFootY - 4) * 0.5,
      pose.lFootX,
      pose.lFootY - 1,
      4,
      p.wrap
    );
    g.px(pose.lFootX - 1, pose.lFootY - 4, p.wrapDark!);
    g.px(pose.lFootX + 1, pose.lFootY - 2, p.wrapDark!);
  } else if (isYavar) {
    g.line(
      (tx - 3 + pose.lFootX) * 0.5,
      (hipY + 2 + pose.lFootY) * 0.5,
      pose.lFootX,
      pose.lFootY - 1,
      4,
      p.bootDark
    );
  }
  // Back shoe
  g.rect(pose.lFootX - 2, pose.lFootY - 2, 6, 3, p.bootDark);
  g.px(pose.lFootX + 4, pose.lFootY - 2, p.boot);

  // --- BACK ARM ---
  const backUpperColor = isPorya ? p.tunicDark : isYavar ? p.tunicDark : p.underDark;
  const backForeColor = isPorya ? p.tunicDark : p.skinDark;
  const elbowLX = (tx - torsoHalfW + pose.lArmX) * 0.5;
  const elbowLY = (ty - 1 + pose.lArmY) * 0.5;
  g.line(tx - torsoHalfW + 1, ty - 2, elbowLX, elbowLY, isPorya ? 5 : 4, backUpperColor);
  g.line(elbowLX, elbowLY, pose.lArmX, pose.lArmY, isPorya ? 5 : 3.4, backForeColor);
  if (p.bracer) {
    g.rect(pose.lArmX - 1, pose.lArmY - 2, 3, 2, p.bracerDark!);
  }
  g.ellipse(pose.lArmX, pose.lArmY, 2.2, 2.2, p.skinDark);

  // --- FRONT LEG ---
  g.line(tx + 3, hipY + 1, pose.rFootX, pose.rFootY - 4, legThickness, p.pants);
  g.line(tx + 4, hipY + 2, pose.rFootX + 1, pose.rFootY - 6, 2, p.pantsLight);
  if (p.wrap) {
    const midX = Math.round((tx + 3 + pose.rFootX) * 0.5);
    const midY = Math.round((hipY + 1 + pose.rFootY - 3) * 0.5);
    g.line(midX, midY, pose.rFootX, pose.rFootY - 1, 4, p.wrap);
    g.px(pose.rFootX - 1, pose.rFootY - 5, p.wrapDark!);
    g.px(pose.rFootX + 1, pose.rFootY - 4, p.wrapDark!);
    g.px(pose.rFootX - 1, pose.rFootY - 2, p.wrapDark!);
    g.px(pose.rFootX + 1, pose.rFootY - 2, p.wrapDark!);
  } else if (isYavar) {
    const midX = Math.round((tx + 3 + pose.rFootX) * 0.5);
    const midY = Math.round((hipY + 2 + pose.rFootY) * 0.5);
    g.line(midX, midY, pose.rFootX, pose.rFootY - 1, 4.2, p.boot);
    g.px(midX + 1, midY + 1, p.bootLight);
  }
  // Front shoe (pointed upturned Persian leather shoe)
  g.rect(pose.rFootX - 2, pose.rFootY - 2, 7, 3, p.boot);
  g.px(pose.rFootX + 5, pose.rFootY - 3, p.bootLight);
  g.rect(pose.rFootX - 2, pose.rFootY, 7, 1, p.bootDark);

  // --- TORSO OUTFITS (Exact match to each uploaded reference card!) ---
  if (isPorya) {
    // Full-length dusty-lavender wrap qaba robe!
    g.rect(tx - 8, ty + 11, 17, 11, p.tunic);
    g.rect(tx - 9, ty + 18, 19, 4, p.tunicDark);
    g.rect(tx - 9, ty - 4, 19, 15, p.tunic);
    g.rect(tx - 9, ty - 4, 3, 22, p.tunicDark);
    g.rect(tx + 7, ty - 4, 3, 15, p.tunicLight);
    // Sky-blue inner V-collar
    g.rect(tx - 2, ty - 4, 5, 2, p.under);
    g.rect(tx - 1, ty - 2, 3, 2, p.under);
    g.px(tx, ty, p.underDark);
    // Diagonal wrap seam crossing chest
    g.line(tx + 3, ty - 3, tx - 3, ty + 10, 1, p.tunicDark);
    g.line(tx - 3, ty + 12, tx - 2, ty + 21, 1, p.tunicDark);
  } else if (isSafi) {
    // Cream undershirt + khaki open vest with TWO vertical cream stripes on each side!
    g.rect(tx - 8, ty - 4, 17, 19, p.under);
    g.rect(tx - 7, ty + 12, 15, 3, p.underDark);
    // Left & Right khaki open vest panels
    g.rect(tx - 9, ty - 4, 7, 20, p.vest!);
    g.rect(tx + 3, ty - 4, 7, 20, p.vest!);
    g.rect(tx - 9, ty - 4, 2, 19, p.vestDark!);
    g.rect(tx + 8, ty - 4, 2, 19, p.vestLight!);
    // Signature TWO vertical cream stripes on EACH vest shoulder!
    g.rect(tx - 7, ty - 4, 1, 9, p.vestStripe!);
    g.rect(tx - 5, ty - 4, 1, 9, p.vestStripe!);
    g.rect(tx + 4, ty - 4, 1, 9, p.vestStripe!);
    g.rect(tx + 6, ty - 4, 1, 9, p.vestStripe!);
  } else if (isYavar) {
    // Sea-teal V-neck short tunic + pale cream-yellow inner neckline + green jade pendant!
    g.rect(tx - 8, ty - 4, 17, 20, p.tunic);
    g.rect(tx - 8, ty - 4, 3, 20, p.tunicDark);
    g.rect(tx + 6, ty - 4, 3, 18, p.tunicLight);
    // Pale cream-yellow inner V-neckline
    g.rect(tx - 3, ty - 4, 7, 3, p.under);
    g.rect(tx - 2, ty - 1, 5, 2, p.under);
    g.px(tx, ty + 1, p.underDark);
    // Signature dark cord + two green jade stone beads pendant!
    g.px(tx - 2, ty - 3, '#332418');
    g.px(tx + 2, ty - 3, '#332418');
    g.px(tx - 1, ty - 1, '#332418');
    g.px(tx + 1, ty - 1, '#332418');
    g.rect(tx, ty - 1, 2, 3, p.pendant!);
    g.px(tx - 1, ty + 1, p.pendant!);
    g.px(tx + 1, ty, p.pendantLight!);
  } else {
    // Mofrad: golden-yellow tunic + bright crimson open vest + wrapped rust-orange scarf!
    g.rect(tx - 6, ty - 4, 13, 21, p.under);
    g.rect(tx - 7, ty + 12, 15, 5, p.under);
    g.rect(tx - 7, ty + 15, 15, 2, p.tunicDark);
    // Bright crimson sleeveless vest
    g.rect(tx - 7, ty - 4, 5, 12, p.vest!);
    g.rect(tx + 3, ty - 4, 5, 12, p.vest!);
    g.rect(tx - 7, ty - 4, 1, 12, p.vestDark!);
    g.rect(tx + 7, ty - 4, 1, 11, p.vestLight!);
    // Wrapped rust-orange neck scarf + dangling animated tail!
    g.rect(tx - 5, ty - 6, 11, 3, p.scarf!);
    g.rect(tx - 4, ty - 4, 9, 1, p.scarfDark!);
    g.rect(tx + 2 + Math.round(pose.scarfWave * 0.4), ty - 3, 2, 6, p.scarf!);
    g.px(tx + 2 + Math.round(pose.scarfWave * 0.6), ty + 2, p.scarfDark!);
  }

  // --- WAIST SASH (plum Porya, crimson Safi, ochre Yavar, orange Mofrad) ---
  const sashW = isPorya ? 19 : isSafi ? 19 : isYavar ? 17 : 14;
  const sashX = tx - Math.floor(sashW / 2);
  g.rect(sashX, ty + 8, sashW, 4, p.sash);
  g.rect(sashX, ty + 8, sashW, 1, p.sashLight);
  g.rect(sashX, ty + 11, sashW, 1, p.sashDark);

  // --- HEAD ---
  drawHeroHeadPixels(g, heroId, p, pose.headX, pose.headY, pose.mood);

  // --- FRONT ARM ---
  const frontUpperColor = isPorya ? p.tunic : isYavar ? p.tunic : p.under;
  const frontForeColor = isPorya ? p.tunic : p.skin;
  const elbowRX = (tx + torsoHalfW + pose.rArmX) * 0.5;
  const elbowRY = (ty - 1 + pose.rArmY) * 0.5;
  g.line(tx + torsoHalfW - 1, ty - 2, elbowRX, elbowRY, isPorya ? 5 : 4.2, frontUpperColor);
  g.line(elbowRX, elbowRY, pose.rArmX, pose.rArmY, isPorya ? 5 : 3.6, frontForeColor);
  if (isYavar || isMofrad) {
    g.rect(pose.rArmX - 1, pose.rArmY - 2, 3, 2, p.bracer!);
  }
  g.ellipse(pose.rArmX, pose.rArmY, isSafi || isYavar ? 2.5 : 2.2, isSafi || isYavar ? 2.5 : 2.2, p.skin);
  g.px(pose.rArmX - 1, pose.rArmY - 1, p.skinLight);
}

export function drawPixelHero(ctx: CanvasRenderingContext2D, player: Player, time: number) {
  const { canvas, ctx: sCtx, grid } = getSpriteBuffer();
  const heroId: HeroId = player.heroId || 'porya';
  const heroDef = HERO_DEFS[heroId] || HERO_DEFS.porya;

  const cx = player.x + player.w * 0.5;
  const footY = player.y + player.h;

  // Ground shadow
  ctx.save();
  const shadowScale = Math.max(0.45, Math.min(1, 1 - Math.max(0, 580 - footY) / 380));
  ctx.fillStyle = 'rgba(26, 18, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(cx, Math.min(footY + 2, 582), 34 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Special hero-colored aura glow
  if (player.anim === 'special') {
    const grad = ctx.createRadialGradient(cx, player.y + 62, 10, cx, player.y + 62, 86);
    grad.addColorStop(0, `${heroDef.specialColor}AA`);
    grad.addColorStop(0.6, `${heroDef.specialAccent}44`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, player.y + 62, 86, 0, Math.PI * 2);
    ctx.fill();
  }

  const pose = getPose(player.anim, player.animTimer);
  drawHeroFramePixels(grid, heroId, pose, player.hitFlash > 0);
  grid.flushWithOutline(sCtx, OUTLINE_COLOR);

  ctx.translate(cx, footY);
  ctx.scale(player.facing, 1);

  if (player.invulnTimer > 0 && player.hitFlash <= 0 && Math.floor(time * 18) % 2 === 0 && player.anim !== 'defeat') {
    ctx.globalAlpha = 0.65;
  }

  // Blit ultra-crisp nearest-neighbor pixel sprite!
  ctx.imageSmoothingEnabled = false;
  const drawW = Math.round(GRID_W * PIXEL_SCALE);
  const drawH = Math.round(GRID_H * PIXEL_SCALE);
  ctx.drawImage(canvas, -Math.round(drawW * 0.5), -drawH + 9, drawW, drawH);

  // Crisp blocky pixel action effects (smears / parry arc / special ring)
  if (player.anim === 'punch1' || player.anim === 'punch2' || player.anim === 'punch3') {
    ctx.fillStyle = 'rgba(255, 232, 150, 0.85)';
    ctx.fillRect(34, -76, 20, 6);
    ctx.fillRect(46, -82, 18, 6);
    ctx.fillRect(40, -68, 22, 5);
  } else if (player.anim === 'kick') {
    ctx.fillStyle = 'rgba(255, 220, 120, 0.85)';
    ctx.fillRect(30, -68, 28, 7);
    ctx.fillRect(44, -75, 22, 6);
    ctx.fillRect(36, -58, 20, 5);
  } else if (player.anim === 'special') {
    ctx.strokeStyle = heroDef.specialColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, -58, 78, 20, Math.sin(player.animTimer * 18) * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = heroDef.specialAccent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -58, 62, 14, -Math.sin(player.animTimer * 18) * 0.22, 0, Math.PI * 2);
    ctx.stroke();
  } else if (player.anim === 'block') {
    ctx.strokeStyle = player.parryWindow > 0 ? '#FFE27D' : '#53C3C9';
    ctx.lineWidth = player.parryWindow > 0 ? 6 : 4;
    ctx.beginPath();
    ctx.arc(16, -64, 52, -0.95, 0.95);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderPixelHeroPortraitToCanvas(
  canvas: HTMLCanvasElement,
  heroId: HeroId,
  anim: AnimState = 'idle',
  t = 0,
  fullBody = false
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { canvas: sprCanvas, ctx: sCtx, grid } = getSpriteBuffer();
  const pose = getPose(anim, t);
  drawHeroFramePixels(grid, heroId, pose, false);
  grid.flushWithOutline(sCtx, OUTLINE_COLOR);

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Warm Persian arch portrait backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, heroId === 'porya' ? '#4F4466' : heroId === 'yavar' ? '#254C52' : heroId === 'safi' ? '#4B3A2C' : '#5E2B22');
  bg.addColorStop(1, '#1E1510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.imageSmoothingEnabled = false;
  if (fullBody) {
    const scale = Math.min(w / GRID_W, h / GRID_H) * 0.98;
    const dw = Math.round(GRID_W * scale);
    const dh = Math.round(GRID_H * scale);
    ctx.drawImage(sprCanvas, Math.round((w - dw) * 0.5), Math.round(h - dh), dw, dh);
  } else {
    // Tight crisp head-and-shoulders crop centered on the face
    const sx = 10;
    const sy = heroId === 'mofrad' ? 0 : 2;
    const sw = 28;
    const sh = 28;
    ctx.drawImage(sprCanvas, sx, sy, sw, sh, 0, 0, w, h);
  }
}
