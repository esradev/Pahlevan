import { INK_COLOR, THEME_PALETTES, WORLD_HEIGHT, WORLD_WIDTH } from './constants';
import type { Breakable, CoinItem, Hazard, Interactable, LevelDef, Platform, Projectile } from './types';

function getViewWidth(ctx: CanvasRenderingContext2D): number {
  const scale = ctx.getTransform().a || 1;
  return (ctx.canvas.width || WORLD_WIDTH) / scale;
}

function drawPointedArch(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, w: number, h: number) {
  const hw = w * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw, bottomY);
  ctx.lineTo(cx - hw, bottomY - h * 0.56);
  ctx.quadraticCurveTo(cx - hw * 0.9, bottomY - h * 0.88, cx, bottomY - h);
  ctx.quadraticCurveTo(cx + hw * 0.9, bottomY - h * 0.88, cx + hw, bottomY - h * 0.56);
  ctx.lineTo(cx + hw, bottomY);
  ctx.closePath();
}

function drawPersianDome(ctx: CanvasRenderingContext2D, cx: number, baseY: number, r: number, color: string, accent: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - r, baseY);
  ctx.bezierCurveTo(cx - r * 1.15, baseY - r * 0.95, cx - r * 0.45, baseY - r * 1.35, cx, baseY - r * 1.55);
  ctx.bezierCurveTo(cx + r * 0.45, baseY - r * 1.35, cx + r * 1.15, baseY - r * 0.95, cx + r, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden finial (*alam*)
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - r * 1.55);
  ctx.lineTo(cx, baseY - r * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, baseY - r * 1.85, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tile bands
  ctx.strokeStyle = 'rgba(255, 240, 195, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, baseY - r * 0.6, r * 0.72, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.restore();
}

