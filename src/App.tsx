import { useEffect, useMemo, useRef, useState } from 'react';
import { HUD } from './components/HUD';
import {
  CharacterInfoModal,
  LevelEndModal,
  LevelSelectModal,
  PauseMenu,
  SettingsModal,
} from './components/Menus';
import { TitleMenu } from './components/TitleMenu';
import { TouchControls } from './components/TouchControls';
import { TourGuide } from './components/TourGuide';
import { audio } from './game/audio';
import { WORLD_HEIGHT, WORLD_WIDTH } from './game/constants';
import { PahlevanEngine } from './game/engine';
import { DEFAULT_SAVE, loadSave, loadSettings, persistSave, persistSettings } from './game/storage';
import type { HeroArtStyle, HeroId, HudSnapshot, Language, ModalType, SaveData, SettingsData } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  screen: 'TITLE',
  heroId: 'porya',
  heroName: 'Porya',
  heroPersianName: 'پوریا',
  levelId: 1,
  levelTitle: 'Traditional Bazaar',
  levelPersianTitle: 'بازار سنتی',
  hp: 125,
  maxHp: 125,
  energy: 40,
  maxEnergy: 100,
  coins: 0,
  score: 0,
  comboCount: 0,
  objective: '',
  enemiesRemaining: 0,
  totalWaveCount: 3,
  currentWaveIndex: 0,
  areaLocked: false,
  advanceHint: false,
  nearInteractLabel: null,
  dialogueText: null,
  bannerText: null,
  boss: null,
  levelStats: { timeSec: 0, coinsEarned: 0, enemiesDefeated: 0, maxCombo: 0, score: 0, stars: 1 },
  progress: 0,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PahlevanEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [modal, setModal] = useState<ModalType>('NONE');
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [settings, setSettings] = useState<SettingsData>(() => loadSettings());
  const [showTour, setShowTour] = useState(false);
  const pausedByTourRef = useRef(false);

  const selectedHero: HeroId = save.selectedHero || 'porya';
  const language: Language = settings.language || 'en';
  const heroStyle: HeroArtStyle = settings.heroStyle || 'art';
  const isRtl = language === 'fa';

  const isTouchDevice = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }, []);

  const showTouch =
    hud.screen === 'PLAYING' &&
    modal === 'NONE' &&
    !showTour &&
    (settings.touchMode === 'on' || (settings.touchMode === 'auto' && isTouchDevice));

  useEffect(() => {
    audio.setSettings(settings);
    persistSettings(settings);
    engineRef.current?.setLanguage(settings.language);
    engineRef.current?.setHeroStyle(settings.heroStyle);
  }, [settings]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language, isRtl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const saved = loadSave();
    const savedSettings = loadSettings();
    const engine = new PahlevanEngine(
      canvas,
      (snapshot) => setHud(snapshot),
      (levelId, stats) => {
        setSave((prev) => {
          const next: SaveData = {
            ...prev,
            unlockedLevel: Math.min(5, Math.max(prev.unlockedLevel, levelId + 1)),
            totalCoins: prev.totalCoins + stats.coinsEarned,
            bestScores: {
              ...prev.bestScores,
              [levelId]: Math.max(prev.bestScores[levelId] || 0, stats.score),
            },
            bestStars: {
              ...prev.bestStars,
              [levelId]: Math.max(prev.bestStars[levelId] || 0, stats.stars),
            },
            lastPlayedLevel: Math.min(5, levelId + 1),
            hasStarted: true,
          };
          persistSave(next);
          return next;
        });
      },
      saved.selectedHero,
      savedSettings.language,
      savedSettings.heroStyle || 'art'
    );
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleSelectLanguage = (nextLang: Language) => {
    setSettings((prev) => ({ ...prev, language: nextLang }));
  };

  const handleSelectHeroStyle = (nextStyle: HeroArtStyle) => {
    setSettings((prev) => ({ ...prev, heroStyle: nextStyle }));
  };

  const handleSelectHero = (heroId: HeroId) => {
    setSave((prev) => {
      const next = { ...prev, selectedHero: heroId };
      persistSave(next);
      return next;
    });
    engineRef.current?.setHero(heroId);
  };

  const startLevel = (id: number) => {
    setModal('NONE');
    setSave((prev) => {
      const next = { ...prev, hasStarted: true, lastPlayedLevel: id };
      persistSave(next);
      return next;
    });
    engineRef.current?.startLevel(id, selectedHero);
    // Automatically show the Button Tour Guide the very first time a player starts!
    if (!save.tourSeen) {
      engineRef.current?.togglePause();
      pausedByTourRef.current = true;
      setShowTour(true);
    }
  };

  const handleOpenTour = () => {
    setModal('NONE');
    if (hud.screen === 'PLAYING') {
      engineRef.current?.togglePause();
      pausedByTourRef.current = true;
    } else {
      pausedByTourRef.current = false;
    }
    setShowTour(true);
  };

  const handleCloseTour = () => {
    setShowTour(false);
    setSave((prev) => {
      if (prev.tourSeen) return prev;
      const next = { ...prev, tourSeen: true };
      persistSave(next);
      return next;
    });
    if (pausedByTourRef.current) {
      pausedByTourRef.current = false;
      engineRef.current?.togglePause();
    }
  };

  const handleResetProgress = () => {
    setSave({ ...DEFAULT_SAVE });
    persistSave({ ...DEFAULT_SAVE });
    engineRef.current?.setHero('porya');
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`relative h-dvh w-screen overflow-hidden bg-[#1b1410] ${isRtl ? 'font-persian' : ''}`}
    >
      {/* Full-height edge-to-edge 2D Game Canvas */}
      <canvas
        ref={canvasRef}
        width={WORLD_WIDTH}
        height={WORLD_HEIGHT}
        className="block h-full w-full"
      />

      {/* Title Menu over live animated bazaar */}
      {hud.screen === 'TITLE' && modal === 'NONE' && !showTour && (
        <TitleMenu
          save={save}
          selectedHero={selectedHero}
          heroStyle={heroStyle}
          language={language}
          onSelectLanguage={handleSelectLanguage}
          onSelectHero={handleSelectHero}
          onSelectHeroStyle={handleSelectHeroStyle}
          onPlay={() => startLevel(1)}
          onContinue={() => startLevel(save.lastPlayedLevel)}
          onOpenModal={(m) => setModal(m)}
          onOpenTour={handleOpenTour}
        />
      )}

      {/* Active HUD */}
      {hud.screen === 'PLAYING' && (
        <HUD
          hud={hud}
          language={language}
          heroStyle={heroStyle}
          muted={settings.muted}
          onPause={() => engineRef.current?.togglePause()}
          onToggleMute={() => setSettings((s) => ({ ...s, muted: !s.muted }))}
          onOpenTour={handleOpenTour}
        />
      )}

      {/* Mobile Virtual Touch Controls */}
      <TouchControls
        visible={showTouch}
        language={language}
        canInteract={Boolean(hud.nearInteractLabel)}
        specialReady={hud.energy >= 35}
        onMove={(dx, dy) => engineRef.current?.setTouchDirectional(dx, dy)}
        onAction={(action) => engineRef.current?.triggerTouchAction(action)}
        onBlock={(active) => engineRef.current?.setTouchBlock(active)}
      />

      {/* Pause Menu */}
      {hud.screen === 'PAUSED' && modal === 'NONE' && !showTour && (
        <PauseMenu
          language={language}
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.restartLevel()}
          onTour={handleOpenTour}
          onSettings={() => setModal('SETTINGS')}
          onMainMenu={() => {
            setModal('NONE');
            engineRef.current?.setScreen('TITLE');
          }}
        />
      )}

      {/* Level Complete / Victory / Game Over */}
      {(hud.screen === 'LEVEL_COMPLETE' || hud.screen === 'VICTORY' || hud.screen === 'GAME_OVER') && (
        <LevelEndModal
          mode={hud.screen}
          levelId={hud.levelId}
          language={language}
          stats={hud.levelStats}
          onNext={() => startLevel(Math.min(5, hud.levelId + 1))}
          onRetry={() => engineRef.current?.restartLevel()}
          onMainMenu={() => {
            setModal('NONE');
            engineRef.current?.setScreen('TITLE');
          }}
        />
      )}

      {/* Shared Modals */}
      {modal === 'LEVEL_SELECT' && (
        <LevelSelectModal
          save={save}
          language={language}
          onSelectLevel={startLevel}
          onClose={() => setModal('NONE')}
        />
      )}

      {modal === 'CHARACTER' && (
        <CharacterInfoModal
          selectedHero={selectedHero}
          heroStyle={heroStyle}
          language={language}
          onSelectHero={handleSelectHero}
          onSelectHeroStyle={handleSelectHeroStyle}
          onClose={() => setModal('NONE')}
        />
      )}

      {modal === 'SETTINGS' && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onResetProgress={handleResetProgress}
          onOpenTour={handleOpenTour}
          onClose={() => setModal('NONE')}
        />
      )}

      {/* Interactive User Button Tour Guide */}
      {showTour && (
        <TourGuide
          lang={language}
          defaultMobile={isTouchDevice || settings.touchMode === 'on'}
          onClose={handleCloseTour}
        />
      )}
    </div>
  );
}
