import { drawArtHero } from './artHeroRenderer';
import { INK_COLOR } from './constants';
import { drawPixelHero } from './pixelHeroRenderer';
import type { Enemy, HeroArtStyle, Player } from './types';

function capsuleLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  fill: string,
  outline = INK_COLOR
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = thickness + 5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawFist(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  skin: string,
  outline = INK_COLOR
) {
  ctx.save();
  ctx.fillStyle = skin;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Knuckle line
  ctx.beginPath();
  ctx.moveTo(x - r * 0.45, y - r * 0.15);
  ctx.lineTo(x + r * 0.4, y - r * 0.15);
  ctx.stroke();
  ctx.restore();
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: Player,
  time: number,
  heroStyle: HeroArtStyle = 'art'
) {
  if (heroStyle === 'pixel') {
    drawPixelHero(ctx, p, time);
  } else {
    drawArtHero(ctx, p, time);
  }
}

// ---------- ENEMY & BOSS RENDERERS (All unique silhouettes matching cartoon references) ----------

export function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  if (e.aiState === 'dead' && e.deathTimer <= 0) return;

  ctx.save();
  const cx = e.x + e.w * 0.5;
  const footY = e.y + e.h;

  const alpha = e.aiState === 'dead' ? Math.max(0, e.deathTimer / 0.65) : 1;
  ctx.globalAlpha = alpha;

  // Ground shadow
  const shadowScale = Math.max(0.45, Math.min(1, 1 - Math.max(0, 580 - footY) / 380));
  ctx.fillStyle = 'rgba(26, 18, 12, 0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, Math.min(footY + 2, 582), e.w * 0.56 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, footY);
  ctx.scale(e.facing, 1);

  if (e.aiState === 'dead') {
    ctx.rotate(-Math.PI * 0.44 * (1 - alpha));
    ctx.translate(0, -14 * (1 - alpha));
  }

  // Attack windup telegraph glow
  if (e.aiState === 'windup') {
    ctx.strokeStyle = 'rgba(235, 76, 52, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -e.h * 0.55, e.w * 0.72 + Math.sin(time * 30) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  const flash = e.hitFlash > 0;
  const t = e.animTimer;
  const bob = e.aiState === 'chase' || e.aiState === 'patrol' || e.aiState === 'charge'
    ? Math.abs(Math.sin(t * (e.kind === 'fast' ? 14 : 9))) * 5
    : Math.sin(t * 3) * 2;
  const swing = e.aiState === 'attack' ? 1 : e.aiState === 'windup' ? -0.8 : 0;
  const hurtTilt = e.aiState === 'hurt' ? -0.22 : e.aiState === 'stunned' ? Math.sin(time * 18) * 0.1 : 0;

  ctx.rotate(hurtTilt);

  if (e.kind === 'brawler') {
    drawBrawler(ctx, t, bob, swing, flash);
  } else if (e.kind === 'fast') {
    drawFastRogue(ctx, t, bob, swing, flash);
  } else if (e.kind === 'heavy') {
    drawHeavyBruiser(ctx, t, bob, swing, flash);
  } else if (e.kind === 'defender') {
    drawShieldGuard(ctx, t, bob, swing, e.aiState === 'block', flash);
  } else if (e.kind === 'ranged') {
    drawStoneSlinger(ctx, t, bob, swing, flash);
  } else if (e.kind === 'sangin') {
    drawPahlevanSangin(ctx, t, bob, swing, e.aiState === 'charge', flash, e.phase);
  } else if (e.kind === 'captain') {
    drawCaptainDarogheh(ctx, t, bob, swing, e.aiState === 'block', flash, e.phase);
  } else if (e.kind === 'div') {
    drawIronDiv(ctx, t, bob, swing, e.aiState === 'leap', flash, e.phase);
  }

  ctx.restore();

  // Stun stars
  if (e.aiState === 'stunned') {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + i * ((Math.PI * 2) / 3);
      ctx.fillStyle = '#FFE169';
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 26, e.y - 12 + Math.sin(a) * 7, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp compact world HP bar above non-boss damaged enemies
  if (!e.isBoss && e.aiState !== 'dead' && e.hp < e.maxHp) {
    const bw = 54;
    const bh = 7;
    const bx = cx - bw / 2;
    const by = e.y - 18;
    ctx.fillStyle = 'rgba(24, 16, 12, 0.85)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = ratio > 0.45 ? '#D8523E' : '#F2A541';
    ctx.fillRect(bx, by, bw * ratio, bh);
  }
}

function drawBrawler(ctx: CanvasRenderingContext2D, t: number, bob: number, swing: number, flash: boolean) {
  const skin = flash ? '#FFFFFF' : '#E0AE84';
  const tunic = flash ? '#FFF1E0' : '#B87B3A';
  const pants = '#4D5B54';
  const turban = '#9F372C';
  const s = Math.sin(t * 8) * 12;

  capsuleLimb(ctx, -9, -40 - bob, -10 + s, -8, 15, pants);
  capsuleLimb(ctx, 9, -40 - bob, 10 - s, -8, 15, pants);
  ctx.fillStyle = '#5B3A24';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(-8 + s, -5, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(12 - s, -5, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Tunic torso
  ctx.fillStyle = tunic;
  ctx.beginPath();
  ctx.moveTo(-24, -78 - bob);
  ctx.lineTo(24, -78 - bob);
  ctx.lineTo(21, -34 - bob);
  ctx.lineTo(-21, -34 - bob);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6A4C2C';
  ctx.fillRect(-22, -46 - bob, 44, 10);

  // Arms
  const punchX = swing > 0 ? 52 : swing < 0 ? -12 : 24;
  const punchY = swing > 0 ? -68 - bob : -60 - bob;
  capsuleLimb(ctx, -18, -72 - bob, -22, -48 - bob, 13, tunic);
  drawFist(ctx, -22, -46 - bob, 8, skin);
  capsuleLimb(ctx, 18, -72 - bob, punchX, punchY, 13, tunic);
  drawFist(ctx, punchX + (swing > 0 ? 4 : 0), punchY, 9, skin);

  // Head + crimson turban + big black mustache
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(2, -94 - bob, 16, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = turban;
  ctx.beginPath();
  ctx.ellipse(0, -104 - bob, 20, 12, -0.05, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Eyes
  ctx.fillStyle = INK_COLOR;
  ctx.fillRect(6, -96 - bob, 4, 4);
  ctx.fillRect(14, -96 - bob, 3, 4);
  // Mustache
  ctx.beginPath();
  ctx.moveTo(4, -88 - bob);
  ctx.quadraticCurveTo(10, -91 - bob, 19, -86 - bob);
  ctx.lineTo(14, -83 - bob);
  ctx.lineTo(3, -84 - bob);
  ctx.closePath();
  ctx.fill();
}

function drawFastRogue(ctx: CanvasRenderingContext2D, t: number, bob: number, swing: number, flash: boolean) {
  const skin = flash ? '#FFFFFF' : '#D9A57C';
  const vest = flash ? '#FFF1E0' : '#3C5965';
  const scarf = '#C84C3C';
  const s = Math.sin(t * 14) * 18;

  capsuleLimb(ctx, -6, -38 - bob, -8 + s, -7, 11, '#363C40');
  capsuleLimb(ctx, 6, -38 - bob, 8 - s, -7, 11, '#363C40');

  ctx.save();
  ctx.translate(0, -64 - bob);
  ctx.rotate(0.18);
  ctx.fillStyle = vest;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -20); ctx.lineTo(16, -20); ctx.lineTo(13, 24); ctx.lineTo(-13, 24);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Flowing headscarf tail
  ctx.fillStyle = scarf;
  ctx.beginPath();
  ctx.moveTo(-8, -32);
  ctx.quadraticCurveTo(-34, -28 + Math.sin(t * 14) * 6, -44, -18 + Math.sin(t * 14) * 8);
  ctx.lineTo(-32, -16);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Head
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(3, -32, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = scarf;
  ctx.beginPath(); ctx.arc(2, -36, 14, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#241A16';
  ctx.fillRect(6, -34, 4, 3);
  ctx.fillStyle = '#4B3A32';
  ctx.fillRect(-3, -29, 19, 8); // mask cloth
  ctx.restore();

  const handX = swing > 0 ? 54 : swing < 0 ? -14 : 26;
  capsuleLimb(ctx, 12, -74 - bob, handX, -68 - bob, 10, skin);
  drawFist(ctx, handX, -68 - bob, 7, skin);
  if (swing > 0) {
    // Curved dagger flash
    ctx.strokeStyle = '#E5EAED';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(handX, -68 - bob);
    ctx.quadraticCurveTo(handX + 18, -76 - bob, handX + 26, -64 - bob);
    ctx.stroke();
  }
}

function drawHeavyBruiser(ctx: CanvasRenderingContext2D, t: number, bob: number, swing: number, flash: boolean) {
  const skin = flash ? '#FFFFFF' : '#E2AD83';
  const vest = flash ? '#FFF1E0' : '#536243';
  const s = Math.sin(t * 6) * 10;

  capsuleLimb(ctx, -16, -46 - bob, -18 + s, -8, 22, '#4A3C31');
  capsuleLimb(ctx, 16, -46 - bob, 18 - s, -8, 22, '#4A3C31');

  // Huge barrel chest
  ctx.fillStyle = vest;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, -76 - bob, 36, 40, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Wide leather apron & belt
  ctx.fillStyle = '#734B2D';
  ctx.fillRect(-28, -56 - bob, 56, 18);
  ctx.strokeRect(-28, -56 - bob, 56, 18);

  // Heavy wooden club arm
  const clubAngle = swing > 0 ? 1.1 : swing < 0 ? -1.4 : -0.4;
  ctx.save();
  ctx.translate(28, -86 - bob);
  ctx.rotate(clubAngle);
  capsuleLimb(ctx, 0, 0, 26, 20, 17, skin);
  ctx.fillStyle = '#7E5030';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(24, 18); ctx.lineTo(54, -22); ctx.lineTo(66, -12); ctx.lineTo(32, 24);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  drawFist(ctx, 26, 20, 11, skin);
  ctx.restore();

  // Bald angry head with thick dark beard
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(4, -122 - bob, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#33241D';
  ctx.beginPath(); ctx.arc(4, -114 - bob, 16, 0, Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK_COLOR;
  ctx.fillRect(6, -127 - bob, 5, 4);
  ctx.fillRect(15, -127 - bob, 4, 4);
}

/**
 * Shield Guard directly inspired by the round left soldier in images__1__228e6400.jpg!
 */
function drawShieldGuard(
  ctx: CanvasRenderingContext2D,
  t: number,
  bob: number,
  swing: number,
  blocking: boolean,
  flash: boolean
) {
  const skin = flash ? '#FFFFFF' : '#EDC2A2';
  const armor = flash ? '#FFF1E0' : '#9B563E';
  const sleeve = '#D4C373';
  const pauldron = '#3F8EA3';
  const s = Math.sin(t * 7) * 9;

  capsuleLimb(ctx, -10, -34 - bob, -12 + s, -6, 16, '#4B3E35');
  capsuleLimb(ctx, 10, -34 - bob, 12 - s, -6, 16, '#4B3E35');

  // Round stout armor body
  ctx.fillStyle = armor;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, -60 - bob, 28, 30, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Cyan shoulder pauldrons with yellow rivet dots (exact match to attachment!)
  ctx.fillStyle = pauldron;
  ctx.fillRect(-30, -86 - bob, 18, 16);
  ctx.strokeRect(-30, -86 - bob, 18, 16);
  ctx.fillRect(12, -86 - bob, 18, 16);
  ctx.strokeRect(12, -86 - bob, 18, 16);
  ctx.fillStyle = '#E8CA54';
  ctx.beginPath();
  ctx.arc(-21, -78 - bob, 3.2, 0, Math.PI * 2);
  ctx.arc(21, -78 - bob, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Head + spiked dome helmet + wide handlebar mustache
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(2, -92 - bob, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9BA49E';
  ctx.beginPath(); ctx.arc(2, -96 - bob, 17, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E3C35A';
  ctx.beginPath(); ctx.moveTo(-4, -112 - bob); ctx.lineTo(2, -124 - bob); ctx.lineTo(8, -112 - bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Long flat mustache
  ctx.fillStyle = '#6D422A';
  ctx.fillRect(-10, -89 - bob, 32, 4);
  ctx.fillStyle = INK_COLOR;
  ctx.fillRect(6, -95 - bob, 3, 3);
  ctx.fillRect(14, -95 - bob, 3, 3);

  // Big round brass-studded wooden *separ* shield
  const sx = blocking ? 30 : swing > 0 ? 44 : 26;
  const sy = blocking ? -66 - bob : -58 - bob;
  ctx.fillStyle = sleeve;
  capsuleLimb(ctx, 16, -70 - bob, sx - 6, sy, 13, sleeve);
  ctx.fillStyle = '#8F5B33';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(sx, sy, 13, 32, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#DFB654';
  ctx.beginPath();
  ctx.arc(sx + 2, sy, 8, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  if (blocking) {
    ctx.strokeStyle = '#66D0D6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx + 8, sy, 36, -0.8, 0.8);
    ctx.stroke();
  }
}

function drawStoneSlinger(ctx: CanvasRenderingContext2D, t: number, bob: number, swing: number, flash: boolean) {
  const skin = flash ? '#FFFFFF' : '#E0AE86';
  const cloak = flash ? '#FFF1E0' : '#356E78';
  const s = Math.sin(t * 7) * 10;

  capsuleLimb(ctx, -7, -40 - bob, -8 + s, -6, 12, '#4F3B2E');
  capsuleLimb(ctx, 7, -40 - bob, 8 - s, -6, 12, '#4F3B2E');

  ctx.fillStyle = cloak;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-18, -82 - bob); ctx.lineTo(18, -82 - bob); ctx.lineTo(24, -26 - bob); ctx.lineTo(-24, -26 - bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Sling arm
  const armX = swing > 0 ? 38 : swing < 0 ? -24 : 20;
  const armY = swing > 0 ? -74 - bob : swing < 0 ? -98 - bob : -68 - bob;
  capsuleLimb(ctx, 14, -74 - bob, armX, armY, 11, cloak);
  drawFist(ctx, armX, armY, 7, skin);
  if (swing < 0) {
    ctx.strokeStyle = '#C99B58';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(armX, armY);
    ctx.lineTo(armX - 18, armY - 12);
    ctx.stroke();
    ctx.fillStyle = '#6A6562';
    ctx.beginPath();
    ctx.arc(armX - 18, armY - 12, 8, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // Tall thin head + headscarf
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(2, -97 - bob, 13, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D8C79D';
  ctx.beginPath(); ctx.arc(1, -104 - bob, 15, Math.PI * 0.9, Math.PI * 2.1); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK_COLOR;
  ctx.fillRect(6, -98 - bob, 3, 3);
}

/**
 * Level 3 Mini-Boss: Pahlevan Sangin (Massive traditional Zurkhaneh wrestler)
 */
function drawPahlevanSangin(
  ctx: CanvasRenderingContext2D,
  t: number,
  bob: number,
  swing: number,
  charging: boolean,
  flash: boolean,
  phase: 1 | 2
) {
  const skin = flash ? '#FFFFFF' : '#E3AD87';
  const tonban = phase === 2 ? '#8B2626' : '#3C5962';
  const s = Math.sin(t * (charging ? 15 : 6)) * (charging ? 18 : 11);

  capsuleLimb(ctx, -18, -50 - bob, -20 + s, -8, 26, tonban);
  capsuleLimb(ctx, 18, -50 - bob, 20 - s, -8, 26, tonban);

  // Bare colossal wrestler torso with embroidered leather wrestling trousers (*tonban*)
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-42, -104 - bob);
  ctx.quadraticCurveTo(0, -120 - bob, 42, -104 - bob);
  ctx.lineTo(34, -46 - bob);
  ctx.lineTo(-34, -46 - bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Ornate belt sash
  ctx.fillStyle = '#E0AF42';
  ctx.fillRect(-35, -56 - bob, 70, 14);
  ctx.strokeRect(-35, -56 - bob, 70, 14);

  // Huge wrestling arms
  const rx = swing > 0 ? 72 : charging ? 58 : 42;
  const ry = swing > 0 ? -78 - bob : -64 - bob;
  capsuleLimb(ctx, -34, -98 - bob, -46, -60 - bob, 22, skin);
  drawFist(ctx, -46, -58 - bob, 14, skin);
  capsuleLimb(ctx, 34, -98 - bob, rx, ry, 22, skin);
  drawFist(ctx, rx, ry, 15, skin);

  // Fierce dark-bearded wrestler head
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(4, -126 - bob, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2A1D18';
  ctx.beginPath(); ctx.arc(4, -132 - bob, 22, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(4, -118 - bob, 19, 0, Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = phase === 2 ? '#FF9D42' : '#FFFFFF';
  ctx.fillRect(6, -130 - bob, 6, 4);
  ctx.fillRect(16, -130 - bob, 5, 4);
}

/**
 * Level 4 Boss: Captain Darogheh — directly modeled on images__1__228e6400.jpg!
 * Wide burly chest, sprawling bright blue mustache, crown-helm, cyan pauldrons with yellow dots, green-hilted sword.
 */
function drawCaptainDarogheh(
  ctx: CanvasRenderingContext2D,
  t: number,
  bob: number,
  swing: number,
  blocking: boolean,
  flash: boolean,
  phase: 1 | 2
) {
  const skin = flash ? '#FFFFFF' : '#EDC2A8';
  const chest = flash ? '#FFF1E0' : '#8C5C47';
  const sleeve = '#D7C769';
  const pauldron = '#3F8EA3';
  const blueHair = '#46688A';
  const s = Math.sin(t * 7) * 10;

  capsuleLimb(ctx, -14, -44 - bob, -15 + s, -8, 21, '#4C3F37');
  capsuleLimb(ctx, 14, -44 - bob, 15 - s, -8, 21, '#4C3F37');

  // Broad armored chest
  ctx.fillStyle = chest;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-36, -104 - bob);
  ctx.lineTo(36, -104 - bob);
  ctx.lineTo(32, -40 - bob);
  ctx.lineTo(-32, -40 - bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Wide leather belt & big gold buckle
  ctx.fillStyle = '#4B3C2B';
  ctx.fillRect(-34, -56 - bob, 68, 15);
  ctx.strokeRect(-34, -56 - bob, 68, 15);
  ctx.fillStyle = '#DEC855';
  ctx.fillRect(0, -56 - bob, 18, 15);
  ctx.strokeRect(0, -56 - bob, 18, 15);

  // Cyan square pauldrons with yellow dots (exact match!)
  ctx.fillStyle = pauldron;
  ctx.fillRect(-44, -108 - bob, 24, 22);
  ctx.strokeRect(-44, -108 - bob, 24, 22);
  ctx.fillRect(20, -108 - bob, 24, 22);
  ctx.strokeRect(20, -108 - bob, 24, 22);
  ctx.fillStyle = '#F0D558';
  ctx.beginPath();
  ctx.arc(-32, -97 - bob, 4.5, 0, Math.PI * 2);
  ctx.arc(32, -97 - bob, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Sword arm
  ctx.save();
  ctx.translate(30, -90 - bob);
  const rot = swing > 0 ? 0.95 : swing < 0 ? -1.4 : blocking ? -0.45 : -0.1;
  ctx.rotate(rot);
  capsuleLimb(ctx, 0, 0, 28, 14, 19, sleeve);
  drawFist(ctx, 30, 14, 11, skin);
  // Green-hilted sword from reference!
  ctx.fillStyle = '#9BA4B0';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(30, 8); ctx.lineTo(94, -4); ctx.lineTo(98, 6); ctx.lineTo(30, 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#538E6B';
  ctx.fillRect(24, -4, 9, 32);
  ctx.strokeRect(24, -4, 9, 32);
  ctx.restore();

  // Head + crown helmet + sprawling blue mustache!
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(2, -118 - bob, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Crowned iron cap
  ctx.fillStyle = '#D9B24C';
  ctx.beginPath();
  ctx.moveTo(-16, -130 - bob); ctx.lineTo(-10, -142 - bob); ctx.lineTo(2, -136 - bob);
  ctx.lineTo(14, -144 - bob); ctx.lineTo(20, -130 - bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Iconic massive upturned blue mustache!
  ctx.fillStyle = blueHair;
  ctx.beginPath();
  ctx.moveTo(-26, -122 - bob);
  ctx.quadraticCurveTo(2, -116 - bob, 32, -124 - bob);
  ctx.quadraticCurveTo(20, -104 - bob, 4, -108 - bob);
  ctx.quadraticCurveTo(-16, -104 - bob, -26, -122 - bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Fierce blue brows
  ctx.fillRect(-10, -128 - bob, 11, 4);
  ctx.fillRect(5, -128 - bob, 11, 4);
  if (phase === 2) {
    ctx.strokeStyle = 'rgba(255, 190, 80, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -82 - bob, 64, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * Final Boss: The Iron Div — directly modeled on the green-skinned red-haired giant in Pahlevanan_08db2adc.png!
 */
function drawIronDiv(
  ctx: CanvasRenderingContext2D,
  t: number,
  bob: number,
  swing: number,
  leaping: boolean,
  flash: boolean,
  phase: 1 | 2
) {
  const skin = flash ? '#FFFFFF' : phase === 2 ? '#7C8A28' : '#8E933B';
  const skinShadow = flash ? '#FFE8DF' : '#6A6E29';
  const hairRed = '#C84E1B';
  const pants = '#435867';
  const s = Math.sin(t * 6.5) * 14;

  // Massive legs
  capsuleLimb(ctx, -22, -62 - bob, -24 + s, -8, 30, pants);
  capsuleLimb(ctx, 22, -62 - bob, 24 - s, -8, 30, pants);

  // Back colossal arm
  capsuleLimb(ctx, -46, -126 - bob, -64, leaping ? -160 : -72 - bob, 28, skinShadow);
  drawFist(ctx, -64, leaping ? -160 : -68 - bob, 19, skinShadow);

  // Towering muscular olive torso
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-54, -128 - bob);
  ctx.quadraticCurveTo(0, -152 - bob, 54, -128 - bob);
  ctx.lineTo(40, -56 - bob);
  ctx.lineTo(-40, -56 - bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Slate trousers waistband
  ctx.fillStyle = '#2B323A';
  ctx.fillRect(-43, -64 - bob, 86, 18);
  ctx.strokeRect(-43, -64 - bob, 86, 18);

  // Head + wild fiery orange-red hair matching Pahlevanan_08db2adc.png!
  ctx.save();
  ctx.translate(10, -146 - bob);
  ctx.fillStyle = hairRed;
  ctx.beginPath();
  ctx.moveTo(-36, 12);
  ctx.quadraticCurveTo(-50, -2, -38, -16);
  ctx.quadraticCurveTo(-48, -28, -24, -32);
  ctx.quadraticCurveTo(-2, -46, 22, -26);
  ctx.quadraticCurveTo(32, -16, 20, -2);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Chiseled angular Div face
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-14, -22); ctx.lineTo(22, -16); ctx.lineTo(26, 4); ctx.lineTo(14, 24); ctx.lineTo(-18, 22);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Glowing red-amber eyes
  ctx.fillStyle = '#2B1F16';
  ctx.fillRect(6, -6, 11, 7);
  ctx.fillStyle = phase === 2 ? '#FF6526' : '#E55B34';
  ctx.beginPath(); ctx.arc(13, -2, 3.2, 0, Math.PI * 2); ctx.fill();
  // Scowl mouth
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(4, 14); ctx.lineTo(21, 11);
  ctx.stroke();
  ctx.restore();

  // Massive front striking arm
  const fx = swing > 0 ? 96 : swing < 0 ? -10 : leaping ? 52 : 52;
  const fy = swing > 0 ? -96 - bob : swing < 0 ? -158 - bob : leaping ? -168 : -68 - bob;
  capsuleLimb(ctx, 42, -124 - bob, fx, fy, 30, skin);
  drawFist(ctx, fx, fy, 22, skin);

  if (phase === 2) {
    ctx.strokeStyle = 'rgba(235, 92, 42, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -100 - bob, 86, 98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