function drawSpectator(ctx: CanvasRenderingContext2D, x: number, y: number, seed: number, time: number, cheer: boolean) {
  const colors = ['#4F7A82', '#9C5C3D', '#6D7F52', '#7E5E7A', '#C39452', '#3F6E82'];
  const scarfColors = ['#7FAAB5', '#A94B3D', '#E0CE9B', '#3E6570', '#8A3E36'];
  const robe = colors[seed % colors.length];
  const headWrap = scarfColors[(seed + 2) % scarfColors.length];
  const isElder = seed % 5 === 0;
  const bounce = cheer ? Math.abs(Math.sin(time * 9 + seed)) * 9 : Math.sin(time * 2.2 + seed) * 1.2;

  ctx.save();
  ctx.translate(x, y - bounce);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2;

  // Body robe
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.lineTo(14, -46);
  ctx.lineTo(18, 0);
  ctx.lineTo(-18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sash
  ctx.fillStyle = '#4B3A2D';
  ctx.fillRect(-15, -24, 30, 6);

  // Arms cheering
  if (cheer) {
    ctx.strokeStyle = robe;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -40);
    ctx.lineTo(-20, -64);
    ctx.moveTo(12, -40);
    ctx.lineTo(20, -64);
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#E6B89A';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -56, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Turban / shawl
  ctx.fillStyle = headWrap;
  ctx.beginPath();
  ctx.arc(0, -60, 11.2, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.stroke();

  if (isElder) {
    ctx.fillStyle = '#F0EEEA';
    ctx.beginPath();
    ctx.arc(0, -51, 8.5, 0, Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  time: number,
  cheering = false
) {
  const pal = THEME_PALETTES[level.theme];
  const vw = getViewWidth(ctx);

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, level.groundY);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.58, pal.skyMid);
  sky.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, vw, WORLD_HEIGHT);

  // Warm sun/moon disc
  const sunX = vw * 0.72 - camX * 0.04;
  const sunY = level.theme === 'palace' ? 128 : 118;
  ctx.fillStyle = level.theme === 'palace' ? '#F3D29C' : 'rgba(255, 245, 206, 0.85)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, level.theme === 'zurkhaneh' ? 48 : 54, 0, Math.PI * 2);
  ctx.fill();

  // Soft stylized clouds (exterior levels)
  if (level.theme !== 'zurkhaneh' && level.theme !== 'palace') {
    ctx.fillStyle = 'rgba(255, 250, 236, 0.65)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 290 - camX * 0.08 + time * 5) % (vw + 320)) - 140;
      const cy = 78 + (i % 3) * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 58, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy - 12, 34, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 28, cy - 8, 28, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Far Alborz mountain ridge (0.12x parallax)
  if (level.theme !== 'zurkhaneh' && level.theme !== 'palace') {
    ctx.fillStyle = pal.mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, level.groundY);
    for (let sx = -100; sx <= vw + 160; sx += 120) {
      const wx = sx + camX * 0.12;
      const h = 230 + Math.sin(wx * 0.0045) * 65 + Math.cos(wx * 0.011) * 28;
      ctx.lineTo(sx, level.groundY - h);
    }
    ctx.lineTo(vw, level.groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Far city skyline: domes, minarets, windcatchers (0.28x parallax)
  if (level.theme !== 'zurkhaneh' && level.theme !== 'palace') {
    const start = Math.floor((camX * 0.28) / 260) - 1;
    for (let i = start; i < start + 8; i++) {
      const bx = i * 260 - camX * 0.28;
      const bh = 165 + Math.abs(Math.sin(i * 1.7)) * 95;
      ctx.fillStyle = pal.buildingFar;
      ctx.strokeStyle = 'rgba(36, 26, 22, 0.35)';
      ctx.lineWidth = 2;
      ctx.fillRect(bx, level.groundY - bh, 210, bh);
      ctx.strokeRect(bx, level.groundY - bh, 210, bh);

      if (i % 3 === 0) {
        drawPersianDome(ctx, bx + 105, level.groundY - bh, 52, pal.dome, pal.domeAccent);
      } else if (i % 3 === 1) {
        // Traditional Persian windcatcher (*badgir*)
        ctx.fillStyle = pal.buildingMid;
        ctx.fillRect(bx + 120, level.groundY - bh - 56, 46, 56);
        ctx.strokeRect(bx + 120, level.groundY - bh - 56, 46, 56);
        ctx.fillStyle = '#3C2F24';
        for (let v = 0; v < 3; v++) {
          ctx.fillRect(bx + 128 + v * 12, level.groundY - bh - 46, 6, 36);
        }
      }
    }
  }

  // Theme-specific rich midground architecture (0.58x parallax)
  if (level.theme === 'bazaar') {
    drawBazaarMidground(ctx, camX, level.groundY, time, pal);
  } else if (level.theme === 'neighborhood') {
    drawNeighborhoodMidground(ctx, camX, level.groundY, pal);
  } else if (level.theme === 'zurkhaneh') {
    drawZurkhanehInterior(ctx, camX, level.groundY, time, cheering, pal);
  } else if (level.theme === 'fortress') {
    drawFortressMidground(ctx, camX, level.groundY, time, pal);
  } else if (level.theme === 'palace') {
    drawPalaceHall(ctx, camX, level.groundY, time, level.width, pal);
  }

  // Ambient sunbeam wash
  const glow = ctx.createLinearGradient(0, 0, 0, level.groundY);
  glow.addColorStop(0, pal.ambientGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, vw, level.groundY);

  // Foreground Persian courtyard / stone street floor (1.0x)
  drawGround(ctx, camX, level.groundY, level.theme, pal);
}

function drawBazaarMidground(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number,
  time: number,
  pal: (typeof THEME_PALETTES)['bazaar']
) {
  const step = 280;
  const start = Math.floor((camX * 0.62) / step) - 1;
  for (let i = start; i < start + 7; i++) {
    const x = i * step - camX * 0.62;
    ctx.fillStyle = i % 2 === 0 ? pal.wallMain : '#CFB07E';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.6;
    ctx.fillRect(x, groundY - 270, step - 4, 270);
    ctx.strokeRect(x, groundY - 270, step - 4, 270);

    // Turquoise frieze tile band across top
    ctx.fillStyle = pal.dome;
    ctx.fillRect(x, groundY - 252, step - 4, 18);
    ctx.strokeRect(x, groundY - 252, step - 4, 18);
    ctx.fillStyle = pal.domeAccent;
    for (let k = 16; k < step - 12; k += 28) {
      ctx.beginPath();
      ctx.moveTo(x + k, groundY - 249);
      ctx.lineTo(x + k + 7, groundY - 243);
      ctx.lineTo(x + k, groundY - 237);
      ctx.lineTo(x + k - 7, groundY - 243);
      ctx.closePath();
      ctx.fill();
    }

    // Pointed shop archway
    ctx.fillStyle = '#3C2A1E';
    drawPointedArch(ctx, x + step * 0.5, groundY, 138, 175);
    ctx.fill();
    ctx.stroke();

    // Hanging Persian rug or spice stall awning
    if (i % 2 === 0) {
      const rugColor = i % 4 === 0 ? '#A53A2E' : '#266E76';
      ctx.fillStyle = rugColor;
      ctx.fillRect(x + 24, groundY - 190, 44, 96);
      ctx.strokeRect(x + 24, groundY - 190, 44, 96);
      ctx.strokeStyle = '#E6C267';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 31, groundY - 183, 30, 82);
    } else {
      // Spice bowls inside arch
      const spices = ['#D9532F', '#E5B23A', '#B5405A'];
      spices.forEach((sc, si) => {
        ctx.fillStyle = '#7A5434';
        ctx.fillRect(x + 84 + si * 36, groundY - 38, 30, 38);
        ctx.fillStyle = sc;
        ctx.beginPath();
        ctx.arc(x + 99 + si * 36, groundY - 38, 13, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK_COLOR;
        ctx.stroke();
      });
    }

    // Swaying brass lantern
    const sway = Math.sin(time * 2 + i) * 5;
    const lx = x + step * 0.5 + sway;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + step * 0.5, groundY - 175);
    ctx.lineTo(lx, groundY - 135);
    ctx.stroke();
    ctx.fillStyle = '#F2C14E';
    ctx.beginPath();
    ctx.ellipse(lx, groundY - 125, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Friendly onlookers watching near the edges
  for (let i = Math.floor((camX * 0.78) / 260); i < Math.floor((camX * 0.78) / 260) + 7; i++) {
    if (Math.abs(i) % 2 === 0) {
      drawSpectator(ctx, i * 260 + 80 - camX * 0.78, groundY - 2, i + 10, time, false);
    }
  }
}

function drawNeighborhoodMidground(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number,
  pal: (typeof THEME_PALETTES)['neighborhood']
) {
  const step = 300;
  const start = Math.floor((camX * 0.6) / step) - 1;
  for (let i = start; i < start + 7; i++) {
    const x = i * step - camX * 0.6;
    const h = 235 + (Math.abs(i) % 2) * 55;
    ctx.fillStyle = i % 2 === 0 ? pal.wallMain : '#C48E62';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.6;
    ctx.fillRect(x, groundY - h, step - 8, h);
    ctx.strokeRect(x, groundY - h, step - 8, h);

    // Traditional wooden Persian arched door (*dar-e chobi*)
    ctx.fillStyle = '#5D3C24';
    drawPointedArch(ctx, x + 90, groundY, 72, 125);
    ctx.fill();
    ctx.stroke();
    // Brass knockers (*kūbeh*)
    ctx.fillStyle = '#DDA842';
    ctx.beginPath();
    ctx.arc(x + 78, groundY - 62, 5, 0, Math.PI * 2);
    ctx.arc(x + 102, groundY - 62, 5, 0, Math.PI * 2);
    ctx.fill();

    // Latticed turquoise stained-glass window (*orosi*)
    ctx.fillStyle = '#2F8892';
    ctx.fillRect(x + 178, groundY - 175, 72, 62);
    ctx.strokeRect(x + 178, groundY - 175, 72, 62);
    ctx.fillStyle = '#E5B24C';
    ctx.fillRect(x + 196, groundY - 160, 14, 16);
    ctx.fillRect(x + 218, groundY - 160, 14, 16);

    // Rooftop cypress tree behind walls
    if (i % 2 === 1) {
      ctx.fillStyle = '#4B6B46';
      ctx.beginPath();
      ctx.ellipse(x + 240, groundY - h - 42, 22, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawZurkhanehInterior(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number,
  time: number,
  cheering: boolean,
  pal: (typeof THEME_PALETTES)['zurkhaneh']
) {
  // Grand vaulted octagonal dome interior walls
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, '#22333E');
  grad.addColorStop(0.55, '#594A3E');
  grad.addColorStop(1, '#3B2C20');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, getViewWidth(ctx), groundY);

  // Diagonal skylight shafts from the domed oculus
  ctx.fillStyle = 'rgba(255, 232, 168, 0.08)';
  for (let i = 0; i < 3; i++) {
    const sx = 240 + i * 380 - (camX * 0.1) % 120;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 130, 0);
    ctx.lineTo(sx + 280, groundY);
    ctx.lineTo(sx + 40, groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Arched spectator galleries & *meel* club racks
  const step = 250;
  const start = Math.floor((camX * 0.55) / step) - 1;
  for (let i = start; i < start + 8; i++) {
    const x = i * step - camX * 0.55;
    ctx.fillStyle = pal.wallShadow;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.6;
    drawPointedArch(ctx, x + step * 0.5, groundY, 190, 290);
    ctx.fill();
    ctx.stroke();

    // Inner recessed arch
    ctx.fillStyle = '#2C221A';
    drawPointedArch(ctx, x + step * 0.5, groundY - 22, 152, 235);
    ctx.fill();
    ctx.stroke();

    // Traditional wooden *Meel* clubs mounted on the wall
    ctx.fillStyle = '#9D6438';
    for (let m = -1; m <= 1; m += 2) {
      const mx = x + step * 0.5 + m * 98;
      ctx.beginPath();
      ctx.moveTo(mx - 6, groundY - 220);
      ctx.lineTo(mx + 6, groundY - 220);
      ctx.lineTo(mx + 12, groundY - 140);
      ctx.lineTo(mx - 12, groundY - 140);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cheering spectators seated along the pit gallery!
    for (let s = 0; s < 3; s++) {
      drawSpectator(ctx, x + 78 + s * 46, groundY - 26, i * 3 + s + 20, time, cheering || Math.abs(i) % 2 === 0);
    }
  }
}

function drawFortressMidground(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number,
  time: number,
  pal: (typeof THEME_PALETTES)['fortress']
) {
  const step = 310;
  const start = Math.floor((camX * 0.58) / step) - 1;
  for (let i = start; i < start + 7; i++) {
    const x = i * step - camX * 0.58;
    ctx.fillStyle = pal.wallMain;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.8;
    ctx.fillRect(x, groundY - 290, step - 6, 290);
    ctx.strokeRect(x, groundY - 290, step - 6, 290);

    // Merlons (crenellations)
    for (let m = 0; m < 6; m++) {
      ctx.fillRect(x + m * 50, groundY - 318, 30, 30);
      ctx.strokeRect(x + m * 50, groundY - 318, 30, 30);
    }

    // Recessed pointed stone fortress arch
    ctx.fillStyle = '#4B5760';
    drawPointedArch(ctx, x + step * 0.5, groundY - 10, 128, 195);
    ctx.fill();
    ctx.stroke();

    // Fluttering teal fortress banner
    const wave = Math.sin(time * 4 + i) * 6;
    ctx.fillStyle = '#2A7A8C';
    ctx.beginPath();
    ctx.moveTo(x + 34, groundY - 258);
    ctx.lineTo(x + 76, groundY - 258);
    ctx.lineTo(x + 76 + wave * 0.5, groundY - 150);
    ctx.lineTo(x + 55 + wave, groundY - 172);
    ctx.lineTo(x + 34 + wave * 0.4, groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawPalaceHall(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number,
  time: number,
  levelWidth: number,
  pal: (typeof THEME_PALETTES)['palace']
) {
  // Directly inspired by ________-1_34d81ce5.jpg royal stone hall!
  const step = 300;
  const start = Math.floor((camX * 0.55) / step) - 1;
  for (let i = start; i < start + 7; i++) {
    const x = i * step - camX * 0.55;
    ctx.fillStyle = pal.wallMain;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.8;
    ctx.fillRect(x, 0, step, groundY);
    ctx.strokeRect(x, 0, step, groundY);

    ctx.fillStyle = '#6A6376';
    drawPointedArch(ctx, x + step * 0.5, groundY, 190, 390);
    ctx.fill();
    ctx.stroke();

    // Sculpted lotus fan medallion above arch (from attachment!)
    ctx.fillStyle = '#A8A2B2';
    ctx.beginPath();
    ctx.moveTo(x + step * 0.5, groundY - 350);
    ctx.lineTo(x + step * 0.5 - 32, groundY - 392);
    ctx.lineTo(x + step * 0.5 + 32, groundY - 392);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing fire brazier on stone pedestal
    const bx = x + 36;
    ctx.fillStyle = '#4B4454';
    ctx.fillRect(bx - 14, groundY - 92, 28, 92);
    ctx.strokeRect(bx - 14, groundY - 92, 28, 92);
    const flicker = Math.sin(time * 12 + i * 3) * 5;
    ctx.fillStyle = '#F28A2E';
    ctx.beginPath();
    ctx.moveTo(bx - 13, groundY - 92);
    ctx.quadraticCurveTo(bx - 4, groundY - 132 + flicker, bx, groundY - 142 - flicker * 0.5);
    ctx.quadraticCurveTo(bx + 8, groundY - 125, bx + 13, groundY - 92);
    ctx.closePath();
    ctx.fill();
  }

  // Carved Stone Lion Throne near the end of the arena
  const throneX = levelWidth - 280 - camX;
  const vw = getViewWidth(ctx);
  if (throneX > -240 && throneX < vw + 240) {
    ctx.save();
    ctx.fillStyle = '#6E5C78';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 3;
    // Steps
    ctx.fillRect(throneX - 90, groundY - 24, 210, 24);
    ctx.strokeRect(throneX - 90, groundY - 24, 210, 24);
    // Throne back
    ctx.fillRect(throneX - 24, groundY - 210, 120, 186);
    ctx.strokeRect(throneX - 24, groundY - 210, 120, 186);
    // Lion armrests
    ctx.fillStyle = '#99829C';
    ctx.beginPath();
    ctx.ellipse(throneX - 26, groundY - 90, 24, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  camX: number,
  groundY: number,
  theme: LevelDef['theme'],
  pal: (typeof THEME_PALETTES)['bazaar']
) {
  const vw = getViewWidth(ctx);
  const g = ctx.createLinearGradient(0, groundY, 0, WORLD_HEIGHT);
  g.addColorStop(0, pal.groundTop);
  g.addColorStop(0.28, pal.groundMid);
  g.addColorStop(1, pal.groundBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, groundY, vw, WORLD_HEIGHT - groundY);

  // Top dark ink rim
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(vw, groundY);
  ctx.stroke();

  // Cobblestone / tile / earthen texture details
  const tileW = theme === 'zurkhaneh' ? 110 : 84;
  const start = Math.floor(camX / tileW) - 1;
  const tileCount = Math.ceil(vw / tileW) + 3;
  ctx.strokeStyle = 'rgba(36, 26, 22, 0.24)';
  ctx.lineWidth = 2;
  for (let i = start; i < start + tileCount; i++) {
    const x = i * tileW - camX;
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x - 16, groundY + 34);
    ctx.stroke();
    if (theme === 'bazaar' || theme === 'neighborhood') {
      ctx.fillStyle = 'rgba(255, 240, 200, 0.14)';
      ctx.beginPath();
      ctx.ellipse(x + 36, groundY + 26, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawPlatforms(ctx: CanvasRenderingContext2D, platforms: Platform[], camX: number) {
  const vw = getViewWidth(ctx);
  for (const pl of platforms) {
    const x = pl.x - camX;
    if (x + pl.w < -40 || x > vw + 40) continue;

    ctx.save();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.6;

    if (pl.style === 'awning') {
      ctx.fillStyle = '#B84735';
      ctx.beginPath();
      ctx.roundRect(x, pl.y, pl.w, pl.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EBD29B';
      for (let s = 12; s < pl.w - 10; s += 30) {
        ctx.fillRect(x + s, pl.y + 2, 14, pl.h - 4);
      }
    } else if (pl.style === 'carpet') {
      ctx.fillStyle = '#2B7A82';
      ctx.fillRect(x, pl.y, pl.w, pl.h);
      ctx.strokeRect(x, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#DFAF4B';
      ctx.fillRect(x + 8, pl.y + 5, pl.w - 16, 6);
    } else if (pl.style === 'stone' || pl.style === 'roof') {
      ctx.fillStyle = pl.style === 'roof' ? '#BD8B61' : '#7D868B';
      ctx.fillRect(x, pl.y, pl.w, pl.h);
      ctx.strokeRect(x, pl.y, pl.w, pl.h);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x + 2, pl.y + 2, pl.w - 4, 6);
    } else {
      ctx.fillStyle = '#8F5B33';
      ctx.fillRect(x, pl.y, pl.w, pl.h);
      ctx.strokeRect(x, pl.y, pl.w, pl.h);
      // Support posts
      ctx.fillStyle = '#603B1F';
      ctx.fillRect(x + 12, pl.y + pl.h, 10, 62);
      ctx.fillRect(x + pl.w - 22, pl.y + pl.h, 10, 62);
    }
    ctx.restore();
  }
}

export function drawHazards(ctx: CanvasRenderingContext2D, hazards: Hazard[], camX: number, time: number) {
  for (const h of hazards) {
    const x = h.x - camX;
    if (x + h.w < -40 || x > WORLD_WIDTH + 40) continue;
    ctx.save();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.2;
    if (h.kind === 'spikes') {
      const count = Math.max(2, Math.floor(h.w / 22));
      const sw = h.w / count;
      ctx.fillStyle = '#9BA2A6';
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * sw, h.y + h.h);
        ctx.lineTo(x + (i + 0.5) * sw, h.y);
        ctx.lineTo(x + (i + 1) * sw, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Glowing floor brazier hazard
      ctx.fillStyle = '#4B3A2C';
      ctx.fillRect(x, h.y + h.h - 20, h.w, 20);
      ctx.strokeRect(x, h.y + h.h - 20, h.w, 20);
      const flick = Math.sin(time * 15) * 6;
      ctx.fillStyle = '#F26B2E';
      ctx.beginPath();
      ctx.moveTo(x + 4, h.y + h.h - 20);
      ctx.quadraticCurveTo(x + h.w * 0.5, h.y - 12 + flick, x + h.w - 4, h.y + h.h - 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawBreakables(ctx: CanvasRenderingContext2D, breakables: Breakable[], camX: number) {
  for (const b of breakables) {
    if (b.broken) continue;
    const x = b.x - camX;
    if (x + b.w < -40 || x > WORLD_WIDTH + 40) continue;
    ctx.save();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.4;
    if (b.kind === 'jar' || b.kind === 'pot') {
      ctx.fillStyle = b.hitFlash > 0 ? '#FFE6D4' : b.kind === 'jar' ? '#C76D45' : '#2C8791';
      ctx.beginPath();
      ctx.ellipse(x + b.w * 0.5, b.y + b.h * 0.58, b.w * 0.48, b.h * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Neck
      ctx.fillRect(x + b.w * 0.28, b.y, b.w * 0.44, b.h * 0.22);
      ctx.strokeRect(x + b.w * 0.28, b.y, b.w * 0.44, b.h * 0.22);
    } else {
      ctx.fillStyle = b.hitFlash > 0 ? '#FFE6D4' : '#966134';
      ctx.fillRect(x, b.y, b.w, b.h);
      ctx.strokeRect(x, b.y, b.w, b.h);
      ctx.beginPath();
      ctx.moveTo(x, b.y);
      ctx.lineTo(x + b.w, b.y + b.h);
      ctx.moveTo(x + b.w, b.y);
      ctx.lineTo(x, b.y + b.h);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawInteractables(
  ctx: CanvasRenderingContext2D,
  items: Interactable[],
  camX: number,
  time: number,
  nearId: string | null
) {
  for (const it of items) {
    const x = it.x - camX;
    if (x + it.w < -60 || x > WORLD_WIDTH + 60) continue;
    ctx.save();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.6;

    if (it.kind === 'merchant' || it.kind === 'morshed') {
      drawSpectator(ctx, x + it.w * 0.5, it.y + it.h, it.kind === 'morshed' ? 5 : 2, time, false);
      if (it.kind === 'morshed') {
        // Tombak drum beside Morshed
        ctx.fillStyle = '#8F5328';
        ctx.beginPath();
        ctx.ellipse(x + it.w * 0.5 + 26, it.y + it.h - 14, 12, 16, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (it.kind === 'bell') {
      // Brass Zurkhaneh Zang bell hanging from wooden frame
      ctx.fillStyle = '#6A4223';
      ctx.fillRect(x, it.y, 10, it.h);
      ctx.fillRect(x + it.w - 10, it.y, 10, it.h);
      ctx.fillRect(x - 6, it.y, it.w + 12, 12);
      ctx.fillStyle = '#E5B748';
      ctx.beginPath();
      ctx.moveTo(x + it.w * 0.5 - 16, it.y + 52);
      ctx.lineTo(x + it.w * 0.5 + 16, it.y + 52);
      ctx.lineTo(x + it.w * 0.5 + 8, it.y + 22);
      ctx.lineTo(x + it.w * 0.5 - 8, it.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (it.kind === 'door') {
      ctx.fillStyle = it.used ? '#2E8B92' : '#5F3A22';
      drawPointedArch(ctx, x + it.w * 0.5, it.y + it.h, it.w, it.h);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E6B74E';
      ctx.beginPath();
      ctx.arc(x + it.w * 0.5, it.y + it.h * 0.56, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (it.kind === 'sign') {
      ctx.fillStyle = '#7C522E';
      ctx.fillRect(x + it.w * 0.5 - 5, it.y + 24, 10, it.h - 24);
      ctx.fillStyle = '#C99E67';
      ctx.fillRect(x, it.y, it.w, 34);
      ctx.strokeRect(x, it.y, it.w, 34);
    }

    // Crisp hover key prompt when hero stands near
    if (nearId === it.id && !it.used) {
      const py = it.y - 26 + Math.sin(time * 6) * 4;
      ctx.fillStyle = '#1E1511';
      ctx.strokeStyle = '#E4B44C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x + it.w * 0.5 - 16, py - 16, 32, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FAF3E6';
      ctx.font = 'bold 14px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('E', x + it.w * 0.5, py + 2);
    }
    ctx.restore();
  }
}

export function drawCoins(ctx: CanvasRenderingContext2D, coins: CoinItem[], camX: number, time: number) {
  for (const c of coins) {
    if (c.collected) continue;
    const x = c.x - camX;
    if (x < -40 || x > WORLD_WIDTH + 40) continue;
    const y = c.y + Math.sin(time * 4.5 + c.bobPhase) * 5;
    ctx.save();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.2;
    if (c.kind === 'coin') {
      const scaleX = Math.max(0.35, Math.abs(Math.cos(time * 3.8 + c.bobPhase)));
      ctx.translate(x, y);
      ctx.scale(scaleX, 1);
      ctx.fillStyle = '#F0C24B';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF2B2';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === 'pomegranate') {
      ctx.fillStyle = '#C9383D';
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Little crown
      ctx.beginPath();
      ctx.moveTo(x - 5, y - 11);
      ctx.lineTo(x, y - 18);
      ctx.lineTo(x + 5, y - 11);
      ctx.stroke();
    } else {
      // Persian glass tea cup (*estekan*)
      ctx.fillStyle = '#A83B2A';
      ctx.beginPath();
      ctx.roundRect(x - 9, y - 12, 18, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E8CF92';
      ctx.fillRect(x - 13, y + 8, 26, 5);
    }
    ctx.restore();
  }
}

export function drawProjectiles(ctx: CanvasRenderingContext2D, projs: Projectile[], camX: number) {
  for (const pr of projs) {
    const x = pr.x - camX;
    if (x < -80 || x > WORLD_WIDTH + 80) continue;
    ctx.save();
    ctx.translate(x, pr.y);
    ctx.rotate(pr.rot);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.4;
    if (pr.kind === 'shockwave') {
      ctx.fillStyle = pr.fromPlayer ? '#F5C64A' : '#E05B32';
      ctx.beginPath();
      ctx.moveTo(-pr.r, 12);
      ctx.quadraticCurveTo(0, -pr.r * 1.4, pr.r, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pr.kind === 'boulder') {
      ctx.fillStyle = '#756C63';
      ctx.beginPath();
      ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#5F5954';
      ctx.beginPath();
      ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
