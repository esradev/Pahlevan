import { useEffect, useRef } from 'react';
import { HERO_IMAGE_SRCS } from '../game/constants';
import { renderPixelHeroPortraitToCanvas } from '../game/pixelHeroRenderer';
import type { AnimState, HeroArtStyle, HeroId } from '../game/types';

interface HeroPortraitProps {
  heroId: HeroId;
  heroStyle?: HeroArtStyle;
  className?: string;
  fullBody?: boolean;
  anim?: AnimState;
  animated?: boolean;
}

const ART_HEAD_CROPS: Record<HeroId, string> = {
  porya: 'object-[50%_26%] origin-[50%_26%] scale-[2.3]',
  safi: 'object-[50%_25%] origin-[50%_25%] scale-[2.25]',
  yavar: 'object-[50%_25%] origin-[50%_25%] scale-[2.25]',
  mofrad: 'object-[50%_22%] origin-[50%_22%] scale-[2.3]',
};

const ART_FULL_CROPS: Record<HeroId, string> = {
  porya: 'object-[50%_38%] origin-[50%_38%] scale-[1.42]',
  safi: 'object-[50%_38%] origin-[50%_38%] scale-[1.42]',
  yavar: 'object-[50%_38%] origin-[50%_38%] scale-[1.42]',
  mofrad: 'object-[50%_36%] origin-[50%_36%] scale-[1.42]',
};

export function HeroPortrait({
  heroId,
  heroStyle = 'art',
  className = '',
  fullBody = false,
  anim = 'idle',
  animated = false,
}: HeroPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (heroStyle !== 'pixel') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!animated) {
      renderPixelHeroPortraitToCanvas(canvas, heroId, anim, 0, fullBody);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      renderPixelHeroPortraitToCanvas(canvas, heroId, anim, (now - start) / 1000, fullBody);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [heroId, heroStyle, anim, fullBody, animated]);

  if (heroStyle === 'art') {
    const cropClass = fullBody ? ART_FULL_CROPS[heroId] : ART_HEAD_CROPS[heroId];
    return (
      <img
        src={HERO_IMAGE_SRCS[heroId]}
        alt={heroId}
        draggable={false}
        className={`block h-full w-full object-cover select-none ${cropClass} ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={fullBody ? 144 : 84}
      height={fullBody ? 150 : 84}
      className={`pixel-art block h-full w-full ${className}`}
    />
  );
}
