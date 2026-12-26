import { HERO_DEFS, INK_COLOR } from './constants';
import type { AnimState, HeroId, Player } from './types';

function celLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  fill: string,
  shadow?: string,
  outline = INK_COLOR
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Outer ink stroke
  ctx.strokeStyle = outline;
  ctx.lineWidth = thickness + 5.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Base fill
  ctx.strokeStyle = fill;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Cel highlight / soft volume rim
  if (shadow) {
    ctx.strokeStyle = shadow;
    ctx.lineWidth = Math.max(2, thickness * 0.28);
    ctx.beginPath();
    ctx.moveTo(x1 + 1.5, y1 + 1.5);
    ctx.lineTo(x2 + 1.5, y2 + 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSmoothFist(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  skin: string,
  skinShadow: string
) {
  ctx.save();
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Soft inner shadow crescent
  ctx.fillStyle = skinShadow;
  ctx.beginPath();
  ctx.arc(x + r * 0.14, y + r * 0.2, r * 0.68, 0.2, Math.PI * 1.1);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Knuckle groove
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.45, y - r * 0.12);
  ctx.quadraticCurveTo(x, y - r * 0.28, x + r * 0.45, y - r * 0.12);
  ctx.stroke();
  ctx.restore();
}

interface ArtHeroPalette {
  skin: string;
  skinShadow: string;
  skinHighlight: string;
  noseColor: string;
  hairMain: string;
  hairShadow: string;
  hairHighlight: string;
  robeMain: string;
  robeShadow: string;
  robeHighlight: string;
  underShirt: string;
  underShadow: string;
  sash: string;
  sashStripe: string;
  sashDark: string;
  trousers: string;
  trousersShadow: string;
  boots: string;
  bootsHighlight: string;
  wristWrap: string;
  torsoScale: number;
  shoulderWidth: number;
  headScale: number;
  longSleeves: boolean;
  legWraps: boolean;
}

const ART_PALETTES: Record<HeroId, ArtHeroPalette> = {
  // Exact match to poriya_6e16ae24.jpg
  porya: {
    skin: '#EBB796',
    skinShadow: '#CF9070',
    skinHighlight: '#F7D2B9',
    noseColor: '#E19071',
    hairMain: '#F2EFEA',
    hairShadow: '#C7BFB4',
    hairHighlight: '#FFFFFF',
    robeMain: '#8A7FA4',
    robeShadow: '#6A6084',
    robeHighlight: '#A69BC0',
    underShirt: '#8BBAD8',
    underShadow: '#6594B3',
    sash: '#6C3152',
    sashStripe: '#934C73',
    sashDark: '#4B1F38',
    trousers: '#766B91',
    trousersShadow: '#584E70',
    boots: '#56392A',
    bootsHighlight: '#75523F',
    wristWrap: '#8A7FA4',
    torsoScale: 1.07,
    shoulderWidth: 34,
    headScale: 1.02,
    longSleeves: true,
    legWraps: false,
  },
  // Exact match to safi_0c39d698.webp
  safi: {
    skin: '#E7AF8A',
    skinShadow: '#C68964',
    skinHighlight: '#F5C9AA',
    noseColor: '#D68E6B',
    hairMain: '#2C221D',
    hairShadow: '#18120F',
    hairHighlight: '#4A3B33',
    robeMain: '#C1A16D',
    robeShadow: '#987A4A',
    robeHighlight: '#D9BE91',
    underShirt: '#EFE6D2',
    underShadow: '#CFC3AB',
    sash: '#AB3328',
    sashStripe: '#D14F40',
    sashDark: '#751F17',
    trousers: '#5B4739',
    trousersShadow: '#3D2F25',
    boots: '#573623',
    bootsHighlight: '#784E35',
    wristWrap: '#E7AF8A',
    torsoScale: 1.08,
    shoulderWidth: 32,
    headScale: 0.99,
    longSleeves: false,
    legWraps: true,
  },
  // Exact match to yavar_74c4a954.webp
  yavar: {
    skin: '#E8B18D',
    skinShadow: '#C88C68',
    skinHighlight: '#F6CBAE',
    noseColor: '#D8926E',
    hairMain: '#8A482B',
    hairShadow: '#5F2C15',
    hairHighlight: '#B06340',
    robeMain: '#47949C',
    robeShadow: '#316E75',
    robeHighlight: '#6AB8C0',
    underShirt: '#E7DA9C',
    underShadow: '#C9BA77',
    sash: '#D18936',
    sashStripe: '#EBA953',
    sashDark: '#995E1B',
    trousers: '#A79067',
    trousersShadow: '#7E6A47',
    boots: '#764B2E',
    bootsHighlight: '#966542',
    wristWrap: '#A87547',
    torsoScale: 1.03,
    shoulderWidth: 30,
    headScale: 0.99,
    longSleeves: false,
    legWraps: false,
  },
  // Exact match to mofrad_d1a7b229.jpeg
  mofrad: {
    skin: '#EBB893',
    skinShadow: '#CA936C',
    skinHighlight: '#F8D0B1',
    noseColor: '#DB9874',
    hairMain: '#B0853E',
    hairShadow: '#7D5B25',
    hairHighlight: '#D4A555',
    robeMain: '#C9362C',
    robeShadow: '#94211A',
    robeHighlight: '#E3564A',
    underShirt: '#F2C94C',
    underShadow: '#CAA02B',
    sash: '#D46631',
    sashStripe: '#EC8650',
    sashDark: '#994018',
    trousers: '#5E3D2E',
    trousersShadow: '#3E261C',
    boots: '#C05E2F',
    bootsHighlight: '#E07F4B',
    wristWrap: '#B8432E',
    torsoScale: 0.95,
    shoulderWidth: 25,
    headScale: 0.98,
    longSleeves: false,
    legWraps: true,
  },
};

function drawArtHead(
  ctx: CanvasRenderingContext2D,
  heroId: HeroId,
  mood: 'calm' | 'fierce' | 'hurt' | 'proud' | 'block',
  sway: number
) {
  const st = ART_PALETTES[heroId];
  const { skin, skinShadow, skinHighlight, noseColor, hairMain, hairShadow, hairHighlight } = st;

  ctx.save();
  ctx.scale(st.headScale, st.headScale);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Back hair layer
  if (heroId === 'porya') {
    ctx.fillStyle = hairShadow;
    ctx.beginPath();
    ctx.moveTo(-20, -2);
    ctx.quadraticCurveTo(-32 - sway * 0.6, 11, -26 - sway * 0.8, 21);
    ctx.quadraticCurveTo(-16, 20, -9, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-18, -7);
    ctx.quadraticCurveTo(-27 - sway * 0.4, 5, -22 - sway * 0.5, 15);
    ctx.quadraticCurveTo(-12, 15, -6, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (heroId === 'yavar') {
    ctx.fillStyle = hairShadow;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.quadraticCurveTo(-26 - sway * 0.3, 8, -22 - sway * 0.4, 22);
    ctx.lineTo(-10, 19);
    ctx.lineTo(-7, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Ear
  ctx.fillStyle = skinShadow;
  ctx.beginPath();
  ctx.ellipse(-14, 1, 5.2, 7.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head / Jaw
  ctx.fillStyle = skin;
  ctx.beginPath();
  if (heroId === 'safi') {
    ctx.moveTo(-15.5, -16);
    ctx.quadraticCurveTo(2, -23.5, 17.5, -15);
    ctx.lineTo(18.5, 9);
    ctx.quadraticCurveTo(15.5, 20.5, 4, 20.5);
    ctx.quadraticCurveTo(-12.5, 20.5, -16.5, 10);
    ctx.closePath();
  } else if (heroId === 'mofrad') {
    ctx.ellipse(2, 0, 15.8, 20, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(2, -1, 18.2, 19.8, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // Soft cel cheek/forehead highlight
  ctx.fillStyle = skinHighlight;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(6, -11, 8, 4.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();

  // Hair / Headwear
  if (heroId === 'porya') {
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-16.5, -6);
    ctx.quadraticCurveTo(-14.5, -22.5, 3, -22.5);
    ctx.quadraticCurveTo(18.5, -21.5, 18.5, -9);
    ctx.quadraticCurveTo(8, -14.5, -3, -13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hairHighlight;
    ctx.beginPath();
    ctx.ellipse(2, -17, 10, 3.2, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.beginPath();
    ctx.moveTo(-16.5, -6);
    ctx.quadraticCurveTo(-14.5, -22.5, 3, -22.5);
    ctx.quadraticCurveTo(18.5, -21.5, 18.5, -9);
    ctx.quadraticCurveTo(8, -14.5, -3, -13);
    ctx.closePath();
    ctx.stroke();
  } else if (heroId === 'safi') {
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(-15.5, -23, 2, -23.5);
    ctx.quadraticCurveTo(17.5, -22.5, 17.5, -9);
    ctx.quadraticCurveTo(8, -14.8, -4, -13.5);
    ctx.quadraticCurveTo(-12, -12, -16, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle buzzcut sheen
    ctx.strokeStyle = hairHighlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(3, -13, 8.5, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.4;
  } else if (heroId === 'yavar') {
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-17.5, -2);
    ctx.quadraticCurveTo(-19.5, -24.5, 3, -24.5);
    ctx.quadraticCurveTo(21.5, -22.5, 20.5, -6);
    ctx.quadraticCurveTo(14, -11.5, 8, -13.2);
    ctx.quadraticCurveTo(2, -10.5, -4, -14.2);
    ctx.quadraticCurveTo(-12, -10.2, -17.5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Front chestnut sheen
    ctx.strokeStyle = hairHighlight;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, -19);
    ctx.quadraticCurveTo(4, -22, 13, -17);
    ctx.stroke();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.4;
    // Side hair lock
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-17.5, -8);
    ctx.quadraticCurveTo(-19.5, 8.5, -14.5, 19);
    ctx.lineTo(-9, 14.5);
    ctx.quadraticCurveTo(-10, 4, -11, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Mofrad: tilted red-orange pointed cap knot + sweeping golden tuft
    ctx.fillStyle = '#D95A3B';
    ctx.beginPath();
    ctx.moveTo(-8, -18);
    ctx.quadraticCurveTo(-4, -32, 4.5, -28);
    ctx.quadraticCurveTo(9.5, -22, 6, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-14.5, -10);
    ctx.quadraticCurveTo(-10, -25, 12.5, -21.5);
    ctx.quadraticCurveTo(26, -14, 21.5, 5.5);
    ctx.quadraticCurveTo(16, 4, 13, -6);
    ctx.quadraticCurveTo(6, -12, -4, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = hairHighlight;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-4, -17.5);
    ctx.quadraticCurveTo(11, -18.5, 17.5, -5.5);
    ctx.stroke();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.4;
  }

  // Eyes
  if (mood === 'hurt') {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-2, -5.5);
    ctx.lineTo(3.5, -3);
    ctx.lineTo(-2, -0.5);
    ctx.moveTo(13, -5.5);
    ctx.lineTo(8.5, -3);
    ctx.lineTo(13, -0.5);
    ctx.stroke();
  } else if (mood === 'proud') {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(1, -2.5, 3, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11.5, -2.5, 2.8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(1, -3, 3.4, 2.7, 0, 0, Math.PI * 2);
    ctx.ellipse(11.5, -3, 3.1, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(2.1, -3, 1.85, 0, Math.PI * 2);
    ctx.arc(12.3, -3, 1.75, 0, Math.PI * 2);
    ctx.fill();
    // Crisp eye catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(2.8, -3.7, 0.7, 0, Math.PI * 2);
    ctx.arc(12.9, -3.7, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  const browTilt =
    mood === 'fierce' || mood === 'block'
      ? 2.8
      : mood === 'hurt'
        ? -2.2
        : mood === 'proud'
          ? -1.4
          : heroId === 'safi' || heroId === 'yavar'
            ? 1.9
            : 0.7;
  ctx.fillStyle = heroId === 'porya' ? '#F5F2EC' : heroId === 'mofrad' ? '#5E4222' : hairMain;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = heroId === 'mofrad' ? 1.4 : 1.8;
  ctx.beginPath();
  ctx.moveTo(-5, -9.8 - browTilt * 0.5);
  ctx.lineTo(5.8, -9 + browTilt * 0.65);
  ctx.lineTo(5.8, -5.5 + browTilt * 0.5);
  ctx.lineTo(-5, -6.1 - browTilt * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(7.4, -9 + browTilt * 0.65);
  ctx.lineTo(17.2, -9.8 - browTilt * 0.5);
  ctx.lineTo(17.2, -6.1 - browTilt * 0.4);
  ctx.lineTo(7.4, -5.5 + browTilt * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Nose
  ctx.fillStyle = noseColor;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(
    9.6,
    2.2,
    heroId === 'porya' ? 6.6 : heroId === 'mofrad' ? 4.2 : 5.2,
    heroId === 'porya' ? 5.3 : 4.2,
    0.08,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.stroke();

  // Facial hair exact to each card
  if (heroId === 'porya') {
    ctx.fillStyle = hairShadow;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-14.5, 3);
    ctx.quadraticCurveTo(-17.5 - sway * 0.4, 18.5, -3 - sway * 0.25, 26.5);
    ctx.quadraticCurveTo(10, 29.5, 20.5, 19);
    ctx.quadraticCurveTo(22.5, 10, 17, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-12.5, 2);
    ctx.quadraticCurveTo(-13.5 - sway * 0.3, 15.5, -2 - sway * 0.2, 21.5);
    ctx.quadraticCurveTo(10, 24.5, 19, 16.5);
    ctx.quadraticCurveTo(20.5, 9, 16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curled twin white mustache
    ctx.fillStyle = '#FAF8F4';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(9, 4.5);
    ctx.quadraticCurveTo(1, 2.5, -3.5, 9.5);
    ctx.quadraticCurveTo(-1.5, 15, 7, 13.4);
    ctx.quadraticCurveTo(10, 12, 11.5, 9.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10.5, 4.5);
    ctx.quadraticCurveTo(17.5, 2.5, 21.5, 9);
    ctx.quadraticCurveTo(19.5, 14.5, 12.5, 13.2);
    ctx.quadraticCurveTo(9.5, 11.8, 10, 8.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (heroId === 'mofrad') {
    ctx.strokeStyle = '#4A311D';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(2, 9.5);
    ctx.quadraticCurveTo(8, 7.2, 15.5, 9.5);
    ctx.stroke();
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(5.5, 14.5);
    ctx.lineTo(12, 14.5);
    ctx.lineTo(9, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (mood === 'fierce') {
      ctx.moveTo(3, 12);
      ctx.lineTo(14.5, 10.5);
    } else if (mood === 'hurt') {
      ctx.arc(8.5, 14.5, 4, Math.PI * 1.1, Math.PI * 1.9);
    } else {
      ctx.moveTo(3, 11.5);
      ctx.quadraticCurveTo(9, 10, 14, 11.8);
    }
    ctx.stroke();
  }

  ctx.restore();
}

export function drawArtHero(ctx: CanvasRenderingContext2D, p: Player, time: number) {
  ctx.save();
  const cx = p.x + p.w * 0.5;
  const footY = p.y + p.h;
  const st = ART_PALETTES[p.heroId] || ART_PALETTES.porya;
  const heroDef = HERO_DEFS[p.heroId] || HERO_DEFS.porya;

  // Ground shadow
  const shadowScale = Math.max(0.45, Math.min(1, 1 - Math.max(0, 580 - footY) / 380));
  ctx.fillStyle = 'rgba(26, 18, 12, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, Math.min(footY + 2, 582), 34 * st.torsoScale * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Special hero-colored aura glow
  if (p.anim === 'special') {
    const grad = ctx.createRadialGradient(cx, p.y + 62, 10, cx, p.y + 62, 86);
    grad.addColorStop(0, `${heroDef.specialColor}99`);
    grad.addColorStop(0.65, `${heroDef.specialAccent}44`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, p.y + 62, 86, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(cx, footY);
  ctx.scale(p.facing, 1);

  if (p.invulnTimer > 0 && p.hitFlash <= 0 && Math.floor(time * 18) % 2 === 0 && p.anim !== 'defeat') {
    ctx.globalAlpha = 0.65;
  }

  const t = p.animTimer;
  const anim: AnimState = p.anim;
  const robeMain = p.hitFlash > 0 ? '#FFE5D9' : st.robeMain;
  const robeShadow = p.hitFlash > 0 ? '#F2B8A6' : st.robeShadow;
  const robeHighlight = p.hitFlash > 0 ? '#FFFFFF' : st.robeHighlight;
  const underShirt = p.hitFlash > 0 ? '#FFF6EC' : st.underShirt;
  const skin = p.hitFlash > 0 ? '#FFF0E8' : st.skin;
  const skinShadow = p.hitFlash > 0 ? '#F2CFC0' : st.skinShadow;
  const sw = st.shoulderWidth;

  let bodyX = 0;
  let bodyY = -60;
  let bodyTilt = 0;
  let headX = 2;
  let headY = -38;
  let mood: 'calm' | 'fierce' | 'hurt' | 'proud' | 'block' = 'calm';
  let sway = Math.sin(t * 2.6) * 1.6;

  let lKneeX = -10, lKneeY = -28, lFootX = -12, lFootY = -6;
  let rKneeX = 11, rKneeY = -28, rFootX = 13, rFootY = -6;
  let lElbowX = -22, lElbowY = -8, lHandX = -16, lHandY = 12;
  let rElbowX = 22, rElbowY = -8, rHandX = 20, rHandY = 10;

  let smear: 'punch' | 'kick' | 'special' | null = null;
  let showBlockArc = false;

  switch (anim) {
    case 'idle': {
      const b = Math.sin(t * 3.1);
      bodyY = -60 + b * 2.2;
      lHandY = 12 + b * 1.8;
      rHandY = 10 + b * 2;
      lElbowX = -23; lElbowY = -6 + b;
      rElbowX = 24; rElbowY = -6 + b;
      lHandX = -19; rHandX = 24;
      break;
    }
    case 'walk': {
      const s = Math.sin(t * 8.5);
      const c = Math.cos(t * 8.5);
      bodyY = -60 - Math.abs(s) * 4;
      bodyTilt = 0.08;
      sway = 2.5 + Math.abs(s) * 2;
      lKneeX = s * 14; lFootX = s * 22; lFootY = -6 - Math.max(0, c) * 9;
      rKneeX = -s * 14; rFootX = -s * 22; rFootY = -6 - Math.max(0, -c) * 9;
      lElbowX = -18 - s * 14; lHandX = -10 - s * 20; lHandY = 8 - Math.abs(s) * 3;
      rElbowX = 18 + s * 14; rHandX = 24 + s * 18; rHandY = 6 - Math.abs(s) * 3;
      break;
    }
    case 'run': {
      const s = Math.sin(t * 14);
      const c = Math.cos(t * 14);
      bodyY = -57 - Math.abs(s) * 7;
      bodyTilt = 0.24;
      sway = 7 + Math.sin(t * 18) * 3;
      mood = 'fierce';
      lKneeX = s * 22; lFootX = s * 32; lFootY = -6 - Math.max(0, c) * 16;
      rKneeX = -s * 22; rFootX = -s * 32; rFootY = -6 - Math.max(0, -c) * 16;
      lElbowX = -20 - s * 20; lHandX = -24 - s * 24; lHandY = 2;
      rElbowX = 22 + s * 18; rHandX = 32 + s * 20; rHandY = -2;
      break;
    }
    case 'punch1': {
      mood = 'fierce'; bodyX = 8; bodyTilt = 0.14; sway = 5;
      lElbowX = -14; lElbowY = -4; lHandX = -8; lHandY = -12;
      rElbowX = 28; rElbowY = -12; rHandX = 64; rHandY = -14;
      lFootX = -18; rFootX = 22; smear = 'punch';
      break;
    }
    case 'punch2': {
      mood = 'fierce'; bodyX = 12; bodyTilt = 0.22; sway = 6;
      lElbowX = 32; lElbowY = -16; lHandX = 72; lHandY = -18;
      rElbowX = -22; rElbowY = -6; rHandX = -18; rHandY = 2;
      lFootX = -22; rFootX = 26; smear = 'punch';
      break;
    }
    case 'punch3': {
      mood = 'fierce'; bodyX = 10; bodyY = -68; bodyTilt = -0.1; sway = 4;
      lElbowX = -20; lElbowY = 0; lHandX = -12; lHandY = -6;
      rElbowX = 30; rElbowY = -24; rHandX = 48; rHandY = -62;
      lFootX = -16; rFootX = 20; rFootY = -14; smear = 'punch';
      break;
    }
    case 'kick': {
      mood = 'fierce'; bodyX = -4; bodyY = -62; bodyTilt = -0.22; sway = -3;
      lKneeX = -12; lFootX = -14; lFootY = -6;
      rKneeX = 32; rKneeY = -38; rFootX = 68; rFootY = -44;
      lElbowX = -28; lHandX = -32; lHandY = -8;
      rElbowX = 10; rHandX = 16; rHandY = -18; smear = 'kick';
      break;
    }
    case 'special': {
      mood = 'fierce';
      const spin = t * 18;
      bodyY = -65 - Math.abs(Math.sin(t * 9)) * 14;
      bodyTilt = Math.sin(spin) * 0.28; sway = 10;
      lElbowX = -34; lElbowY = -14; lHandX = -62; lHandY = -8;
      rElbowX = 34; rElbowY = -14; rHandX = 64; rHandY = -10;
      lKneeX = -24; lFootX = -34; lFootY = -22;
      rKneeX = 24; rFootX = 34; rFootY = -18; smear = 'special';
      break;
    }
    case 'block': {
      mood = 'block'; bodyY = -54; bodyTilt = -0.06;
      lKneeX = -16; lFootX = -20; rKneeX = 14; rFootX = 18;
      lElbowX = 12; lElbowY = -4; lHandX = 18; lHandY = -28;
      rElbowX = 20; rElbowY = -8; rHandX = 22; rHandY = -34;
      showBlockArc = true;
      break;
    }
    case 'jump': {
      mood = 'calm'; bodyY = -64; bodyTilt = 0.1; sway = 5;
      lKneeX = -8; lKneeY = -32; lFootX = -18; lFootY = -16;
      rKneeX = 18; rKneeY = -34; rFootX = 16; rFootY = -22;
      lElbowX = -26; lHandX = -22; lHandY = -20;
      rElbowX = 24; rHandX = 28; rHandY = -24;
      break;
    }
    case 'fall': {
      mood = 'calm'; bodyY = -62; bodyTilt = -0.05; sway = -2;
      lKneeX = -14; lKneeY = -28; lFootX = -18; lFootY = -8;
      rKneeX = 12; rKneeY = -24; rFootX = 18; rFootY = -6;
      lElbowX = -30; lHandX = -34; lHandY = -18;
      rElbowX = 26; rHandX = 32; rHandY = -20;
      break;
    }
    case 'hurt': {
      mood = 'hurt'; bodyX = -12; bodyY = -55; bodyTilt = -0.28; sway = -6;
      lKneeX = -16; lFootX = -20; rKneeX = 8; rFootX = 12;
      lElbowX = -24; lHandX = -12; lHandY = -20;
      rElbowX = 16; rHandX = 12; rHandY = -24;
      break;
    }
    case 'victory': {
      mood = 'proud';
      const pump = Math.sin(t * 5) * 4;
      bodyY = -62 + pump * 0.4; sway = Math.sin(t * 3) * 2;
      lElbowX = -28; lElbowY = -28; lHandX = -30; lHandY = -58 + pump;
      rElbowX = 28; rElbowY = -28; rHandX = 30; rHandY = -58 - pump;
      lFootX = -16; rFootX = 16;
      break;
    }
    case 'defeat': {
      mood = 'hurt'; bodyY = -36; bodyTilt = 0.28; headY = -30; headX = 6; sway = 1;
      lKneeX = -12; lKneeY = -10; lFootX = -28; lFootY = -5;
      rKneeX = 18; rKneeY = -22; rFootX = 16; rFootY = -5;
      lElbowX = -10; lHandX = 8; lHandY = 14;
      rElbowX = 20; rHandX = 28; rHandY = 24;
      break;
    }
  }

  const calfColor = st.legWraps ? '#F0E8D7' : p.heroId === 'yavar' ? st.boots : st.trousers;
  const upperArmColor = st.longSleeves ? robeShadow : p.heroId === 'safi' || p.heroId === 'mofrad' ? underShirt : robeShadow;
  const lowerArmColor = st.longSleeves ? robeShadow : skin;

  // Back leg
  celLimb(ctx, -10 + bodyX * 0.3, bodyY + 18, lKneeX, lKneeY, p.heroId === 'porya' ? 19 : 17.5, st.trousers, st.trousersShadow);
  celLimb(ctx, lKneeX, lKneeY, lFootX, lFootY, p.heroId === 'yavar' ? 15.5 : 14, calfColor);
  if (st.legWraps) {
    ctx.strokeStyle = 'rgba(72, 54, 42, 0.58)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(lKneeX - 5, lKneeY + 4); ctx.lineTo(lFootX + 5, lFootY - 12);
    ctx.moveTo(lKneeX + 5, lKneeY + 10); ctx.lineTo(lFootX - 5, lFootY - 5);
    ctx.stroke();
  }
  ctx.fillStyle = st.boots;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(lFootX + 5, lFootY + 2, 13.5, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back arm
  celLimb(ctx, -16 + bodyX, bodyY - 12, lElbowX + bodyX, lElbowY + bodyY, st.longSleeves ? 17.5 : 15, upperArmColor);
  celLimb(ctx, lElbowX + bodyX, lElbowY + bodyY, lHandX + bodyX, lHandY + bodyY, st.longSleeves ? 16.5 : 13, lowerArmColor, skinShadow);
  drawSmoothFist(ctx, lHandX + bodyX, lHandY + bodyY, p.heroId === 'safi' ? 9.5 : 8.5, skin, skinShadow);

  // Front leg
  celLimb(ctx, 10 + bodyX * 0.3, bodyY + 18, rKneeX, rKneeY, p.heroId === 'porya' ? 19.5 : 18, st.trousers, st.trousersShadow);
  celLimb(ctx, rKneeX, rKneeY, rFootX, rFootY, p.heroId === 'yavar' ? 16 : 15, calfColor);
  if (st.legWraps) {
    ctx.strokeStyle = 'rgba(72, 54, 42, 0.58)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(rKneeX - 5, rKneeY + 4); ctx.lineTo(rFootX + 5, rFootY - 12);
    ctx.moveTo(rKneeX + 5, rKneeY + 10); ctx.lineTo(rFootX - 5, rFootY - 5);
    ctx.stroke();
  }
  ctx.fillStyle = st.boots;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(rFootX + 6, rFootY + 2, 14.5, 7.5, anim === 'kick' ? -0.3 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = st.bootsHighlight;
  ctx.beginPath();
  ctx.ellipse(rFootX + 8, rFootY - 0.5, 6, 2.5, anim === 'kick' ? -0.3 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso outfit (exact match to each reference card)
  ctx.save();
  ctx.translate(bodyX, bodyY);
  ctx.rotate(bodyTilt);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';

  if (p.heroId === 'porya') {
    // Full-length dusty lavender wrap qaba robe
    ctx.fillStyle = robeMain;
    ctx.beginPath();
    ctx.moveTo(-26, 14); ctx.lineTo(26, 14); ctx.lineTo(32, 50);
    ctx.quadraticCurveTo(0, 55, -30, 50); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = robeMain;
    ctx.beginPath();
    ctx.moveTo(-sw, -22); ctx.quadraticCurveTo(0, -30, sw, -22);
    ctx.lineTo(sw - 6, 16); ctx.lineTo(-(sw - 6), 16); ctx.closePath();
    ctx.fill();
    // Cel shoulder highlight
    ctx.fillStyle = robeHighlight;
    ctx.beginPath();
    ctx.moveTo(-sw + 3, -21); ctx.quadraticCurveTo(-8, -26, 16, -21); ctx.lineTo(14, -14); ctx.lineTo(-sw + 5, -14); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-sw, -22); ctx.quadraticCurveTo(0, -30, sw, -22);
    ctx.lineTo(sw - 6, 16); ctx.lineTo(-(sw - 6), 16); ctx.closePath();
    ctx.stroke();

    // Soft sky-blue inner V-collar
    ctx.fillStyle = underShirt;
    ctx.beginPath();
    ctx.moveTo(-10, -24); ctx.lineTo(12, -24); ctx.lineTo(3, -1); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Diagonal wrap seam
    ctx.beginPath();
    ctx.moveTo(12, -23); ctx.lineTo(-14, 15); ctx.lineTo(-12, 49);
    ctx.stroke();
  } else if (p.heroId === 'safi') {
    // Cream undershirt + khaki open vest with TWO vertical cream stripes on each side
    ctx.fillStyle = underShirt;
    ctx.beginPath();
    ctx.moveTo(-(sw - 2), -22); ctx.lineTo(sw - 2, -22);
    ctx.lineTo(sw - 4, 34); ctx.lineTo(-(sw - 4), 34); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = robeMain;
    ctx.beginPath();
    ctx.moveTo(-(sw - 1), -23); ctx.lineTo(-8, -23); ctx.lineTo(-8, 36); ctx.lineTo(-(sw + 2), 34); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sw - 1, -23); ctx.lineTo(10, -23); ctx.lineTo(10, 36); ctx.lineTo(sw + 2, 34); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Signature vertical cream stripes on both vest shoulders
    ctx.fillStyle = '#F4EDE0';
    ctx.fillRect(-23.5, -22, 4.2, 33);
    ctx.fillRect(-16, -22, 4.2, 33);
    ctx.fillRect(14, -22, 4.2, 33);
    ctx.fillRect(21.5, -22, 4.2, 33);
  } else if (p.heroId === 'yavar') {
    // Sea-teal V-neck short tunic + pale cream-yellow inner neckline + green double-stone jade pendant
    ctx.fillStyle = robeMain;
    ctx.beginPath();
    ctx.moveTo(-sw, -22); ctx.quadraticCurveTo(0, -29, sw, -22);
    ctx.lineTo(sw - 3, 36); ctx.lineTo(-(sw - 3), 36); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = robeHighlight;
    ctx.beginPath();
    ctx.moveTo(-sw + 4, -21); ctx.quadraticCurveTo(0, -26, sw - 4, -21); ctx.lineTo(sw - 6, -13); ctx.lineTo(-sw + 6, -13); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-sw, -22); ctx.quadraticCurveTo(0, -29, sw, -22);
    ctx.lineTo(sw - 3, 36); ctx.lineTo(-(sw - 3), 36); ctx.closePath();
    ctx.stroke();

    // Pale cream-yellow V-neck undershirt
    ctx.fillStyle = underShirt;
    ctx.beginPath();
    ctx.moveTo(-11, -23); ctx.lineTo(13, -23); ctx.lineTo(3, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Signature dark cord + green jade double-stone pendant
    ctx.strokeStyle = '#332418';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-7, -23); ctx.lineTo(2, -7); ctx.lineTo(10, -23);
    ctx.stroke();
    ctx.fillStyle = '#53824A';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(3, -5, 5.2, 6.2, 0.2, 0, Math.PI * 2);
    ctx.ellipse(-2.2, -3, 3.4, 4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.6;
  } else {
    // Mofrad: golden-yellow tunic + bright crimson open vest + wrapped rust-orange neck scarf
    ctx.fillStyle = underShirt;
    ctx.beginPath();
    ctx.moveTo(-sw, -22); ctx.lineTo(sw, -22);
    ctx.lineTo(sw + 4, 38); ctx.lineTo(-(sw + 4), 38); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = robeMain;
    ctx.beginPath();
    ctx.moveTo(-(sw + 1), -23); ctx.lineTo(-7, -23); ctx.lineTo(-7, 15); ctx.lineTo(-(sw + 1), 15); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sw + 1, -23); ctx.lineTo(9, -23); ctx.lineTo(9, 15); ctx.lineTo(sw + 1, 15); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Wrapped rust-orange neck scarf with flowing tail
    ctx.fillStyle = '#C96336';
    ctx.beginPath();
    ctx.roundRect(-16, -27, 34, 12, 5);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.lineTo(15 + Math.sin(t * 7) * 2.5, 3 + Math.sin(t * 7) * 2);
    ctx.lineTo(6 + Math.sin(t * 7) * 2, 5 + Math.sin(t * 7) * 2);
    ctx.lineTo(4, -15);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Waist sash
  ctx.fillStyle = st.sash;
  ctx.beginPath();
  ctx.roundRect(-(sw - 3), 10, (sw - 3) * 2, 12.5, 3.5);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = st.sashStripe;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-(sw - 5), 14); ctx.lineTo(sw - 5, 14);
  ctx.moveTo(-(sw - 5), 18.5); ctx.lineTo(sw - 5, 18.5);
  ctx.stroke();

  // Head
  ctx.save();
  ctx.translate(headX, headY);
  drawArtHead(ctx, p.heroId, mood, sway);
  ctx.restore();

  ctx.restore(); // end torso tilt

  // Front arm
  const frontUpper = st.longSleeves ? robeMain : p.heroId === 'safi' || p.heroId === 'mofrad' ? underShirt : robeMain;
  const frontLower = st.longSleeves ? robeMain : skin;
  celLimb(ctx, 18 + bodyX, bodyY - 12, rElbowX + bodyX, rElbowY + bodyY, st.longSleeves ? 18 : 16, frontUpper, robeShadow);
  celLimb(ctx, rElbowX + bodyX, rElbowY + bodyY, rHandX + bodyX, rHandY + bodyY, st.longSleeves ? 17 : 13.5, frontLower, skinShadow);

  if (p.heroId === 'yavar' || p.heroId === 'mofrad') {
    const wx = rHandX + bodyX - (rHandX - rElbowX) * 0.22;
    const wy = rHandY + bodyY - (rHandY - rElbowY) * 0.22;
    ctx.fillStyle = st.wristWrap;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, 7.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  drawSmoothFist(ctx, rHandX + bodyX, rHandY + bodyY, p.heroId === 'safi' || p.heroId === 'yavar' ? 10 : 9, skin, skinShadow);

  // Action motion smears
  if (smear === 'punch') {
    ctx.strokeStyle = 'rgba(255, 232, 162, 0.85)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(bodyX + 36, bodyY - 16, 40, -0.5, 0.45);
    ctx.stroke();
  } else if (smear === 'kick') {
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.85)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(12, -46, 62, -0.75, 0.25);
    ctx.stroke();
  } else if (smear === 'special') {
    ctx.strokeStyle = heroDef.specialColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, -56, 78, 22, Math.sin(t * 20) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = heroDef.specialAccent;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, -56, 64, 16, -Math.sin(t * 20) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (showBlockArc) {
    ctx.strokeStyle = p.parryWindow > 0 ? '#FFE27D' : '#53C3C9';
    ctx.lineWidth = p.parryWindow > 0 ? 5.5 : 3.8;
    ctx.beginPath();
    ctx.arc(18, -62, 52, -0.95, 0.95);
    ctx.stroke();
  }

  ctx.restore();
}
