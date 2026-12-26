import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Footprints,
  Hand,
  HelpCircle,
  Pause,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  X,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import type { Language } from '../game/types';
import type { TourStepText } from '../game/i18n';

interface TourGuideProps {
  lang: Language;
  defaultMobile: boolean;
  onClose: () => void;
}

function StepVisual({
  stepId,
  mobile,
  lang,
}: {
  stepId: TourStepText['id'];
  mobile: boolean;
  lang: Language;
}) {
  const t = getTranslations(lang);

  if (stepId === 'welcome') {
    return (
      <div className="flex items-center justify-center gap-3 py-2">
        <KeyBadge label="A / D" sub={t.touch.move} />
        <KeyBadge label="W" sub={t.touch.jump} />
        <KeyBadge label="J" sub={t.touch.punch} tone="red" />
        <KeyBadge label="K" sub={t.touch.kick} tone="teal" />
        <KeyBadge label="L" sub={t.touch.special} tone="gold" />
      </div>
    );
  }

  if (stepId === 'move') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center gap-4 py-1">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-[#c8b28e]/40 bg-[#191411]/65">
            <ChevronUp className="absolute top-1.5 h-3.5 w-3.5 text-[#e8decb]/45" />
            <ChevronDown className="absolute bottom-1.5 h-3.5 w-3.5 text-[#e8decb]/45" />
            <ChevronLeft className="absolute left-1.5 h-3.5 w-3.5 text-[#e8decb]/45" />
            <ChevronRight className="absolute right-1.5 h-3.5 w-3.5 text-[#e8decb]/45" />
            <div className="h-10 w-10 rounded-xl border border-[#d6be93]/60 bg-[#463628]/70 shadow-sm" />
          </div>
          <span className="text-xs font-semibold text-[#e6d5b2]">{t.touch.move}</span>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-3 py-2">
        <KeyBadge label="A" sub={lang === 'fa' ? 'چپ' : 'Left'} large />
        <KeyBadge label="D" sub={lang === 'fa' ? 'راست' : 'Right'} large />
      </div>
    );
  }

  if (stepId === 'jump') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center gap-3 py-1">
          <div className="flex h-16 w-15 flex-col items-center justify-center gap-0.5 rounded-t-2xl rounded-b-lg border border-[#c8b28e]/45 bg-[#201914]/75 text-[#e8decb]">
            <ArrowUp className="h-6 w-6" />
            <span className="text-[9px] font-semibold leading-none">{t.touch.jump}</span>
          </div>
          <span className="text-xs font-semibold text-[#f2e5cb]">×2</span>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-3 py-2">
        <KeyBadge label="W" sub={`${t.touch.jump} ×2`} large />
      </div>
    );
  }

  if (stepId === 'punch') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center py-1">
          <div className="flex h-[74px] w-[74px] flex-col items-center justify-center gap-1 rounded-2xl border border-[#c97a63]/55 bg-[#291b16]/75 text-[#f1e1cf] shadow">
            <Swords className="h-6 w-6" />
            <span className="text-[10px] font-semibold leading-none">{t.touch.punch}</span>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-2 py-2">
        <KeyBadge label="J" tone="red" large />
        <ArrowRight className="h-4 w-4 text-[#f2cf78]" />
        <KeyBadge label="J" tone="red" large />
        <ArrowRight className="h-4 w-4 text-[#f2cf78]" />
        <KeyBadge label="J" sub="3x" tone="red" large />
      </div>
    );
  }

  if (stepId === 'kick') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center py-1">
          <div className="flex h-14 w-[76px] flex-col items-center justify-center gap-0.5 rounded-xl border border-[#c8b28e]/42 bg-[#1c2324]/75 text-[#e4dccb]">
            <Footprints className="h-5 w-5" />
            <span className="text-[10px] font-semibold leading-none">{t.touch.kick}</span>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center py-2">
        <KeyBadge label="K" sub={t.touch.kick} tone="teal" large />
      </div>
    );
  }

  if (stepId === 'special') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center gap-5 py-2">
          <div className="flex h-14 w-14 rotate-45 items-center justify-center rounded-lg border border-[#d9b25a]/70 bg-[#332717]/75 text-[#f3dfb0]">
            <div className="flex -rotate-45 flex-col items-center justify-center gap-0.5">
              <Sparkles className="h-5 w-5" />
              <span className="text-[8px] font-semibold leading-none">{t.touch.special}</span>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#e6c373]">
            {lang === 'fa' ? 'قدرت ۳۵٪+' : '35%+ Spirit'}
          </span>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-3 py-2">
        <KeyBadge label="L" sub={t.touch.special} tone="gold" large />
        <div className="h-2.5 w-24 overflow-hidden rounded-full border border-[#ffe27d]/60 bg-[#243238]">
          <div
            className="h-full w-3/4"
            style={{ background: 'linear-gradient(90deg, #2ca5ac, #f2c95a)' }}
          />
        </div>
      </div>
    );
  }

  if (stepId === 'block') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center gap-3 py-1">
          <div className="flex h-16 w-15 flex-col items-center justify-center gap-0.5 rounded-t-lg rounded-b-[1.75rem] border border-[#7ea6ad]/50 bg-[#182224]/75 text-[#c7dfe3]">
            <Shield className="h-5 w-5" />
            <span className="text-[9px] font-semibold leading-none">{t.touch.block}</span>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center py-2">
        <KeyBadge label="SPACE" sub={t.touch.block} tone="cyan" wide />
      </div>
    );
  }

  if (stepId === 'interact') {
    if (mobile) {
      return (
        <div className="flex items-center justify-center py-2">
          <div className="flex h-11 items-center gap-2 rounded-lg border border-[#c9b07f]/60 bg-[#1f2e30]/78 px-4 text-xs font-semibold text-[#e9e1cf]">
            <Hand className="h-4 w-4 text-[#a9d1d4]" />
            <span>{t.touch.interact}</span>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center py-2">
        <KeyBadge label="E" sub={t.touch.interact} tone="teal" large />
      </div>
    );
  }

  // HUD step
  return (
    <div className="flex items-center justify-center gap-3 py-2">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#d9a94e]/60 bg-[#2a1f18] text-[#f2e5cb]">
        <Volume2 className="h-5 w-5" />
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#f2cf78] bg-[#266e76] text-[#fff6e8] shadow">
        <HelpCircle className="h-5 w-5" />
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#d9a94e]/60 bg-[#2a1f18] text-[#f2e5cb]">
        <Pause className="h-5 w-5" />
      </div>
    </div>
  );
}

