import { Globe, HelpCircle } from 'lucide-react';
import { HERO_LIST } from '../game/constants';
import { getTranslations } from '../game/i18n';
import type { HeroArtStyle, HeroId, Language, ModalType, SaveData } from '../game/types';
import { HeroPortrait } from './HeroPortrait';

interface TitleMenuProps {
  save: SaveData;
  selectedHero: HeroId;
  heroStyle: HeroArtStyle;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onSelectHero: (heroId: HeroId) => void;
  onSelectHeroStyle: (style: HeroArtStyle) => void;
  onPlay: () => void;
  onContinue: () => void;
  onOpenModal: (modal: ModalType) => void;
  onOpenTour: () => void;
}

export function TitleMenu({
  save,
  selectedHero,
  heroStyle,
  language,
  onSelectLanguage,
  onSelectHero,
  onSelectHeroStyle,
  onPlay,
  onContinue,
  onOpenModal,
  onOpenTour,
}: TitleMenuProps) {
  const t = getTranslations(language);
  const heroText = t.heroes[selectedHero];

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 py-5">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a110b]/58 via-[#1a110b]/36 to-[#1a110b]/80" />

      {/* Top Bar: Prominent Language Select & Button Guide trigger on First Screen */}
      <div className="absolute inset-x-0 top-3 z-30 flex items-center justify-between px-4 sm:top-5 sm:px-6" dir="ltr">
        <div className="flex items-center gap-1 rounded-xl border border-[#d9a94e]/55 bg-[#1b1410]/86 p-1 backdrop-blur-sm">
          <Globe className="mx-1.5 h-3.5 w-3.5 text-[#f2cf78]" />
          <button
            type="button"
            onClick={() => onSelectLanguage('en')}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
              language === 'en'
                ? 'bg-[#b83f2f] text-[#fff6e8] shadow'
                : 'text-[#d6c6ac] hover:text-[#fff6e8]'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onSelectLanguage('fa')}
            className={`font-persian rounded-lg px-2.5 py-1 text-xs font-bold transition ${
              language === 'fa'
                ? 'bg-[#b83f2f] text-[#fff6e8] shadow'
                : 'text-[#d6c6ac] hover:text-[#fff6e8]'
            }`}
          >
            فارسی
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenTour}
          className="flex items-center gap-1.5 rounded-xl border border-[#d9a94e]/55 bg-[#1b1410]/86 px-3 py-1.5 text-xs font-bold text-[#f2cf78] backdrop-blur-sm transition hover:border-[#f2cf78] hover:bg-[#2a1f18]"
        >
          <HelpCircle className="h-4 w-4" />
          <span>{t.tourGuide}</span>
        </button>
      </div>

      <div className="relative flex w-full max-w-md flex-col items-center pt-8 text-center">
        {/* Animated Hero Showcase */}
        <div className="mb-2.5 h-24 w-24 overflow-hidden rounded-2xl border-[3px] border-[#e2b250] bg-[#362b3d] shadow-[0_12px_36px_rgba(0,0,0,0.6)] sm:h-28 sm:w-28">
          <HeroPortrait heroId={selectedHero} heroStyle={heroStyle} fullBody animated />
        </div>

        <h1
          className={`${language === 'fa' ? 'font-persian' : 'font-display'} text-4xl font-bold tracking-wider text-[#faf1dd] drop-shadow-[0_4px_12px_rgba(0,0,0,0.75)] sm:text-5xl`}
        >
          {t.gameTitle}
        </h1>
        <p className="font-persian mt-0.5 text-base font-bold text-[#f2cf78] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
          {language === 'fa' ? t.gameSubtitle : 'پهلوانان'}
        </p>

        {/* Art Design vs Pixel Style Switcher */}
        <div className="mt-2.5 flex items-center gap-1 rounded-lg border border-[#d9a94e]/45 bg-[#1b1410]/82 p-0.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => onSelectHeroStyle('art')}
            className={`rounded-md px-3 py-1 text-[11px] font-bold transition ${
              heroStyle === 'art'
                ? 'bg-[#266e76] text-[#fff6e8] shadow'
                : 'text-[#d6c6ac] hover:text-[#fff6e8]'
            }`}
          >
            {t.artMode}
          </button>
          <button
            type="button"
            onClick={() => onSelectHeroStyle('pixel')}
            className={`rounded-md px-3 py-1 text-[11px] font-bold transition ${
              heroStyle === 'pixel'
                ? 'bg-[#266e76] text-[#fff6e8] shadow'
                : 'text-[#d6c6ac] hover:text-[#fff6e8]'
            }`}
          >
            {t.pixelMode}
          </button>
        </div>

        {/* Quick 4-Hero Selector Strip */}
        <div className="mt-2.5 w-full max-w-[340px]">
          <div className="grid grid-cols-4 gap-2">
            {HERO_LIST.map((h) => {
              const active = h.id === selectedHero;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onSelectHero(h.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition ${
                    active
                      ? 'border-[#f2cf78] bg-[#36241b]/95 shadow-lg'
                      : 'border-[#d9a94e]/30 bg-[#1a120d]/72 hover:border-[#d9a94e]/70'
                  }`}
                >
                  <div className="h-11 w-11 overflow-hidden rounded-lg border border-[#d9a94e]/45 bg-[#3d3129]">
                    <HeroPortrait heroId={h.id} heroStyle={heroStyle} />
                  </div>
                  <span className={`text-[11px] font-semibold ${active ? 'text-[#f2cf78]' : 'text-[#d8c8ae]'}`}>
                    {t.heroes[h.id].name}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-[#e8dcc6] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
            {heroText.name} · {heroText.role}
          </p>
        </div>

        <div className="tile-divider my-3.5 w-56" />

        {/* Clean Action Stack */}
        <div className="flex w-full max-w-[275px] flex-col gap-2">
          <button
            type="button"
            onClick={onPlay}
            className="w-full rounded-xl border border-[#f2cf78]/80 bg-[#b83f2f] py-2.5 text-sm font-bold tracking-wide text-[#fff6e8] shadow-lg transition hover:bg-[#cf4c3b] active:scale-[0.98]"
          >
            {t.playAs(heroText.name)}
          </button>

          {save.hasStarted && (
            <button
              type="button"
              onClick={onContinue}
              className="w-full rounded-xl border border-[#e0b254]/55 bg-[#266e76] py-2 text-sm font-semibold text-[#faf3e6] shadow transition hover:bg-[#2f848e] active:scale-[0.98]"
            >
              {t.continueLevel(save.lastPlayedLevel)}
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenModal('LEVEL_SELECT')}
              className="rounded-xl border border-[#d9a94e]/35 bg-[#1d1510]/82 py-2 text-xs font-semibold text-[#f2e5cb] transition hover:border-[#e6bf69] hover:bg-[#291e17]"
            >
              {t.levelSelect}
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('CHARACTER')}
              className="rounded-xl border border-[#d9a94e]/35 bg-[#1d1510]/82 py-2 text-xs font-semibold text-[#f2e5cb] transition hover:border-[#e6bf69] hover:bg-[#291e17]"
            >
              {t.heroDetails}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenModal('SETTINGS')}
            className="w-full rounded-xl border border-[#d9a94e]/35 bg-[#1d1510]/82 py-2 text-xs font-semibold text-[#f2e5cb] transition hover:border-[#e6bf69] hover:bg-[#291e17]"
          >
            {t.settings}
          </button>
        </div>
      </div>
    </div>
  );
}
