import React, { useEffect, useRef, useState } from 'react';
import { GameEngine, HUDData } from './game/gameEngine';
import { GameHUD } from './components/GameHUD';
import { PodiumModal } from './components/PodiumModal';
import { GameState, RaceResults, InputState } from './types';
import { soundEngine } from './game/audio';
import { Play, Zap, Trophy, Shield, Volume2, VolumeX, Sparkles } from 'lucide-react';

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [gameState, setGameState] = useState<GameState>('title');
  const [hudData, setHudData] = useState<HUDData | null>(null);
  const [raceResults, setRaceResults] = useState<RaceResults | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const engine = new GameEngine(containerRef.current);
    engineRef.current = engine;

    engine.onHUDUpdate = (data) => {
      setHudData(data);
    };

    engine.onStateChange = (state) => {
      setGameState(state);
    };

    engine.onFinish = (results) => {
      setRaceResults(results);
    };

    engine.start();

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleStartRace = () => {
    soundEngine.init();
    if (engineRef.current) {
      engineRef.current.startCountdown();
    }
  };

  const handleRestartRace = () => {
    setRaceResults(null);
    if (engineRef.current) {
      engineRef.current.restartRace();
    }
  };

  const handleToggleMute = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleCycleCamera = () => {
    if (engineRef.current) {
      engineRef.current.cycleCamera();
    }
  };

  const handleResetKart = () => {
    if (engineRef.current) {
      engineRef.current.setInput({ respawn: true });
      setTimeout(() => {
        engineRef.current?.setInput({ respawn: false });
      }, 100);
    }
  };

  const handleMobileInput = (input: Partial<InputState>) => {
    if (engineRef.current) {
      engineRef.current.setInput(input);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-zinc-950 select-none">
      {/* 3D WebGL Canvas Viewport */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Game HUD Overlay */}
      {gameState !== 'title' && (
        <GameHUD
          hud={hudData}
          trackPoints={engineRef.current ? engineRef.current.getTrackPoints() : []}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onCycleCamera={handleCycleCamera}
          onResetKart={handleResetKart}
          onMobileInput={handleMobileInput}
        />
      )}

      {/* Title / Start Screen */}
      {gameState === 'title' && (
        <div
          id="title-screen"
          className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent flex flex-col items-center justify-between p-6 sm:p-10 z-40"
        >
          {/* Top Audio Toggle */}
          <div className="w-full flex justify-end">
            <button
              onClick={handleToggleMute}
              className="p-3 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 backdrop-blur-md transition-all flex items-center gap-2 text-xs font-semibold"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span>{isMuted ? 'Muted' : 'Audio On'}</span>
            </button>
          </div>

          {/* Main Title Card */}
          <div className="flex flex-col items-center text-center max-w-xl mx-auto my-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold uppercase tracking-widest mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Low-Poly 3D WebGL GP
            </div>

            <h1 className="text-4xl sm:text-6xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 mb-3 drop-shadow-md">
              SUPER ARCADE KART
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 max-w-md mb-8 leading-relaxed">
              Drift around sharp chicanes, charge up mini-turbo boosts, and outpace 3 AI rivals in a 3-lap championship.
            </p>

            {/* Start Race CTA Button */}
            <button
              id="btn-start-race"
              onClick={handleStartRace}
              className="w-full sm:w-80 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xl italic tracking-wider shadow-[0_0_30px_rgba(245,158,11,0.5)] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <Play className="w-6 h-6 fill-black" />
              START RACE
            </button>

            {/* Feature Badges */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-8 w-full max-w-md text-zinc-400 text-[11px] sm:text-xs">
              <div className="bg-zinc-900/80 border border-zinc-800 p-2.5 rounded-xl flex flex-col items-center">
                <Zap className="w-4 h-4 text-amber-400 mb-1" />
                <span className="font-semibold text-zinc-200">Drift Turbo</span>
                <span className="opacity-70 text-[10px]">Power-slide boost</span>
              </div>
              <div className="bg-zinc-900/80 border border-zinc-800 p-2.5 rounded-xl flex flex-col items-center">
                <Trophy className="w-4 h-4 text-amber-400 mb-1" />
                <span className="font-semibold text-zinc-200">3 AI Opponents</span>
                <span className="opacity-70 text-[10px]">Racing line AI</span>
              </div>
              <div className="bg-zinc-900/80 border border-zinc-800 p-2.5 rounded-xl flex flex-col items-center">
                <Shield className="w-4 h-4 text-amber-400 mb-1" />
                <span className="font-semibold text-zinc-200">Synthesized SFX</span>
                <span className="opacity-70 text-[10px]">Procedural audio</span>
              </div>
            </div>
          </div>

          {/* Footer Controls Info */}
          <div className="text-center text-xs text-zinc-500">
            Desktop: <span className="text-zinc-300">WASD / Arrow Keys</span> to Drive, <span className="text-zinc-300">Space / Shift</span> to Drift, <span className="text-zinc-300">C</span> for Camera. Mobile: Touch Buttons.
          </div>
        </div>
      )}

      {/* Podium Results Modal */}
      {raceResults && (
        <PodiumModal results={raceResults} onRestart={handleRestartRace} />
      )}
    </div>
  );
}