function KeyBadge({
  label,
  sub,
  tone = 'default',
  large = false,
  wide = false,
}: {
  label: string;
  sub?: string;
  tone?: 'default' | 'red' | 'teal' | 'gold' | 'cyan';
  large?: boolean;
  wide?: boolean;
}) {
  const styles =
    tone === 'red'
      ? 'border-[#f2cf78] bg-[#b83e2f] text-[#fff6e8]'
      : tone === 'teal'
        ? 'border-[#e3b250] bg-[#266e76] text-[#faf3e6]'
        : tone === 'gold'
          ? 'border-[#ffe27d] bg-[#c98b24] text-[#fff8df]'
          : tone === 'cyan'
            ? 'border-[#5ec4cb] bg-[#1c3238] text-[#9ee8ec]'
            : 'border-[#d9a94e]/75 bg-[#2e231c] text-[#f2cf78]';

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`flex items-center justify-center rounded-lg border-2 font-bold shadow-[0_4px_0_rgba(0,0,0,0.45)] ${styles} ${
          wide ? 'h-12 min-w-[120px] px-5 text-sm' : large ? 'h-13 min-w-[52px] px-3 text-base' : 'h-9 min-w-[38px] px-2 text-xs'
        }`}
      >
        <span dir="ltr">{label}</span>
      </div>
      {sub && <span className="text-[10px] font-semibold text-[#dfd0b8]">{sub}</span>}
    </div>
  );
}

