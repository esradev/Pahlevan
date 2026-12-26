import { Lock, Star, X } from 'lucide-react';
import { HERO_LIST } from '../game/constants';
import { getTranslations } from '../game/i18n';
import { LEVELS } from '../game/levels';
import type { HeroArtStyle, HeroId, HudSnapshot, Language, SaveData, SettingsData } from '../game/types';
import { HeroPortrait } from './HeroPortrait';

export function LevelSelectModal({
  save,
  language,
  onSelectLevel,
  onClose,
}: {
  save: SaveData;
  language: Language;
  onSelectLevel: (id: number) => void;
  onClose: () => void;
}) {
  const t = getTranslations(language);

  return (
    <ModalFrame
      title={t.selectLevelTitle}
      persian={language === 'fa' ? '' : 'انتخاب مرحله'}
      language={language}
      closeLabel={t.close}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {LEVELS.map((lvl) => {
          const unlocked = lvl.id <= save.unlockedLevel;
          const stars = save.bestStars[lvl.id] || 0;
          const best = save.bestScores[lvl.id] || 0;
          const loc = t.levels[lvl.id];
          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel(lvl.id)}
              className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 ${
                language === 'fa' ? 'text-right' : 'text-left'
              } transition ${
                unlocked
                  ? 'border-[#d9a94e]/45 bg-[#291e17]/90 hover:border-[#f2cf78] hover:bg-[#35261d]'
                  : 'cursor-not-allowed border-[#4a3a2f] bg-[#1e1713]/60 opacity-55'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#f2cf78]">
                    {lvl.id}. {loc.title}
                  </span>
                  {language === 'en' && (
                    <span className="font-persian text-xs text-[#8ad1d6]">{lvl.persianTitle}</span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#d6c6ac]">{loc.subtitle}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {unlocked ? (
                  <>
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= stars ? 'fill-[#f2c95a] text-[#f2c95a]' : 'text-[#5b4c3d]'
                          }`}
                        />
                      ))}
                    </div>
                    {best > 0 && (
                      <span className="text-[11px] font-semibold tabular-nums text-[#e6c373]">
                        {t.best} {best}
                      </span>
                    )}
                  </>
                ) : (
                  <Lock className="h-4 w-4 text-[#8a7a68]" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </ModalFrame>
  );
}

export function CharacterInfoModal({
  selectedHero,
  heroStyle,
  language,
  onSelectHero,
  onSelectHeroStyle,
  onClose,
}: {
  selectedHero: HeroId;
  heroStyle: HeroArtStyle;
  language: Language;
  onSelectHero: (heroId: HeroId) => void;
  onSelectHeroStyle: (style: HeroArtStyle) => void;
  onClose: () => void;
}) {
  const t = getTranslations(language);
  const activeMeta = HERO_LIST.find((h) => h.id === selectedHero) || HERO_LIST[0];
  const activeText = t.heroes[selectedHero];

  return (
    <ModalFrame
      title={t.selectHeroTitle}
      persian={language === 'fa' ? '' : 'انتخاب پهلوان'}
      language={language}
      closeLabel={t.close}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Hero Art Style Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#544234]/70 bg-[#17100c] px-3 py-2">
          <span className="text-xs font-semibold text-[#e6d5b2]">{t.heroStyleLabel}</span>
          <div className="flex gap-1 rounded-lg bg-[#241a14] p-0.5">
            <button
              type="button"
              onClick={() => onSelectHeroStyle('art')}
              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                heroStyle === 'art'
                  ? 'bg-[#266e76] text-[#fff6e8] shadow'
                  : 'text-[#cfc0a8] hover:text-[#fff6e8]'
              }`}
            >
              {t.artMode}
            </button>
            <button
              type="button"
              onClick={() => onSelectHeroStyle('pixel')}
              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                heroStyle === 'pixel'
                  ? 'bg-[#266e76] text-[#fff6e8] shadow'
                  : 'text-[#cfc0a8] hover:text-[#fff6e8]'
              }`}
            >
              {t.pixelMode}
            </button>
          </div>
        </div>

        {/* 4 Selectable Hero Cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {HERO_LIST.map((h) => {
            const isSelected = h.id === selectedHero;
            const ht = t.heroes[h.id];
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onSelectHero(h.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition ${
                  isSelected
                    ? 'border-[#f2cf78] bg-[#36241b] shadow-md'
                    : 'border-[#544234] bg-[#241a14] hover:border-[#b98f46]'
                }`}
              >
                <div className="h-14 w-14 overflow-hidden rounded-lg border border-[#d9a94e]/50 bg-[#3a2f2a]">
                  <HeroPortrait heroId={h.id} heroStyle={heroStyle} />
                </div>
                <span className={`text-xs font-bold ${isSelected ? 'text-[#f2cf78]' : 'text-[#efe2c8]'}`}>
                  {ht.name}
                </span>
                {language === 'en' && (
                  <span className="font-persian text-[11px] text-[#8ad1d6]">{h.persianName}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Hero Preview, Bio & Stat Bars */}
        <div className="rounded-xl border border-[#d9a94e]/30 bg-[#19120e] p-3.5 text-sm text-[#e8dcc6]">
          <div className="flex items-start gap-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#d9a94e]/55 bg-[#291e17]">
              <HeroPortrait heroId={selectedHero} heroStyle={heroStyle} fullBody animated />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#f2cf78]">
                  {activeText.name} · <span className="text-xs font-normal text-[#8ad1d6]">{activeText.role}</span>
                </h3>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-[#e6c373]">
                {t.specialLabel}: {activeText.specialName}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#d6c6ac]">{activeText.description}</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 text-[11px]">
            <StatBar label={t.power} value={activeMeta.stats.power} color="#d65a44" />
            <StatBar label={t.speed} value={activeMeta.stats.speed} color="#45b5bb" />
            <StatBar label={t.defense} value={activeMeta.stats.defense} color="#e4b74f" />
          </div>
        </div>

        <div className="tile-divider" />

        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {t.controlsSummary.map((row) => (
            <ControlRow key={row.keys} keys={row.keys} action={row.action} />
          ))}
        </div>
      </div>
    </ModalFrame>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between font-semibold text-[#dfd0b8]">
        <span>{label}</span>
        <span className="tabular-nums">{value}/5</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#332720]">
        <div
          className="h-full rounded-full"
          style={{ width: `${(value / 5) * 100}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function ControlRow({ keys, action }: { keys: string; action: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="font-semibold text-[#f2cf78]" dir="ltr">{keys}</span>
      <span className="text-[#d6c6ac]">{action}</span>
    </div>
  );
}

export function SettingsModal({
  settings,
  onChange,
  onResetProgress,
  onOpenTour,
  onClose,
}: {
  settings: SettingsData;
  onChange: (next: SettingsData) => void;
  onResetProgress: () => void;
  onOpenTour: () => void;
  onClose: () => void;
}) {
  const t = getTranslations(settings.language);

  return (
    <ModalFrame
      title={t.settingsTitle}
      persian={settings.language === 'fa' ? '' : 'تنظیمات'}
      language={settings.language}
      closeLabel={t.close}
      onClose={onClose}
    >
      <div className="space-y-4 text-sm text-[#f2e5cb]">
        {/* Language Selection */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold">{t.languageLabel}</span>
          <div className="flex gap-1.5 rounded-lg border border-[#544234] bg-[#16100c] p-1" dir="ltr">
            <button
              type="button"
              onClick={() => onChange({ ...settings, language: 'en' })}
              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                settings.language === 'en' ? 'bg-[#b83f2f] text-[#fff6e8]' : 'text-[#cfc0a8]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, language: 'fa' })}
              className={`font-persian rounded-md px-3 py-1 text-xs font-bold transition ${
                settings.language === 'fa' ? 'bg-[#b83f2f] text-[#fff6e8]' : 'text-[#cfc0a8]'
              }`}
            >
              فارسی
            </button>
          </div>
        </div>

        {/* Hero Art Style Selection */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold">{t.heroStyleLabel}</span>
          <div className="flex gap-1.5 rounded-lg border border-[#544234] bg-[#16100c] p-1">
            <button
              type="button"
              onClick={() => onChange({ ...settings, heroStyle: 'art' })}
              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                settings.heroStyle === 'art' ? 'bg-[#266e76] text-[#fff6e8]' : 'text-[#cfc0a8]'
              }`}
            >
              {t.artMode}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, heroStyle: 'pixel' })}
              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                settings.heroStyle === 'pixel' ? 'bg-[#266e76] text-[#fff6e8]' : 'text-[#cfc0a8]'
              }`}
            >
              {t.pixelMode}
            </button>
          </div>
        </div>

        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>{t.musicVolume}</span>
            <span className="tabular-nums text-[#f2cf78]">{Math.round(settings.musicVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.musicVolume}
            onChange={(e) => onChange({ ...settings, musicVolume: Number(e.target.value) })}
            className="w-full accent-[#d9a94e]"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>{t.sfxVolume}</span>
            <span className="tabular-nums text-[#f2cf78]">{Math.round(settings.sfxVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.sfxVolume}
            onChange={(e) => onChange({ ...settings, sfxVolume: Number(e.target.value) })}
            className="w-full accent-[#2ca5ac]"
          />
        </label>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold">{t.audioMute}</span>
          <button
            type="button"
            onClick={() => onChange({ ...settings, muted: !settings.muted })}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              settings.muted
                ? 'border-[#cf5a45] bg-[#5c251d] text-[#ffd7ce]'
                : 'border-[#3ca3ab] bg-[#1e4a50] text-[#d6f7fa]'
            }`}
          >
            {settings.muted ? t.muted : t.soundOn}
          </button>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold">{t.touchControls}</span>
          <div className="grid grid-cols-3 gap-2">
            {(['auto', 'on', 'off'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ ...settings, touchMode: mode })}
                className={`rounded-lg border py-1.5 text-xs font-semibold transition ${
                  settings.touchMode === mode
                    ? 'border-[#f2cf78] bg-[#b83f2f] text-[#fff6e8]'
                    : 'border-[#544234] bg-[#241b15] text-[#cfc0a8]'
                }`}
              >
                {t.touchModes[mode]}
              </button>
            ))}
          </div>
        </div>

        <div className="tile-divider" />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenTour}
            className="w-full rounded-lg border border-[#3ca3ab] bg-[#1e4a50] py-2 text-xs font-semibold text-[#d6f7fa] transition hover:bg-[#266068]"
          >
            {t.replayTour}
          </button>
          <button
            type="button"
            onClick={onResetProgress}
            className="w-full rounded-lg border border-[#8f3f35] bg-[#301815] py-2 text-xs font-semibold text-[#f2aba0] transition hover:bg-[#47211c]"
          >
            {t.resetProgress}
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

