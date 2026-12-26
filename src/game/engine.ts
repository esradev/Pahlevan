import { audio } from './audio';
import {
  drawBackground,
  drawBreakables,
  drawCoins,
  drawHazards,
  drawInteractables,
  drawPlatforms,
  drawProjectiles,
} from './backgroundRenderer';
import { drawEnemy, drawPlayer } from './characterRenderer';
import {
  ENEMY_ARCHETYPES,
  GRAVITY,
  HERO_DEFS,
  INK_COLOR,
  PLAYER_CONFIG,
  THEME_PALETTES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './constants';
import { getTranslations } from './i18n';
import { getLevelById } from './levels';
import type {
  Breakable,
  CoinItem,
  Language,
  Enemy,
  EnemyKind,
  FloatingText,
  GameScreen,
  HeroArtStyle,
  HeroId,
  HudSnapshot,
  InputState,
  Interactable,
  LevelDef,
  Particle,
  Player,
  Projectile,
} from './types';

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export class PahlevanEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onLevelComplete: (levelId: number, stats: HudSnapshot['levelStats'], isFinal: boolean) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hudEmitTimer = 0;

  private screen: GameScreen = 'TITLE';
  private selectedHero: HeroId = 'porya';
  private heroStyle: HeroArtStyle = 'art';
  private language: Language = 'en';
  private level: LevelDef = getLevelById(1);
  private player!: Player;
  private enemies: Enemy[] = [];
  private breakables: Breakable[] = [];
  private interactables: Interactable[] = [];
  private coins: CoinItem[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];

  private viewWidth = WORLD_WIDTH;
  private dpr = 1;
  private camX = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitstopTimer = 0;

  private coinsCollected = 0;
  private score = 0;
  private comboCount = 0;
  private maxCombo = 0;
  private comboDecayTimer = 0;
  private enemiesDefeated = 0;
  private levelTime = 0;

  private triggeredWaves = new Set<number>();
  private activeWaveIndex = -1;
  private lockLeft = 0;
  private lockRight = 3400;
  private areaLocked = false;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private dialogueText: string | null = null;
  private dialogueTimer = 0;
  private nearInteractId: string | null = null;
  private levelFinishedSequence = 0;
  private advanceHint = false;
  private ambientDustTimer = 0;
  private uidCounter = 1;

  private keyState = {
    left: false,
    right: false,
    up: false,
    down: false,
    block: false,
  };
  private touchState = {
    left: false,
    right: false,
    up: false,
    down: false,
    block: false,
  };
  private bufferedInput: Partial<Record<'jump' | 'punch' | 'kick' | 'special' | 'block' | 'interact' | 'pause', boolean>> = {};

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onLevelComplete: (levelId: number, stats: HudSnapshot['levelStats'], isFinal: boolean) => void,
    initialHero: HeroId = 'porya',
    initialLanguage: Language = 'en',
    initialHeroStyle: HeroArtStyle = 'art'
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize 2D context');
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;
    this.onLevelComplete = onLevelComplete;
    this.selectedHero = initialHero;
    this.language = initialLanguage;
    this.heroStyle = initialHeroStyle;

    this.handleResize();
    this.loadLevel(1, 'TITLE');
    this.bindKeyboard();
    window.addEventListener('resize', this.handleResize);
  }

  public setLanguage(lang: Language) {
    this.language = lang;
    this.emitHud();
  }

  public setHeroStyle(style: HeroArtStyle) {
    this.heroStyle = style;
  }

  private handleResize = () => {
    const w = window.innerWidth || WORLD_WIDTH;
    const h = window.innerHeight || WORLD_HEIGHT;
    const aspect = w / Math.max(1, h);
    // Keep logical height fixed at 720 so characters fill full screen height on mobile!
    this.viewWidth = Math.max(460, Math.min(1560, Math.round(WORLD_HEIGHT * aspect)));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.viewWidth * this.dpr);
    this.canvas.height = Math.round(WORLD_HEIGHT * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
  };

  public setHero(heroId: HeroId) {
    this.selectedHero = heroId;
    if (this.player) {
      const def = HERO_DEFS[heroId];
      this.player.heroId = heroId;
      this.player.maxHp = def.maxHp;
      this.player.hp = def.maxHp;
    }
    this.emitHud();
  }

  public start() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unbindKeyboard();
    window.removeEventListener('resize', this.handleResize);
    audio.stopMusic();
  }

  public startLevel(levelId: number, heroId?: HeroId) {
    if (heroId) this.selectedHero = heroId;
    audio.unlock();
    this.handleResize();
    this.loadLevel(levelId, 'PLAYING');
    audio.startMusic(this.level.theme, this.level.id === 5);
    this.emitHud();
  }

  public restartLevel() {
    this.startLevel(this.level.id);
  }

  public setScreen(screen: GameScreen) {
    this.screen = screen;
    if (screen === 'TITLE') {
      audio.stopMusic();
      this.loadLevel(1, 'TITLE');
    } else if (screen === 'PAUSED') {
      audio.stopMusic();
    } else if (screen === 'PLAYING') {
      audio.unlock();
      const hasBoss = this.enemies.some((e) => e.isBoss && e.aiState !== 'dead');
      audio.startMusic(this.level.theme, hasBoss);
    }
    this.emitHud();
  }

  public togglePause() {
    if (this.screen === 'PLAYING') {
      this.setScreen('PAUSED');
    } else if (this.screen === 'PAUSED') {
      this.setScreen('PLAYING');
    }
  }

  public setTouchDirectional(dx: number, dy: number) {
    this.touchState.left = dx < -0.25;
    this.touchState.right = dx > 0.25;
    this.touchState.up = dy < -0.5;
    this.touchState.down = dy > 0.5;
  }

  public triggerTouchAction(action: 'jump' | 'punch' | 'kick' | 'special' | 'interact') {
    audio.unlock();
    this.bufferedInput[action] = true;
  }

  public setTouchBlock(active: boolean) {
    if (active && !this.touchState.block) {
      this.bufferedInput.block = true;
    }
    this.touchState.block = active;
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.repeat && ['Space', 'KeyW', 'ArrowUp', 'KeyJ', 'KeyK', 'KeyL', 'KeyE', 'Escape', 'KeyP'].includes(e.code)) {
      return;
    }
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    audio.unlock();
    if (code === 'KeyA' || code === 'ArrowLeft') this.keyState.left = true;
    if (code === 'KeyD' || code === 'ArrowRight') this.keyState.right = true;
    if (code === 'KeyW' || code === 'ArrowUp') {
      this.keyState.up = true;
      this.bufferedInput.jump = true;
    }
    if (code === 'KeyS' || code === 'ArrowDown') this.keyState.down = true;
    if (code === 'KeyJ' || code === 'KeyZ') this.bufferedInput.punch = true;
    if (code === 'KeyK' || code === 'KeyX') this.bufferedInput.kick = true;
    if (code === 'KeyL' || code === 'KeyC') this.bufferedInput.special = true;
    if (code === 'Space') {
      if (!this.keyState.block) this.bufferedInput.block = true;
      this.keyState.block = true;
    }
    if (code === 'KeyE') this.bufferedInput.interact = true;
    if (code === 'Escape' || code === 'KeyP') this.bufferedInput.pause = true;
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    const code = e.code;
    if (code === 'KeyA' || code === 'ArrowLeft') this.keyState.left = false;
    if (code === 'KeyD' || code === 'ArrowRight') this.keyState.right = false;
    if (code === 'KeyW' || code === 'ArrowUp') this.keyState.up = false;
    if (code === 'KeyS' || code === 'ArrowDown') this.keyState.down = false;
    if (code === 'Space') this.keyState.block = false;
  };

  private bindKeyboard() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private unbindKeyboard() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  private loadLevel(levelId: number, screen: GameScreen) {
    this.level = getLevelById(levelId);
    this.screen = screen;
    this.camX = 0;
    this.shakeTimer = 0;
    this.hitstopTimer = 0;
    this.coinsCollected = 0;
    this.score = 0;
    this.comboCount = 0;
    this.maxCombo = 0;
    this.comboDecayTimer = 0;
    this.enemiesDefeated = 0;
    this.levelTime = 0;
    this.triggeredWaves.clear();
    this.activeWaveIndex = -1;
    this.areaLocked = false;
    this.lockLeft = 0;
    this.lockRight = this.level.width;
    const tr = getTranslations(this.language);
    this.bannerText = tr.levels[this.level.id]?.title || this.level.title;
    this.bannerTimer = screen === 'PLAYING' ? 2.4 : 0;
    this.dialogueText = null;
    this.dialogueTimer = 0;
    this.nearInteractId = null;
    this.levelFinishedSequence = 0;
    this.advanceHint = false;
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.enemies = [];
    this.bufferedInput = {};

    const heroDef = HERO_DEFS[this.selectedHero];
    this.player = {
      heroId: this.selectedHero,
      x: 150,
      y: this.level.groundY - PLAYER_CONFIG.h,
      vx: 0,
      vy: 0,
      w: PLAYER_CONFIG.w,
      h: PLAYER_CONFIG.h,
      facing: 1,
      grounded: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      hp: heroDef.maxHp,
      maxHp: heroDef.maxHp,
      energy: 40, // start ready to unleash one special!
      maxEnergy: PLAYER_CONFIG.maxEnergy,
      anim: 'idle',
      animTimer: 0,
      stateTimer: 0,
      attackDuration: 0,
      attackHitIds: new Set(),
      comboStep: 0,
      comboWindow: 0,
      invulnTimer: 0,
      hitFlash: 0,
      blockTimer: 0,
      parryWindow: 0,
      isBlocking: false,
      runHoldTimer: 0,
      doubleJumpReady: true,
      stepTimer: 0,
    };

    this.breakables = this.level.breakables.map((b) => ({
      ...b,
      broken: false,
      hitFlash: 0,
    }));

    this.interactables = this.level.interactables.map((it) => ({
      ...it,
      used: false,
    }));

    this.coins = this.level.coins.map((c, idx) => ({
      id: `c_${idx}`,
      x: c.x,
      y: c.y,
      vx: 0,
      vy: 0,
      value: c.value ?? 10,
      bobPhase: idx * 0.7,
      collected: false,
      kind: c.kind ?? 'coin',
      grounded: true,
    }));
  }

  private consumeInput(): InputState {
    const inp: InputState = {
      left: this.keyState.left || this.touchState.left,
      right: this.keyState.right || this.touchState.right,
      up: this.keyState.up || this.touchState.up,
      down: this.keyState.down || this.touchState.down,
      block: this.keyState.block || this.touchState.block,
      jumpPressed: Boolean(this.bufferedInput.jump),
      punchPressed: Boolean(this.bufferedInput.punch),
      kickPressed: Boolean(this.bufferedInput.kick),
      specialPressed: Boolean(this.bufferedInput.special),
      blockPressed: Boolean(this.bufferedInput.block),
      interactPressed: Boolean(this.bufferedInput.interact),
      pausePressed: Boolean(this.bufferedInput.pause),
    };
    this.bufferedInput = {};
    return inp;
  }

  private update(dt: number) {
    this.time += dt;

    // Gentle ambient dust/petals in all states (including animated Title backdrop)
    this.ambientDustTimer -= dt;
    if (this.ambientDustTimer <= 0) {
      this.ambientDustTimer = 0.28;
      const pal = THEME_PALETTES[this.level.theme];
      this.particles.push({
        x: this.camX + Math.random() * WORLD_WIDTH,
        y: Math.random() * (this.level.groundY - 40),
        vx: -18 - Math.random() * 24,
        vy: 10 + Math.random() * 14,
        size: 3 + Math.random() * 3,
        color: pal.dustColor,
        alpha: 0.45,
        life: 3.5,
        maxLife: 3.5,
        gravity: 0,
        kind: 'dust',
        rot: 0,
        vrot: 0,
      });
    }

    if (this.screen === 'TITLE') {
      this.player.animTimer += dt;
      this.camX = Math.sin(this.time * 0.14) * 90 + 90;
      this.updateParticles(dt);
      return;
    }

    const input = this.consumeInput();
    if (input.pausePressed && (this.screen === 'PLAYING' || this.screen === 'PAUSED')) {
      this.togglePause();
      return;
    }

    if (this.screen !== 'PLAYING') {
      this.player.animTimer += dt;
      this.updateParticles(dt);
      return;
    }

    // Hitstop freeze frames for juicy heavy impacts
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      return;
    }

    this.levelTime += dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerText = null;
    }
    if (this.dialogueTimer > 0) {
      this.dialogueTimer -= dt;
      if (this.dialogueTimer <= 0) this.dialogueText = null;
    }
    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) this.comboCount = 0;
    }

    // Victory celebration delay before modal
    if (this.levelFinishedSequence > 0) {
      this.levelFinishedSequence -= dt;
      this.player.anim = 'victory';
      this.player.animTimer += dt;
      this.updateParticles(dt);
      this.updateTexts(dt);
      if (this.levelFinishedSequence <= 0) {
        const isFinal = this.level.id === 5;
        this.screen = isFinal ? 'VICTORY' : 'LEVEL_COMPLETE';
        this.onLevelComplete(this.level.id, this.buildLevelStats(), isFinal);
        this.emitHud();
      }
      return;
    }

    this.updateWaves();
    this.updatePlayer(dt, input);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateBreakables(dt);
    this.updateCoins(dt);
    this.updateHazards();
    this.updateInteractables(input);
    this.updateParticles(dt);
    this.updateTexts(dt);
    this.updateCamera(dt);

    // Passive slight spirit energy regen
    this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + dt * 2.2);

    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.06;
      this.emitHud();
    }
  }

  private updateWaves() {
    if (!this.areaLocked) {
      for (let i = 0; i < this.level.waves.length; i++) {
        if (this.triggeredWaves.has(i)) continue;
        const w = this.level.waves[i];
        if (this.player.x >= w.triggerX) {
          this.triggeredWaves.add(i);
          this.activeWaveIndex = i;
          this.areaLocked = true;
          this.advanceHint = false;
          this.lockLeft = w.lockLeft;
          this.lockRight = w.lockRight;
          if (w.bannerText) {
            const tr = getTranslations(this.language);
            this.bannerText = tr.bannerTranslations[w.bannerText] || w.bannerText;
            this.bannerTimer = 2.6;
          }
          for (const ed of w.enemies) {
            this.spawnEnemy(ed.kind, ed.offsetX, ed.y, i, ed.name, ed.persianName, ed.isBoss);
          }
          if (w.enemies.some((e) => e.isBoss || ENEMY_ARCHETYPES[e.kind].isBoss)) {
            audio.setBossMode(true);
            audio.sfxBell();
          }
          break;
        }
      }
    } else {
      const alive = this.enemies.some((e) => e.waveIndex === this.activeWaveIndex && e.aiState !== 'dead');
      if (!alive) {
        this.areaLocked = false;
        this.lockLeft = 0;
        this.lockRight = this.level.width;
        audio.setBossMode(false);
        const tr = getTranslations(this.language);
        this.spawnFloatingText(this.player.x + 30, this.player.y - 20, tr.engineCallouts.areaCleared, '#FFE373', 1.25);
        this.advanceHint = this.activeWaveIndex < this.level.waves.length - 1 || this.level.id < 5;

        // If Final Boss in Level 5 defeated, trigger celebratory victory finale!
        if (this.level.id === 5 && this.activeWaveIndex === this.level.waves.length - 1) {
          this.triggerLevelVictory();
        }
      }
    }
  }

  private spawnEnemy(
    kind: EnemyKind,
    x: number,
    customY: number | undefined,
    waveIndex: number,
    overrideName?: string,
    overridePersian?: string,
    overrideBoss?: boolean
  ) {
    const arch = ENEMY_ARCHETYPES[kind];
    const enemy: Enemy = {
      id: `e_${this.uidCounter++}`,
      kind,
      name: overrideName || arch.name,
      persianName: overridePersian || arch.persianName,
      isBoss: Boolean(overrideBoss ?? arch.isBoss),
      x,
      y: customY ?? this.level.groundY - arch.h,
      vx: 0,
      vy: 0,
      w: arch.w,
      h: arch.h,
      facing: x > this.player.x ? -1 : 1,
      grounded: true,
      hp: arch.hp,
      maxHp: arch.hp,
      damage: arch.damage,
      speed: arch.speed,
      reach: arch.reach,
      aiState: 'chase',
      stateTimer: 0.35 + Math.random() * 0.4,
      animTimer: Math.random() * 5,
      attackCooldown: 0.6 + Math.random() * 0.5,
      attackVariant: 0,
      hitFlash: 0,
      deathTimer: 0.7,
      hasDealtHit: false,
      phase: 1,
      blockChance: arch.blockChance,
      spawnX: x,
      active: true,
      waveIndex,
    };
    this.enemies.push(enemy);
    this.spawnBurst(x + arch.w / 2, this.level.groundY - 12, '#E5CFA0', 8, 'dust');
  }

  private updatePlayer(dt: number, input: InputState) {
    const p = this.player;
    p.animTimer += dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.parryWindow > 0) p.parryWindow -= dt;
    if (p.comboWindow > 0) {
      p.comboWindow -= dt;
      if (p.comboWindow <= 0) p.comboStep = 0;
    }

    if (p.grounded) {
      p.coyoteTimer = PLAYER_CONFIG.coyoteTime;
      p.doubleJumpReady = true;
    } else if (p.coyoteTimer > 0) {
      p.coyoteTimer -= dt;
    }

    if (input.jumpPressed) p.jumpBufferTimer = PLAYER_CONFIG.jumpBufferTime;
    else if (p.jumpBufferTimer > 0) p.jumpBufferTimer -= dt;

    if (p.anim === 'defeat') {
      p.vx *= 0.85;
      return;
    }

    const inAttack = ['punch1', 'punch2', 'punch3', 'kick', 'special'].includes(p.anim);
    const inHurt = p.anim === 'hurt';

    // Handle active hurt recoil
    if (inHurt) {
      p.stateTimer -= dt;
      p.vx *= Math.pow(0.08, dt);
      if (p.stateTimer <= 0) p.anim = p.grounded ? 'idle' : 'fall';
    } else if (inAttack) {
      p.stateTimer -= dt;
      if (p.anim === 'special') {
        // Spinning wrestling rush forward!
        p.vx = p.facing * 240;
      } else {
        p.vx *= Math.pow(0.04, dt);
      }
      this.checkPlayerAttackHits();
      if (p.stateTimer <= 0) {
        p.anim = p.grounded ? 'idle' : 'fall';
      }
    } else {
      // Blocking & Parry
      const heroDef = HERO_DEFS[p.heroId];
      if (input.block && p.grounded) {
        if (!p.isBlocking && input.blockPressed) {
          p.parryWindow = heroDef.parryWindow;
        }
        p.isBlocking = true;
        p.anim = 'block';
        p.vx *= Math.pow(0.01, dt);
      } else {
        p.isBlocking = false;
        const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        if (moveDir !== 0) {
          p.facing = moveDir as 1 | -1;
          p.runHoldTimer += dt;
          const speed = p.runHoldTimer > 0.35 ? heroDef.runSpeed : heroDef.walkSpeed;
          p.vx = moveDir * speed;
          if (p.grounded) {
            p.anim = p.runHoldTimer > 0.35 ? 'run' : 'walk';
            p.stepTimer -= dt;
            if (p.stepTimer <= 0) {
              p.stepTimer = p.anim === 'run' ? 0.2 : 0.32;
              this.spawnDust(p.x + p.w * 0.5 - p.facing * 14, p.y + p.h - 4, 2);
            }
          }
        } else {
          p.runHoldTimer = 0;
          p.vx *= Math.pow(0.002, dt);
          if (Math.abs(p.vx) < 8) p.vx = 0;
          if (p.grounded) p.anim = 'idle';
        }
      }

      // Jump / Double Jump
      if (p.jumpBufferTimer > 0) {
        if (p.coyoteTimer > 0) {
          p.vy = PLAYER_CONFIG.jumpForce;
          p.grounded = false;
          p.coyoteTimer = 0;
          p.jumpBufferTimer = 0;
          p.isBlocking = false;
          p.anim = 'jump';
          audio.sfxJump();
          this.spawnDust(p.x + p.w * 0.5, p.y + p.h, 5);
        } else if (p.doubleJumpReady) {
          p.vy = PLAYER_CONFIG.doubleJumpForce;
          p.doubleJumpReady = false;
          p.jumpBufferTimer = 0;
          p.anim = 'jump';
          audio.sfxJump();
          this.spawnRing(p.x + p.w * 0.5, p.y + p.h, 34, '#EED69C');
        }
      }

      // Attacks
      if (input.specialPressed && p.energy >= PLAYER_CONFIG.specialCost) {
        this.startPlayerAttack('special');
      } else if (input.punchPressed) {
        const next = p.comboStep === 0 ? 'punch1' : p.comboStep === 1 ? 'punch2' : 'punch3';
        p.comboStep = (p.comboStep + 1) % 3;
        p.comboWindow = PLAYER_CONFIG.comboWindow;
        this.startPlayerAttack(next);
      } else if (input.kickPressed) {
        p.comboStep = 0;
        this.startPlayerAttack('kick');
      }
    }

    // Apply gravity & integrate
    const prevFootY = p.y + p.h;
    p.vy += GRAVITY * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Horizontal clamp to arena/world bounds
    const minX = this.areaLocked ? this.lockLeft + 10 : 12;
    const maxX = (this.areaLocked ? this.lockRight : this.level.width) - p.w - 12;
    if (p.x < minX) p.x = minX;
    if (p.x > maxX) p.x = maxX;

    // Ground & One-way platform collisions
    p.grounded = false;
    const dropDown = input.down && input.jumpPressed;
    if (p.vy >= 0 && !dropDown) {
      for (const pl of this.level.platforms) {
        if (
          p.x + p.w - 12 > pl.x &&
          p.x + 12 < pl.x + pl.w &&
          prevFootY <= pl.y + 10 &&
          p.y + p.h >= pl.y
        ) {
          p.y = pl.y - p.h;
          p.vy = 0;
          p.grounded = true;
          break;
        }
      }
    }

    if (p.y + p.h >= this.level.groundY) {
      if (p.vy > 360) this.spawnDust(p.x + p.w * 0.5, this.level.groundY, 4);
      p.y = this.level.groundY - p.h;
      p.vy = 0;
      p.grounded = true;
    }

    if (!p.grounded && !inAttack && !inHurt) {
      p.anim = p.vy < 0 ? 'jump' : 'fall';
    }
  }

  private startPlayerAttack(kind: 'punch1' | 'punch2' | 'punch3' | 'kick' | 'special') {
    const p = this.player;
    p.isBlocking = false;
    p.anim = kind;
    p.animTimer = 0;
    p.attackHitIds.clear();

    if (kind === 'punch1') {
      p.stateTimer = 0.22;
      p.attackDuration = 0.22;
      p.vx = p.facing * 120;
      audio.sfxSwing(false);
    } else if (kind === 'punch2') {
      p.stateTimer = 0.25;
      p.attackDuration = 0.25;
      p.vx = p.facing * 170;
      audio.sfxSwing(false);
    } else if (kind === 'punch3') {
      p.stateTimer = 0.34;
      p.attackDuration = 0.34;
      p.vx = p.facing * 200;
      audio.sfxSwing(true);
    } else if (kind === 'kick') {
      p.stateTimer = 0.31;
      p.attackDuration = 0.31;
      p.vx = p.facing * 190;
      audio.sfxSwing(true);
    } else {
      const heroDef = HERO_DEFS[p.heroId];
      p.energy = Math.max(0, p.energy - PLAYER_CONFIG.specialCost);
      p.stateTimer = 0.52;
      p.attackDuration = 0.52;
      p.invulnTimer = 0.55;
      audio.sfxSpecial();
      this.addShake(9, 0.24);
      this.spawnRing(p.x + p.w * 0.5, p.y + p.h * 0.55, 84, heroDef.specialColor);
      const tr = getTranslations(this.language);
      this.spawnFloatingText(p.x + p.w * 0.5, p.y - 24, `${tr.heroes[p.heroId].specialName}!`, heroDef.specialColor, 1.2);
      this.projectiles.push({
        id: `pr_${this.uidCounter++}`,
        x: p.x + p.w * 0.5 + p.facing * 42,
        y: this.level.groundY - 14,
        vx: p.facing * 540,
        vy: 0,
        r: 32,
        damage: Math.round(34 * heroDef.damageMult),
        fromPlayer: true,
        kind: 'shockwave',
        life: 0.72,
        rot: 0,
        hit: false,
      });
    }
  }

  private checkPlayerAttackHits() {
    const p = this.player;
    const heroDef = HERO_DEFS[p.heroId];
    const isSpecial = p.anim === 'special';
    const isHeavy = p.anim === 'punch3' || p.anim === 'kick' || isSpecial;
    const reach = isSpecial ? 105 : p.anim === 'kick' ? 92 : p.anim === 'punch2' ? 84 : 78;
    const hx = isSpecial ? p.x - 42 : p.facing === 1 ? p.x + p.w * 0.45 : p.x + p.w * 0.55 - reach;
    const hw = isSpecial ? p.w + 84 : reach;
    const hy = p.y + (p.anim === 'punch3' ? -10 : 12);
    const hh = p.h - 8;
    const baseDmg =
      p.anim === 'punch1' ? 14 :
      p.anim === 'punch2' ? 18 :
      p.anim === 'punch3' ? 28 :
      p.anim === 'kick' ? 24 : 42;
    const dmg = Math.round(baseDmg * heroDef.damageMult);

    // Hit enemies
    for (const e of this.enemies) {
      if (e.aiState === 'dead' || p.attackHitIds.has(e.id)) continue;
      if (rectsOverlap(hx, hy, hw, hh, e.x, e.y, e.w, e.h)) {
        p.attackHitIds.add(e.id);
        this.damageEnemy(e, dmg, isHeavy, p.facing);
      }
    }

    // Hit breakables
    for (const b of this.breakables) {
      if (b.broken || p.attackHitIds.has(b.id)) continue;
      if (rectsOverlap(hx, hy, hw, hh, b.x, b.y, b.w, b.h)) {
        p.attackHitIds.add(b.id);
        b.hp -= dmg;
        b.hitFlash = 0.12;
        audio.sfxBreak();
        this.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, '#D8A36D', 8, 'shard');
        if (b.hp <= 0) {
          b.broken = true;
          this.score += 35;
          this.spawnDrop(b.x + b.w / 2, b.y + b.h * 0.4, b.drops);
        }
      }
    }
  }

  private damageEnemy(e: Enemy, dmg: number, heavy: boolean, dir: 1 | -1) {
    // Shield / defensive block check (bypassed by heavy/special or if enemy is stunned)
    if (!heavy && e.aiState === 'block' && e.facing === -dir) {
      audio.sfxBlock(false);
      this.spawnBurst(e.x + e.w * 0.5 + e.facing * 24, e.y + e.h * 0.45, '#7DE4EA', 6, 'spark');
      const tr = getTranslations(this.language);
      this.spawnFloatingText(e.x + e.w * 0.5, e.y - 12, tr.engineCallouts.blocked, '#9AE4E9', 0.95);
      e.vx = dir * 120;
      return;
    }

    e.hp -= dmg;
    e.hitFlash = 0.13;
    this.comboCount++;
    if (this.comboCount > this.maxCombo) this.maxCombo = this.comboCount;
    this.comboDecayTimer = 2.6;
    const heroDef = HERO_DEFS[this.player.heroId];
    this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + (heavy ? 11 : 7) * heroDef.energyGainMult);
    this.score += Math.round(dmg * (1 + Math.min(this.comboCount, 12) * 0.08));

    audio.sfxHit(heavy);
    this.hitstopTimer = heavy ? 0.055 : 0.025;
    this.addShake(heavy ? 7 : 3.2, heavy ? 0.16 : 0.09);

    const hitX = e.x + e.w * 0.5;
    const hitY = e.y + e.h * 0.42;
    this.spawnBurst(hitX, hitY, heavy ? '#FFE074' : '#FFF1CC', heavy ? 12 : 7, 'spark');
    this.spawnFloatingText(hitX, e.y - 8, `${dmg}`, heavy ? '#FFD95A' : '#FFFFFF', heavy ? 1.2 : 0.95);

    // Boss phase 2 transition at 50% HP!
    if (e.isBoss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
      e.phase = 2;
      e.speed *= 1.18;
      this.addShake(11, 0.3);
      this.spawnRing(hitX, hitY, 96, '#F27D3D');
      const tr = getTranslations(this.language);
      this.spawnFloatingText(hitX, e.y - 36, tr.engineCallouts.enraged, '#FF7B4A', 1.35);
      audio.sfxBell();
    }

    if (e.hp <= 0) {
      e.hp = 0;
      e.aiState = 'dead';
      e.deathTimer = 0.72;
      this.enemiesDefeated++;
      const archScore = ENEMY_ARCHETYPES[e.kind].score;
      this.score += archScore;
      this.spawnDrop(hitX, hitY, e.isBoss ? 'coins3' : Math.random() < 0.2 ? 'tea' : 'coin');
      this.spawnBurst(hitX, hitY, '#EBD3A2', 12, 'dust');
    } else if (heavy || !e.isBoss) {
      e.aiState = 'hurt';
      e.stateTimer = e.isBoss ? 0.18 : 0.28;
      e.vx = dir * (e.isBoss ? 120 : heavy ? 290 : 190);
      if (heavy && !e.isBoss && e.grounded) {
        e.vy = -210;
        e.grounded = false;
      }
    }
  }

  private damagePlayer(dmg: number, dir: 1 | -1, attacker?: Enemy) {
    const p = this.player;
    if (p.invulnTimer > 0 || p.anim === 'defeat') return;

    // Block / Parry check!
    if (p.isBlocking && p.facing === -dir) {
      if (p.parryWindow > 0) {
        audio.sfxBlock(true);
        p.energy = Math.min(p.maxEnergy, p.energy + 20);
        this.spawnRing(p.x + p.w * 0.5 + p.facing * 24, p.y + 60, 56, '#FFE37D');
        const tr = getTranslations(this.language);
        this.spawnFloatingText(p.x + p.w * 0.5, p.y - 22, tr.engineCallouts.parry, '#FFE37D', 1.3);
        if (attacker) {
          attacker.aiState = 'stunned';
          attacker.stateTimer = 1.6;
          attacker.vx = -dir * 190;
        }
        this.addShake(5, 0.12);
        return;
      }
      const chip = Math.max(1, Math.round(dmg * 0.2));
      p.hp = Math.max(1, p.hp - chip);
      p.vx = dir * 130;
      p.energy = Math.min(p.maxEnergy, p.energy + 5);
      audio.sfxBlock(false);
      this.spawnBurst(p.x + p.w * 0.5 + p.facing * 26, p.y + 62, '#6CE0E6', 6, 'spark');
      this.spawnFloatingText(p.x + p.w * 0.5, p.y - 12, `-${chip}`, '#9AE4E9', 0.9);
      return;
    }

    p.hp = Math.max(0, p.hp - dmg);
    p.hitFlash = 0.18;
    p.invulnTimer = 0.65;
    p.anim = 'hurt';
    p.stateTimer = 0.28;
    p.vx = dir * 240;
    p.vy = -210;
    p.grounded = false;
    this.comboCount = 0;

    audio.sfxHurt();
    this.addShake(8, 0.2);
    this.spawnBurst(p.x + p.w * 0.5, p.y + 60, '#FF7A66', 10, 'spark');
    this.spawnFloatingText(p.x + p.w * 0.5, p.y - 12, `-${dmg}`, '#FF6E5A', 1.15);

    if (p.hp <= 0) {
      p.anim = 'defeat';
      audio.stopMusic();
      this.screen = 'GAME_OVER';
      this.emitHud();
    }
  }

  private updateEnemies(dt: number) {
    const p = this.player;
    const pcx = p.x + p.w * 0.5;

    for (const e of this.enemies) {
      e.animTimer += dt;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      if (e.aiState === 'dead') {
        e.deathTimer -= dt;
        continue;
      }

      const ecx = e.x + e.w * 0.5;
      const dx = pcx - ecx;
      const absDx = Math.abs(dx);
      const dirToPlayer: 1 | -1 = dx >= 0 ? 1 : -1;

      if (e.aiState === 'hurt' || e.aiState === 'stunned') {
        e.stateTimer -= dt;
        e.vx *= Math.pow(0.08, dt);
        if (e.stateTimer <= 0) e.aiState = 'chase';
      } else if (e.aiState === 'block') {
        e.stateTimer -= dt;
        e.vx = 0;
        e.facing = dirToPlayer;
        if (e.stateTimer <= 0) e.aiState = 'chase';
      } else if (e.aiState === 'windup') {
        e.stateTimer -= dt;
        e.vx = 0;
        if (e.stateTimer <= 0) {
          e.hasDealtHit = false;
          if (e.kind === 'div' && e.attackVariant === 1) {
            e.aiState = 'leap';
            e.vy = -660;
            e.vx = e.facing * 420;
            e.grounded = false;
            e.shakeOnLand = true;
            e.stateTimer = 0.85;
          } else if (e.kind === 'sangin' && e.attackVariant === 1) {
            e.aiState = 'charge';
            e.vx = e.facing * (e.phase === 2 ? 430 : 350);
            e.stateTimer = 0.68;
          } else {
            e.aiState = 'attack';
            e.stateTimer = e.isBoss ? 0.34 : 0.28;
            if (e.kind === 'ranged') {
              this.fireEnemyProjectile(e, 'stone');
              e.hasDealtHit = true;
            } else if (e.kind === 'div' && e.attackVariant === 2) {
              this.fireEnemyProjectile(e, 'boulder');
              e.hasDealtHit = true;
            }
          }
        }
      } else if (e.aiState === 'charge') {
        e.stateTimer -= dt;
        if (!e.hasDealtHit && rectsOverlap(e.x, e.y, e.w, e.h, p.x, p.y, p.w, p.h)) {
          e.hasDealtHit = true;
          this.damagePlayer(e.damage + 4, e.facing, e);
        }
        if (e.stateTimer <= 0) {
          e.aiState = 'recover';
          e.stateTimer = 0.55;
          e.vx = 0;
        }
      } else if (e.aiState === 'leap') {
        e.stateTimer -= dt;
        if (e.grounded && e.vy >= 0) {
          if (e.shakeOnLand) {
            e.shakeOnLand = false;
            this.addShake(11, 0.28);
            audio.sfxHit(true);
            this.spawnRing(ecx, this.level.groundY - 6, 110, '#E8733A');
            this.projectiles.push({
              id: `pr_${this.uidCounter++}`,
              x: ecx - 28,
              y: this.level.groundY - 14,
              vx: -390,
              vy: 0,
              r: 26,
              damage: 18,
              fromPlayer: false,
              kind: 'shockwave',
              life: 0.9,
              rot: 0,
              hit: false,
            });
            this.projectiles.push({
              id: `pr_${this.uidCounter++}`,
              x: ecx + 28,
              y: this.level.groundY - 14,
              vx: 390,
              vy: 0,
              r: 26,
              damage: 18,
              fromPlayer: false,
              kind: 'shockwave',
              life: 0.9,
              rot: 0,
              hit: false,
            });
          }
          e.aiState = 'recover';
          e.stateTimer = 0.6;
          e.vx = 0;
        }
      } else if (e.aiState === 'attack') {
        e.stateTimer -= dt;
        if (!e.hasDealtHit && e.kind !== 'ranged') {
          const ax = e.facing === 1 ? e.x + e.w * 0.4 : e.x + e.w * 0.6 - e.reach;
          if (rectsOverlap(ax, e.y + 8, e.reach, e.h - 12, p.x, p.y, p.w, p.h)) {
            e.hasDealtHit = true;
            this.damagePlayer(e.damage, e.facing, e);
          }
        }
        if (e.stateTimer <= 0) {
          e.aiState = 'recover';
          e.stateTimer = e.isBoss ? 0.45 : 0.4;
          e.attackCooldown = e.isBoss ? (e.phase === 2 ? 0.8 : 1.15) : e.kind === 'fast' ? 0.85 : 1.3;
        }
      } else if (e.aiState === 'recover') {
        e.stateTimer -= dt;
        e.vx *= Math.pow(0.05, dt);
        if (e.stateTimer <= 0) e.aiState = 'chase';
      } else {
        // Chase / spacing / attack selection
        e.facing = dirToPlayer;
        if (e.kind === 'ranged') {
          if (absDx < 200) {
            e.vx = -dirToPlayer * e.speed;
          } else if (absDx > 390) {
            e.vx = dirToPlayer * e.speed;
          } else {
            e.vx = 0;
            if (e.attackCooldown <= 0) {
              e.aiState = 'windup';
              e.stateTimer = 0.62;
            }
          }
        } else {
          const desiredDist = e.reach * 0.78;
          if (absDx > desiredDist) {
            e.vx = dirToPlayer * e.speed;
          } else {
            e.vx = 0;
            if (e.attackCooldown <= 0) {
              if (e.kind === 'defender' && Math.random() < e.blockChance) {
                e.aiState = 'block';
                e.stateTimer = 1.1;
              } else {
                e.attackVariant = e.isBoss ? Math.floor(Math.random() * 3) : 0;
                e.aiState = 'windup';
                e.stateTimer = e.isBoss ? (e.phase === 2 ? 0.44 : 0.56) : e.kind === 'fast' ? 0.32 : e.kind === 'heavy' ? 0.58 : 0.45;
              }
            }
          }
          // Boss special mid-range attacks!
          if (e.isBoss && absDx > 190 && absDx < 480 && e.attackCooldown <= 0) {
            if (e.kind === 'sangin') {
              e.attackVariant = 1; // charge
              e.aiState = 'windup';
              e.stateTimer = 0.62;
              e.attackCooldown = 2.0;
            } else if (e.kind === 'div') {
              e.attackVariant = Math.random() < 0.5 ? 1 : 2; // leap slam or boulder
              e.aiState = 'windup';
              e.stateTimer = 0.66;
              e.attackCooldown = 2.1;
            }
          }
        }
      }

      // Integrate enemy physics
      e.vy += GRAVITY * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;

      const minX = this.areaLocked ? this.lockLeft + 8 : 20;
      const maxX = (this.areaLocked ? this.lockRight : this.level.width) - e.w - 8;
      if (e.x < minX) e.x = minX;
      if (e.x > maxX) e.x = maxX;

      if (e.y + e.h >= this.level.groundY) {
        e.y = this.level.groundY - e.h;
        e.vy = 0;
        e.grounded = true;
      }
    }

    // Prune vanished corpses
    this.enemies = this.enemies.filter((e) => !(e.aiState === 'dead' && e.deathTimer <= 0));
  }

  private fireEnemyProjectile(e: Enemy, kind: 'stone' | 'boulder') {
    const startX = e.x + e.w * 0.5 + e.facing * 26;
    const startY = e.y + e.h * 0.35;
    const dx = this.player.x + this.player.w * 0.5 - startX;
    const vx = Math.sign(dx || e.facing) * (kind === 'boulder' ? 370 : 350);
    const vy = kind === 'boulder' ? -300 : -260;
    this.projectiles.push({
      id: `pr_${this.uidCounter++}`,
      x: startX,
      y: startY,
      vx,
      vy,
      r: kind === 'boulder' ? 22 : 11,
      damage: kind === 'boulder' ? 18 : 10,
      fromPlayer: false,
      kind,
      life: 2.2,
      rot: 0,
      hit: false,
    });
    audio.sfxSwing(kind === 'boulder');
  }

  private updateProjectiles(dt: number) {
    const p = this.player;
    for (const pr of this.projectiles) {
      if (pr.hit) continue;
      pr.life -= dt;
      if (pr.kind !== 'shockwave') {
        pr.vy += 680 * dt;
        pr.rot += dt * 7;
      }
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.fromPlayer) {
        for (const e of this.enemies) {
          if (e.aiState === 'dead') continue;
          if (rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, e.x, e.y, e.w, e.h)) {
            this.damageEnemy(e, pr.damage, true, pr.vx >= 0 ? 1 : -1);
            if (pr.kind !== 'shockwave') pr.hit = true;
          }
        }
      } else {
        if (rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, p.x, p.y, p.w, p.h)) {
          this.damagePlayer(pr.damage, pr.vx >= 0 ? 1 : -1);
          pr.hit = true;
        }
      }

      if (pr.kind !== 'shockwave' && pr.y >= this.level.groundY - pr.r) {
        pr.hit = true;
        this.spawnDust(pr.x, this.level.groundY, 5);
      }
    }
    this.projectiles = this.projectiles.filter((pr) => !pr.hit && pr.life > 0);
  }

  private updateBreakables(dt: number) {
    for (const b of this.breakables) {
      if (b.hitFlash > 0) b.hitFlash -= dt;
    }
  }

  private spawnDrop(x: number, y: number, kind: Breakable['drops']) {
    if (kind === 'coins3') {
      for (let i = -1; i <= 1; i++) {
        this.coins.push({
          id: `d_${this.uidCounter++}`,
          x,
          y,
          vx: i * 95,
          vy: -320 - Math.abs(i) * 40,
          value: 15,
          bobPhase: Math.random() * 6,
          collected: false,
          kind: 'coin',
          grounded: false,
        });
      }
    } else {
      this.coins.push({
        id: `d_${this.uidCounter++}`,
        x,
        y,
        vx: (Math.random() - 0.5) * 90,
        vy: -300,
        value: kind === 'coin' ? 15 : 0,
        bobPhase: Math.random() * 6,
        collected: false,
        kind,
        grounded: false,
      });
    }
  }

  private updateCoins(dt: number) {
    const p = this.player;
    for (const c of this.coins) {
      if (c.collected) continue;
      if (!c.grounded) {
        c.vy += GRAVITY * 0.72 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.y >= this.level.groundY - 22) {
          c.y = this.level.groundY - 22;
          c.vy = 0;
          c.vx = 0;
          c.grounded = true;
        }
      }
      if (rectsOverlap(p.x - 10, p.y - 10, p.w + 20, p.h + 20, c.x - 16, c.y - 16, 32, 32)) {
        c.collected = true;
        if (c.kind === 'coin') {
          this.coinsCollected += c.value;
          this.score += c.value * 2;
          audio.sfxCoin();
          this.spawnFloatingText(c.x, c.y - 14, `+${c.value}`, '#FFE074', 0.9);
        } else {
          const heal = c.kind === 'pomegranate' ? 45 : 30;
          p.hp = Math.min(p.maxHp, p.hp + heal);
          p.energy = Math.min(p.maxEnergy, p.energy + 15);
          audio.sfxHeal();
          const tr = getTranslations(this.language);
          this.spawnFloatingText(c.x, c.y - 16, `+${heal} ${tr.engineCallouts.hpShort}`, '#6BE3A4', 1.05);
        }
      }
    }
  }

  private updateHazards() {
    const p = this.player;
    for (const h of this.level.hazards) {
      if (rectsOverlap(p.x + 8, p.y + 12, p.w - 16, p.h - 14, h.x + 4, h.y + 4, h.w - 8, h.h - 4)) {
        this.damagePlayer(h.damage, p.facing === 1 ? -1 : 1);
      }
    }
  }

  private updateInteractables(input: InputState) {
    const p = this.player;
    let found: Interactable | null = null;
    for (const it of this.interactables) {
      if (rectsOverlap(p.x - 24, p.y - 10, p.w + 48, p.h + 20, it.x, it.y, it.w, it.h)) {
        found = it;
        break;
      }
    }
    this.nearInteractId = found ? found.id : null;

    if (found && input.interactPressed) {
      const tr = getTranslations(this.language);
      if (found.completesLevel && this.areaLocked) {
        this.dialogueText = tr.engineCallouts.defeatFirst;
        this.dialogueTimer = 2.6;
        return;
      }
      this.dialogueText = tr.dialogueTranslations[found.message] || found.message;
      this.dialogueTimer = 4.2;
      if (found.kind === 'bell') audio.sfxBell();
      if (found.heals && !found.used) {
        p.hp = p.maxHp;
        audio.sfxHeal();
        this.spawnFloatingText(p.x + p.w * 0.5, p.y - 16, tr.engineCallouts.fullHealth, '#6BE3A4', 1.15);
      }
      if (found.grantsEnergy && !found.used) {
        p.energy = p.maxEnergy;
        this.spawnFloatingText(p.x + p.w * 0.5, p.y - 36, tr.engineCallouts.spiritFull, '#6AE3E9', 1.15);
      }
      if (found.completesLevel) {
        found.used = true;
        this.triggerLevelVictory();
      } else {
        found.used = true;
      }
    }
  }

  private triggerLevelVictory() {
    if (this.levelFinishedSequence > 0) return;
    audio.stopMusic();
    audio.sfxVictory();
    this.levelFinishedSequence = 1.65;
    const tr = getTranslations(this.language);
    this.bannerText = this.level.id === 5 ? tr.engineCallouts.victoryBanner : tr.engineCallouts.stageClearBanner;
    this.bannerTimer = 2.0;
    for (let i = 0; i < 28; i++) {
      this.particles.push({
        x: this.camX + Math.random() * WORLD_WIDTH,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 90,
        vy: 120 + Math.random() * 140,
        size: 6 + Math.random() * 6,
        color: ['#F0C24B', '#3FA6AD', '#D14F42', '#FAF3E6'][i % 4],
        alpha: 1,
        life: 2.2,
        maxLife: 2.2,
        gravity: 40,
        kind: 'petal',
        rot: Math.random() * 6,
        vrot: 3 + Math.random() * 4,
      });
    }
  }

  private updateCamera(dt: number) {
    const vw = this.viewWidth;
    let target: number;
    if (this.areaLocked && this.lockRight - this.lockLeft <= vw) {
      target = (this.lockLeft + this.lockRight) * 0.5 - vw * 0.5;
    } else if (this.areaLocked) {
      const follow = this.player.x + this.player.w * 0.5 - vw * 0.5;
      target = Math.max(this.lockLeft, Math.min(this.lockRight - vw, follow));
    } else {
      target = this.player.x + this.player.facing * Math.min(95, vw * 0.1) - vw * 0.42;
    }
    const maxCam = Math.max(0, this.level.width - vw);
    const clamped = Math.max(0, Math.min(maxCam, target));
    this.camX += (clamped - this.camX) * Math.min(1, dt * 6.5);
  }

  private addShake(intensity: number, duration: number) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  private spawnDust(x: number, y: number, count: number) {
    this.spawnBurst(x, y, '#E6CEA0', count, 'dust');
  }

  private spawnRing(x: number, y: number, size: number, color: string) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size,
      color,
      alpha: 0.9,
      life: 0.34,
      maxLife: 0.34,
      gravity: 0,
      kind: 'ring',
      rot: 0,
      vrot: 0,
    });
  }

  private spawnBurst(x: number, y: number, color: string, count: number, kind: Particle['kind']) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = kind === 'dust' ? 40 + Math.random() * 80 : 90 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (kind === 'shard' ? 140 : 40),
        size: kind === 'dust' ? 7 + Math.random() * 8 : 4 + Math.random() * 5,
        color,
        alpha: 1,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        gravity: kind === 'shard' ? 680 : kind === 'dust' ? -30 : 220,
        kind,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 10,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, scale = 1) {
    this.texts.push({
      x,
      y,
      vy: -65,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
      scale,
    });
  }

  private updateParticles(dt: number) {
    for (const pt of this.particles) {
      pt.life -= dt;
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vrot * dt;
      pt.alpha = Math.max(0, pt.life / pt.maxLife);
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }

  private updateTexts(dt: number) {
    for (const tx of this.texts) {
      tx.life -= dt;
      tx.y += tx.vy * dt;
      tx.vy *= Math.pow(0.25, dt);
    }
    this.texts = this.texts.filter((tx) => tx.life > 0);
  }

  private render() {
    const ctx = this.ctx;
    const vw = this.viewWidth;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, vw, WORLD_HEIGHT);

    // Apply micro screen shake
    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.2);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 1.4);
    }

    const cheering = this.levelFinishedSequence > 0 || this.screen === 'VICTORY';
    drawBackground(ctx, this.level, this.camX, this.time, cheering);
    drawPlatforms(ctx, this.level.platforms, this.camX);
    drawHazards(ctx, this.level.hazards, this.camX, this.time);

    // Diegetic wooden tutorial signs in Level 1
    if (this.level.tutorialHints && this.screen === 'PLAYING') {
      const tr = getTranslations(this.language);
      for (const hint of this.level.tutorialHints) {
        const hx = hint.x - this.camX;
        if (hx < -120 || hx > WORLD_WIDTH + 120) continue;
        const localizedLabel = tr.tutorialSigns[hint.label] || hint.label;
        ctx.save();
        ctx.fillStyle = 'rgba(28, 19, 14, 0.72)';
        ctx.strokeStyle = 'rgba(229, 183, 72, 0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(hx - 48, hint.y - 26, 96, 42, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFE382';
        ctx.font = 'bold 13px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hint.key, hx, hint.y - 8);
        ctx.fillStyle = '#F2E7D2';
        ctx.font = this.language === 'fa' ? '600 11px Vazirmatn, sans-serif' : '600 11px Plus Jakarta Sans, sans-serif';
        ctx.fillText(localizedLabel, hx, hint.y + 9);
        ctx.restore();
      }
    }

    drawInteractables(ctx, this.interactables, this.camX, this.time, this.nearInteractId);
    drawBreakables(ctx, this.breakables, this.camX);
    drawCoins(ctx, this.coins, this.camX, this.time);

    // World entities
    ctx.save();
    ctx.translate(-this.camX, 0);

    for (const e of this.enemies) {
      drawEnemy(ctx, e, this.time);
    }
    drawPlayer(ctx, this.player, this.time, this.heroStyle);

    ctx.restore();

    drawProjectiles(ctx, this.projectiles, this.camX);

    // Particles
    for (const pt of this.particles) {
      const x = pt.x - this.camX;
      ctx.save();
      ctx.globalAlpha = pt.alpha;
      if (pt.kind === 'ring') {
        const radius = pt.size * (1.2 - pt.alpha * 0.7);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 5 * pt.alpha;
        ctx.beginPath();
        ctx.arc(x, pt.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === 'petal' || pt.kind === 'shard') {
        ctx.translate(x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = INK_COLOR;
        ctx.lineWidth = 1.4;
        ctx.fillRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
        ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.35, pt.size, pt.size * 0.7);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating combat numbers & callouts
    for (const tx of this.texts) {
      const x = tx.x - this.camX;
      ctx.save();
      ctx.globalAlpha = Math.min(1, tx.life / (tx.maxLife * 0.45));
      ctx.font = this.language === 'fa'
        ? `700 ${Math.round(20 * tx.scale)}px Vazirmatn, Plus Jakarta Sans, sans-serif`
        : `700 ${Math.round(20 * tx.scale)}px Plus Jakarta Sans, sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = 4;
      ctx.strokeText(tx.text, x, tx.y);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, x, tx.y);
      ctx.restore();
    }

    // Soft vignette frame polish
    const vig = ctx.createRadialGradient(
      vw * 0.5,
      WORLD_HEIGHT * 0.5,
      vw * 0.32,
      vw * 0.5,
      WORLD_HEIGHT * 0.5,
      vw * 0.65
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(20,12,8,0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, vw, WORLD_HEIGHT);

    ctx.restore();
  }

  private buildLevelStats(): HudSnapshot['levelStats'] {
    const stars =
      this.player.hp >= this.player.maxHp * 0.75 && this.maxCombo >= 5
        ? 3
        : this.player.hp >= this.player.maxHp * 0.4
          ? 2
          : 1;
    return {
      timeSec: Math.round(this.levelTime),
      coinsEarned: this.coinsCollected,
      enemiesDefeated: this.enemiesDefeated,
      maxCombo: this.maxCombo,
      score: this.score + this.coinsCollected * 3,
      stars,
    };
  }

  private emitHud() {
    const bossEntity = this.enemies.find((e) => e.isBoss && e.aiState !== 'dead') || null;
    const nearIt = this.interactables.find((it) => it.id === this.nearInteractId) || null;
    const tr = getTranslations(this.language);
    this.onHudUpdate({
      screen: this.screen,
      heroId: this.player.heroId,
      heroName: HERO_DEFS[this.player.heroId].name,
      heroPersianName: HERO_DEFS[this.player.heroId].persianName,
      levelId: this.level.id,
      levelTitle: tr.levels[this.level.id]?.title || this.level.title,
      levelPersianTitle: this.level.persianTitle,
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      energy: Math.floor(this.player.energy),
      maxEnergy: this.player.maxEnergy,
      coins: this.coinsCollected,
      score: this.score,
      comboCount: this.comboCount,
      objective: tr.levels[this.level.id]?.objective || this.level.objective,
      enemiesRemaining: this.enemies.filter((e) => e.aiState !== 'dead').length,
      totalWaveCount: this.level.waves.length,
      currentWaveIndex: Math.max(0, this.activeWaveIndex + 1),
      areaLocked: this.areaLocked,
      advanceHint: this.advanceHint,
      nearInteractLabel: nearIt ? tr.interactLabels[nearIt.label] || nearIt.label : null,
      dialogueText: this.dialogueText,
      bannerText: this.bannerText,
      boss: bossEntity
        ? {
            name: bossEntity.name,
            persianName: bossEntity.persianName,
            hp: Math.ceil(bossEntity.hp),
            maxHp: bossEntity.maxHp,
            phase: bossEntity.phase,
          }
        : null,
      levelStats: this.buildLevelStats(),
      progress: Math.max(0, Math.min(1, this.player.x / Math.max(1, this.level.goalX))),
    });
  }
}
