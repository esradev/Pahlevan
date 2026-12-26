import { useRef, useState } from 'react';
import {
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Footprints,
  Hand,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import type { Language } from '../game/types';

interface TouchControlsProps {
  visible: boolean;
  language: Language;
  canInteract: boolean;
  specialReady: boolean;
  onMove: (dx: number, dy: number) => void;
  onAction: (action: 'jump' | 'punch' | 'kick' | 'special' | 'interact') => void;
  onBlock: (active: boolean) => void;
}

export function TouchControls({
  visible,
  language,
  canInteract,
  specialReady,
  onMove,
  onAction,
  onBlock,
}: TouchControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxRadius = 38;
  const t = getTranslations(language);

  if (!visible) return null;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxRadius, dy / maxRadius);
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      dir="ltr"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-4 pb-4 sm:px-8 sm:pb-6"
    >
      {/* Left Virtual Directional Pad — Matte chamfered square bezel */}
      <div
        ref={padRef}
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-2xl border border-[#c8b28e]/32 bg-[#191411]/40 backdrop-blur-[2px] sm:h-32 sm:w-32"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === 'mouse') return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
      >
        {/* Subtle directional markers */}
        <ChevronUp className="pointer-events-none absolute top-1.5 h-3.5 w-3.5 text-[#e8decb]/38" />
        <ChevronDown className="pointer-events-none absolute bottom-1.5 h-3.5 w-3.5 text-[#e8decb]/38" />
        <ChevronLeft className="pointer-events-none absolute left-1.5 h-3.5 w-3.5 text-[#e8decb]/38" />
        <ChevronRight className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-[#e8decb]/38" />

        {/* Matte bronze square-rounded thumb nub */}
        <div
          className="h-12 w-12 rounded-xl border border-[#d6be93]/55 bg-[#463628]/60 shadow-sm transition-transform duration-75 sm:h-14 sm:w-14"
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        />
      </div>

      {/* Right Action Buttons Cluster — Varied tactile shapes, muted low-distraction tones */}
      <div className="pointer-events-auto relative flex flex-col items-end gap-2.5">
        {canInteract && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onAction('interact');
            }}
            className="flex h-10 items-center gap-1.5 rounded-lg border border-[#c9b07f]/55 bg-[#1f2e30]/62 px-3.5 text-[11px] font-semibold text-[#e9e1cf] backdrop-blur-[2px] transition active:scale-95 active:border-[#e2c286]/80 active:bg-[#2a3f42]/75"
          >
            <Hand className="h-3.5 w-3.5 text-[#a9d1d4]" />
            <span>{t.touch.interact}</span>
          </button>
        )}

        <div className="flex items-end gap-3 sm:gap-3.5">
          {/* Block — Shield crest shape */}
          <button
            type="button"
            aria-label={t.touch.block}
            onPointerDown={(e) => {
              e.preventDefault();
              onBlock(true);
            }}
            onPointerUp={() => onBlock(false)}
            onPointerCancel={() => onBlock(false)}
            onPointerLeave={() => onBlock(false)}
            className="flex h-14 w-13 flex-col items-center justify-center gap-0.5 rounded-t-lg rounded-b-[1.75rem] border border-[#7ea6ad]/40 bg-[#182224]/45 text-[#c7dfe3]/88 backdrop-blur-[2px] transition active:scale-95 active:border-[#a2cbd2]/75 active:bg-[#25363a]/65"
          >
            <Shield className="h-4 w-4" />
            <span className="text-[9px] font-semibold leading-none tracking-wide">{t.touch.block}</span>
          </button>

          {/* Special (diamond) & Kick (wide rounded rect) */}
          <div className="flex flex-col items-center gap-3.5">
            <button
              type="button"
              aria-label={t.touch.special}
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('special');
              }}
              className={`mb-1 flex h-12 w-12 rotate-45 items-center justify-center rounded-lg border backdrop-blur-[2px] transition active:scale-95 ${
                specialReady
                  ? 'border-[#d9b25a]/65 bg-[#332717]/58 text-[#f3dfb0]'
                  : 'border-[#c8b28e]/25 bg-[#191411]/36 text-[#c5b69f]/58'
              }`}
            >
              <div className="flex -rotate-45 flex-col items-center justify-center gap-0.5">
                <Sparkles className="h-4 w-4" />
                <span className="text-[8px] font-semibold leading-none">{t.touch.special}</span>
              </div>
            </button>

            <button
              type="button"
              aria-label={t.touch.kick}
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('kick');
              }}
              className="flex h-14 w-[70px] flex-col items-center justify-center gap-0.5 rounded-xl border border-[#c8b28e]/35 bg-[#1c2324]/46 text-[#e4dccb]/86 backdrop-blur-[2px] transition active:scale-95 active:border-[#e2c286]/70 active:bg-[#2d383a]/65"
            >
              <Footprints className="h-4 w-4" />
              <span className="text-[10px] font-semibold leading-none">{t.touch.kick}</span>
            </button>
          </div>

          {/* Jump (tall arch key) & Punch (primary beveled rounded square) */}
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              aria-label={t.touch.jump}
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('jump');
              }}
              className="flex h-14 w-13 flex-col items-center justify-center gap-0.5 rounded-t-2xl rounded-b-lg border border-[#c8b28e]/35 bg-[#201914]/45 text-[#e8decb]/85 backdrop-blur-[2px] transition active:scale-95 active:border-[#e2c286]/70 active:bg-[#3a2d24]/65"
            >
              <ArrowUp className="h-5 w-5" />
              <span className="text-[9px] font-semibold leading-none">{t.touch.jump}</span>
            </button>

            <button
              type="button"
              aria-label={t.touch.punch}
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('punch');
              }}
              className="flex h-[74px] w-[74px] flex-col items-center justify-center gap-1 rounded-2xl border border-[#c97a63]/48 bg-[#291b16]/50 text-[#f1e1cf]/92 backdrop-blur-[2px] transition active:scale-95 active:border-[#e0a28d]/75 active:bg-[#432a21]/68 sm:h-20 sm:w-20"
            >
              <Swords className="h-6 w-6" />
              <span className="text-[10px] font-semibold leading-none tracking-wide">{t.touch.punch}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