export function PauseMenu({
  language,
  onResume,
  onRestart,
  onTour,
  onSettings,
  onMainMenu,
}: {
  language: Language;
  onResume: () => void;
  onRestart: () => void;
  onTour: () => void;
  onSettings: () => void;
  onMainMenu: () => void;
}) {
  const t = getTranslations(language);

  return (
    <ModalFrame
      title={t.pausedTitle}
      persian={language === 'fa' ? '' : 'توقف'}
      language={language}
      closeLabel={t.close}
      onClose={onResume}
    >
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="w-full rounded-xl border border-[#f2cf78] bg-[#b83f2f] py-2.5 text-sm font-bold text-[#fff6e8] hover:bg-[#cf4c3b]"
        >
          {t.resume}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="w-full rounded-xl border border-[#d9a94e]/45 bg-[#291e17] py-2.5 text-sm font-semibold text-[#f2e5cb] hover:bg-[#38291f]"
        >
          {t.restartLevel}
        </button>
        <button
          type="button"
          onClick={onTour}
          className="w-full rounded-xl border border-[#3ca3ab]/70 bg-[#1e4a50] py-2.5 text-sm font-semibold text-[#d6f7fa] hover:bg-[#266068]"
        >
          {t.tourGuide}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="w-full rounded-xl border border-[#d9a94e]/45 bg-[#291e17] py-2.5 text-sm font-semibold text-[#f2e5cb] hover:bg-[#38291f]"
        >
          {t.settings}
        </button>
        <button
          type="button"
          onClick={onMainMenu}
          className="w-full rounded-xl border border-[#5c4b3c] bg-[#1d1510] py-2.5 text-sm font-semibold text-[#d6c6ac] hover:bg-[#291e17]"
        >
          {t.mainMenu}
        </button>
      </div>
    </ModalFrame>
  );
}