export function TourGuide({ lang, defaultMobile, onClose }: TourGuideProps) {
  const t = getTranslations(lang);
  const isRtl = lang === 'fa';
  const [stepIdx, setStepIdx] = useState(0);
  const [mobileMode, setMobileMode] = useState(defaultMobile);

  const steps = t.tour.steps;
  const current = steps[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;
  const progressPct = ((stepIdx + 1) / steps.length) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0805]/78 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#e2b250]/65 bg-[#201712] p-5 text-[#faf3e6] shadow-2xl sm:p-6">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#f2cf78] sm:text-xl">{t.tour.title}</h2>
            <p className="mt-0.5 text-xs text-[#d6c6ac]">{t.tour.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#544234] text-[#d6c6ac] transition hover:border-[#f2cf78] hover:text-[#faf3e6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop / Touch Toggle */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-[#544234]/70 bg-[#17100c] p-1">
          <button
            type="button"
            onClick={() => setMobileMode(false)}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              !mobileMode
                ? 'bg-[#266e76] text-[#fff6e8] shadow'
                : 'text-[#bfb097] hover:text-[#faf3e6]'
            }`}
          >
            {t.tour.desktopTab}
          </button>
          <button
            type="button"
            onClick={() => setMobileMode(true)}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              mobileMode
                ? 'bg-[#266e76] text-[#fff6e8] shadow'
                : 'text-[#bfb097] hover:text-[#faf3e6]'
            }`}
          >
            {t.tour.mobileTab}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-[#d6c6ac]">
          <span>{current.badge}</span>
          <span className="tabular-nums text-[#f2cf78]">{t.tour.stepOf(stepIdx + 1, steps.length)}</span>
        </div>
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#36261d]">
          <div
            className="h-full rounded-full bg-[#e2b250] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Live Visual Preview Box */}
        <div className="mb-4 flex min-h-[116px] items-center justify-center rounded-xl border border-[#d9a94e]/35 bg-[#160f0b] px-3 py-4">
          <StepVisual stepId={current.id} mobile={mobileMode} lang={lang} />
        </div>

        {/* Step Copy */}
        <div className="mb-4 min-h-[96px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#fff4dd]">{current.title}</h3>
            <span className="rounded-md border border-[#d9a94e]/45 bg-[#2b2019] px-2 py-0.5 text-[11px] font-bold text-[#f2cf78]">
              {mobileMode ? current.mobileLabel : current.desktopKey}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#e6d9c3] sm:text-sm">{current.description}</p>
          <p className="mt-2 rounded-lg border border-[#2ca5ac]/30 bg-[#17282b]/80 px-3 py-1.5 text-[11px] leading-relaxed text-[#9ee0e4]">
            {current.tip}
          </p>
        </div>

        {/* Step Dots */}
        <div className="mb-4 flex items-center justify-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              aria-label={s.title}
              className={`h-2 rounded-full transition-all ${
                idx === stepIdx ? 'w-6 bg-[#f2cf78]' : 'w-2 bg-[#5a4738] hover:bg-[#9c7e52]'
              }`}
            />
          ))}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#544234] px-3 py-2 text-xs font-semibold text-[#d6c6ac] transition hover:border-[#f2cf78] hover:text-[#faf3e6]"
          >
            {t.tour.skip}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className={`flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isFirst
                  ? 'cursor-not-allowed border-[#3d3026] text-[#6d5c4c]'
                  : 'border-[#d9a94e]/50 bg-[#291e17] text-[#f2e5cb] hover:border-[#f2cf78]'
              }`}
            >
              {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              <span>{t.tour.back}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="flex items-center gap-1 rounded-xl border border-[#f2cf78] bg-[#b83f2f] px-4 py-2 text-xs font-bold text-[#fff6e8] shadow transition hover:bg-[#cf4c3b]"
            >
              <span>{isLast ? t.tour.finish : t.tour.next}</span>
              {!isLast && (isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
