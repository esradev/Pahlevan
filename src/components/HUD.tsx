import { ArrowRight, Coins, HelpCircle, Pause, Volume2, VolumeX } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { HeroPortrait } from './HeroPortrait';
import type { HeroArtStyle, HudSnapshot, Language } from '../game/types';

interface HUDProps {
  hud: HudSnapshot;
  language: Language;
  heroStyle: HeroArtStyle;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onOpenTour: () => void;
}

export function HUD({
  hud,
  language,
  heroStyle,
  muted,
  onPause,
  onToggleMute,
  onOpenTour,
}: HUDProps) {
  const t = getTranslations(language);
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const enPct = Math.max(0, Math.min(100, (hud.energy / hud.maxEnergy) * 100));
  const specialReady = hud.energy >= 35;
  const heroLabel = t.heroes[hud.heroId]?.name || hud.heroName;
  const levelText = t.levels[hud.levelId];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-start p-2.5 sm:p-4">
      {/* Top Status Bar */}
      <div className="flex items-start justify-between gap-2 sm:gap-3" dir="ltr">
        {/* Left: Hero Portrait + Health & Spirit */}
        <div className="flex items-center gap-2.5 rounded-xl bg-[#1b1410]/82 p-1.5 pr-3 backdrop-blur-sm persian-frame sm:gap-3 sm:p-2 sm:pr-4">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border-2 border-[#d9a94e] bg-[#4a3e54] sm:h-14 sm:w-14">
            <HeroPortrait heroId={hud.heroId} heroStyle={heroStyle} />
          </div>
          <div className="min-w-[116px] space-y-1.5 sm:min-w-[190px]">
            <div className="flex items-center justify-between gap-3 text-[11px] font-semibold tracking-wide text-[#f2e5cb]">
              <span className={language === 'fa' ? 'font-persian font-bold' : 'font-display'}>{heroLabel}</span>
              <span className="tabular-nums text-[#e6c373]">{hud.hp}/{hud.maxHp}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#36261d] sm:h-2.5">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${hpPct}%`,
                  background: hpPct > 40 ? 'linear-gradient(90deg, #c94635, #e36e4f)' : '#e63946',
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#243238] sm:h-2">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${enPct}%`,
                    background: specialReady
                      ? 'linear-gradient(90deg, #2ca5ac, #f2c95a)'
                      : 'linear-gradient(90deg, #287f87, #4ec0c7)',
                  }}
                />
              </div>
              <span className={`text-[10px] font-semibold tabular-nums ${specialReady ? 'text-[#f2c95a]' : 'text-[#8ecfd4]'}`}>
                {specialReady ? t.readyL : `${hud.energy}%`}
              </span>
            </div>
          </div>
        </div>

        {/* Center-Top: Level & Coins */}
        <div
          dir={language === 'fa' ? 'rtl' : 'ltr'}
          className="hidden items-center gap-4 rounded-xl bg-[#1b1410]/78 px-4 py-2 text-xs text-[#f2e5cb] backdrop-blur-sm persian-frame md:flex"
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#e6c373]">{t.levelLabel(hud.levelId)}</span>
            <span className="text-[#a89476]" aria-hidden="true">·</span>
            <span>{levelText ? levelText.title : hud.levelTitle}</span>
            {language === 'en' && <span className="font-persian text-[#8ad1d6]">{hud.levelPersianTitle}</span>}
          </div>
          <span className="text-[#a89476]" aria-hidden="true">|</span>
          <div className="flex items-center gap-1.5 font-semibold tabular-nums text-[#f5d067]">
            <Coins className="h-3.5 w-3.5" />
            <span>{hud.coins}</span>
          </div>
          {hud.areaLocked && (
            <>
              <span className="text-[#a89476]" aria-hidden="true">|</span>
              <span className="tabular-nums text-[#f2a080]">{t.leftLabel(hud.enemiesRemaining)}</span>
            </>
          )}
        </div>

        {/* Right: Audio, Tour Guide & Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#1b1410]/80 px-2 py-2 text-xs font-semibold tabular-nums text-[#f5d067] persian-frame md:hidden">
            <Coins className="h-3.5 w-3.5" />
            <span>{hud.coins}</span>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.unmuteAudio : t.muteAudio}
            title={muted ? t.unmuteAudio : t.muteAudio}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1b1410]/82 text-[#f2e5cb] transition hover:bg-[#2c211a] persian-frame sm:h-10 sm:w-10"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenTour}
            aria-label={t.openTour}
            title={t.openTour}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1b1410]/82 text-[#f2cf78] transition hover:bg-[#266e76] hover:text-[#fff6e8] persian-frame sm:h-10 sm:w-10"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label={t.pauseGame}
            title={t.pauseGame}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1b1410]/82 text-[#f2e5cb] transition hover:bg-[#2c211a] persian-frame sm:h-10 sm:w-10"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Top Popup Stack: ALL banners, boss bar, dialogues, advisories & combo live here so bottom controllers never overlap them */}
      <div className="relative mt-2 flex w-full flex-col items-center gap-2 sm:mt-2.5">
        {hud.bannerText && (
          <div className="max-w-lg rounded-lg bg-[#1b1410]/86 px-5 py-1.5 text-center backdrop-blur-sm persian-frame sm:px-6 sm:py-2">
            <p className={`${language === 'fa' ? 'font-persian' : 'font-display'} text-sm font-bold tracking-wide text-[#f2cf78] sm:text-xl`}>
              {hud.bannerText}
            </p>
          </div>
        )}

        {hud.boss && (
          <div className="w-full max-w-xl rounded-xl bg-[#1b1310]/88 px-3.5 py-2 backdrop-blur-sm persian-frame sm:px-4">
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className={`${language === 'fa' ? 'font-persian' : 'font-display'} text-xs font-bold tracking-wide text-[#f2cf78] sm:text-sm`}>
                  {language === 'fa' ? hud.boss.persianName : hud.boss.name}
                </span>
                {language === 'en' && (
                  <span className="font-persian text-[11px] text-[#e5a287]">{hud.boss.persianName}</span>
                )}
                {hud.boss.phase === 2 && (
                  <span className="text-[10px] font-semibold text-[#ff7d4a]">· {t.enraged}</span>
                )}
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-[#f0dfd1]">
                {hud.boss.hp} / {hud.boss.maxHp}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#361e1a]">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100))}%`,
                  background: hud.boss.phase === 2
                    ? 'linear-gradient(90deg, #b82924, #ff6c2c)'
                    : 'linear-gradient(90deg, #9f2d28, #de5c3e)',
                }}
              />
            </div>
          </div>
        )}

        {hud.dialogueText && (
          <div className="max-w-xl rounded-xl bg-[#1c140f]/90 px-4 py-2 text-center text-xs leading-relaxed text-[#faf3e6] backdrop-blur-sm persian-frame sm:px-5 sm:py-2.5 sm:text-sm">
            {hud.dialogueText}
          </div>
        )}

        {hud.advanceHint && !hud.areaLocked && (
          <div
            dir="ltr"
            className="animate-float-gentle flex items-center gap-2 self-end rounded-lg bg-[#1b1410]/85 px-3.5 py-1.5 text-xs font-semibold text-[#f5d067] persian-frame sm:px-4 sm:text-sm"
          >
            <span>{t.advance}</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        )}

        {hud.comboCount >= 2 && (
          <div className="absolute right-1 top-0 text-right sm:right-2" dir="ltr">
            <p className="font-display text-2xl font-bold tabular-nums text-[#ffd866] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] sm:text-3xl">
              {hud.comboCount}x
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#f5e7c9] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {t.combo}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