export function LevelEndModal({
  mode,
  levelId,
  language,
  stats,
  onNext,
  onRetry,
  onMainMenu,
}: {
  mode: 'LEVEL_COMPLETE' | 'VICTORY' | 'GAME_OVER';
  levelId: number;
  language: Language;
  stats: HudSnapshot['levelStats'];
  onNext: () => void;
  onRetry: () => void;
  onMainMenu: () => void;
}) {
  const t = getTranslations(language);
  const title =
    mode === 'VICTORY'
      ? t.victoryTitle
      : mode === 'LEVEL_COMPLETE'
        ? t.levelCompleteTitle(levelId)
        : t.defeatedTitle;
  const persian =
    language === 'fa'
      ? ''
      : mode === 'VICTORY'
        ? 'پیروزی پهلوان'
        : mode === 'LEVEL_COMPLETE'
          ? 'مرحله تمام شد'
          : 'شکست';

  return (
    <ModalFrame title={title} persian={persian} language={language} closeLabel={t.close}>
      <div className="space-y-4">
        {mode !== 'GAME_OVER' && (
          <div className="flex justify-center gap-2 py-1">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-8 w-8 ${
                  s <= stats.stars ? 'fill-[#f2c95a] text-[#f2c95a]' : 'text-[#524335]'
                }`}
              />
            ))}
          </div>
        )}

        {mode === 'VICTORY' && (
          <p className="text-center text-sm text-[#e8dcc6]">{t.victoryBody}</p>
        )}

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#d9a94e]/25 bg-[#19120e] p-3 text-xs">
          <div>
            <p className="text-[#a89578]">{t.score}</p>
            <p className="text-lg font-bold tabular-nums text-[#f2cf78]">{stats.score}</p>
          </div>
          <div>
            <p className="text-[#a89578]">{t.coins}</p>
            <p className="text-lg font-bold tabular-nums text-[#f2cf78]">{stats.coinsEarned}</p>
          </div>
          <div>
            <p className="text-[#a89578]">{t.defeated}</p>
            <p className="text-lg font-bold tabular-nums text-[#faf3e6]">{stats.enemiesDefeated}</p>
          </div>
          <div>
            <p className="text-[#a89578]">{t.maxCombo}</p>
            <p className="text-lg font-bold tabular-nums text-[#6ad2d8]">{stats.maxCombo}x</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {mode === 'LEVEL_COMPLETE' && levelId < 5 && (
            <button
              type="button"
              onClick={onNext}
              className="w-full rounded-xl border border-[#f2cf78] bg-[#b83f2f] py-2.5 text-sm font-bold text-[#fff6e8] hover:bg-[#cf4c3b]"
            >
              {t.nextLevel}
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className={`w-full rounded-xl border py-2.5 text-sm font-semibold ${
              mode === 'GAME_OVER'
                ? 'border-[#f2cf78] bg-[#b83f2f] text-[#fff6e8] hover:bg-[#cf4c3b]'
                : 'border-[#d9a94e]/45 bg-[#291e17] text-[#f2e5cb] hover:bg-[#38291f]'
            }`}
          >
            {mode === 'VICTORY' ? t.playAgain : t.retryLevel}
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="w-full rounded-xl border border-[#5c4b3c] bg-[#1d1510] py-2.5 text-sm font-semibold text-[#d6c6ac] hover:bg-[#291e17]"
          >
            {t.mainMenu}
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

function ModalFrame({
  title,
  persian,
  language,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  persian: string;
  language: Language;
  closeLabel: string;
  onClose?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d0805]/70 p-4 backdrop-blur-sm">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d9a94e]/55 bg-[#201712] p-5 text-[#faf3e6] shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className={`${language === 'fa' ? 'font-persian' : 'font-display'} text-xl font-bold text-[#f2cf78]`}>
              {title}
            </h2>
            {persian && <p className="font-persian text-xs text-[#8ad1d6]">{persian}</p>}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#544234] text-[#d6c6ac] transition hover:border-[#f2cf78] hover:text-[#faf3e6]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
