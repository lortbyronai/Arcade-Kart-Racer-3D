import React from 'react';
import { HUDData } from '../game/gameEngine';
import { Minimap } from './Minimap';
import { TrackPoint, InputState } from '../types';
import { Volume2, VolumeX, Camera, RotateCcw, Zap, Compass } from 'lucide-react';

interface GameHUDProps {
  hud: HUDData | null;
  trackPoints: TrackPoint[];
  isMuted: boolean;
  onToggleMute: () => void;
  onCycleCamera: () => void;
  onResetKart: () => void;
  onMobileInput: (input: Partial<InputState>) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  trackPoints,
  isMuted,
  onToggleMute,
  onCycleCamera,
  onResetKart,
  onMobileInput,
}) => {
  if (!hud) return null;

  const formatTime = (seconds: number) => {
    if (seconds <= 0 || !Number.isFinite(seconds)) return '00:00.00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const getRankSuffix = (rank: number) => {
    if (rank === 1) return 'ST';
    if (rank === 2) return 'ND';
    if (rank === 3) return 'RD';
    return 'TH';
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'from-amber-400 to-yellow-500 text-black border-amber-300';
    if (rank === 2) return 'from-slate-200 to-zinc-400 text-black border-slate-300';
    if (rank === 3) return 'from-amber-600 to-orange-700 text-white border-amber-500';
    return 'from-zinc-700 to-zinc-900 text-zinc-300 border-zinc-600';
  };

  const isFinalLap = hud.lap === hud.totalLaps;

  return (
    <div id="game-hud" className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 md:p-6 select-none font-sans overflow-hidden">
      {/* Top Header Row */}
      <div className="flex items-start justify-between w-full">
        {/* Left: Position & Lap Badge */}
        <div className="flex items-center gap-3">
          {/* Position Emblem */}
          <div
            id="position-badge"
            className={`flex items-baseline px-4 py-2 rounded-2xl bg-gradient-to-br shadow-xl border-2 backdrop-blur-md transition-all duration-200 transform scale-90 sm:scale-100 ${getRankColor(
              hud.rank
            )}`}
          >
            <span className="text-4xl sm:text-5xl font-black italic tracking-tighter leading-none">
              {hud.rank}
            </span>
            <span className="text-sm sm:text-lg font-extrabold ml-0.5 tracking-tight">
              {getRankSuffix(hud.rank)}
            </span>
            <span className="text-xs sm:text-sm font-bold opacity-80 ml-2">/ {hud.totalRacers}</span>
          </div>

          {/* Lap Counter */}
          <div
            id="lap-counter"
            className={`px-4 py-2 rounded-2xl border-2 backdrop-blur-md shadow-xl transition-all ${
              isFinalLap
                ? 'bg-red-600/90 border-red-400 text-white animate-pulse'
                : 'bg-zinc-900/80 border-zinc-700/80 text-white'
            }`}
          >
            <div className="text-[10px] sm:text-xs uppercase font-bold tracking-widest text-zinc-400">
              {isFinalLap ? '⚠️ FINAL LAP' : 'LAP'}
            </div>
            <div className="text-xl sm:text-2xl font-black italic tracking-tight">
              {hud.lap} <span className="text-sm font-semibold text-zinc-400">/ {hud.totalLaps}</span>
            </div>
          </div>
        </div>

        {/* Center: Lap Times Display */}
        <div
          id="lap-times"
          className="hidden sm:flex flex-col items-center bg-zinc-900/80 border border-zinc-700/80 rounded-2xl px-5 py-2 backdrop-blur-md shadow-xl"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Time</span>
            <span className="text-lg font-mono font-bold text-amber-400">{formatTime(hud.currentLapTime)}</span>
          </div>
          {hud.bestLapTime !== null && (
            <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
              <span>Best:</span>
              <span className="font-mono font-semibold text-emerald-400">{formatTime(hud.bestLapTime)}</span>
            </div>
          )}
        </div>

        {/* Right: Quick Action Controls & Radar */}
        <div className="flex flex-col items-end gap-3">
          {/* Top Button Bar */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              id="btn-toggle-cam"
              onClick={onCycleCamera}
              className="p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 hover:text-white shadow-lg backdrop-blur-md active:scale-95 transition-all"
              title="Change Camera View (C)"
            >
              <Camera className="w-5 h-5" />
            </button>
            <button
              id="btn-reset-kart"
              onClick={onResetKart}
              className="p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 hover:text-white shadow-lg backdrop-blur-md active:scale-95 transition-all"
              title="Respawn / Reset Kart (R)"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              id="btn-toggle-audio"
              onClick={onToggleMute}
              className="p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 hover:text-white shadow-lg backdrop-blur-md active:scale-95 transition-all"
              title="Toggle Audio (M)"
            >
              {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
            </button>
          </div>

          {/* Minimap Radar */}
          <Minimap trackPoints={trackPoints} racers={hud.allRacerPositions} />
        </div>
      </div>

      {/* Center Countdown & Notification Overlay */}
      {hud.countdownText && (
        <div id="countdown-overlay" className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {/* Traffic Lights Gantry */}
          <div className="flex items-center gap-3 bg-zinc-950/90 border-2 border-zinc-700 p-3 rounded-full shadow-2xl mb-4">
            <div
              className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-black transition-all ${
                hud.countdownStep >= 1 && hud.countdownStep <= 3
                  ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.9)] scale-110'
                  : hud.countdownStep === 4
                  ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.9)]'
                  : 'bg-zinc-800'
              }`}
            />
            <div
              className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-black transition-all ${
                hud.countdownStep >= 2 && hud.countdownStep <= 3
                  ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.9)] scale-110'
                  : hud.countdownStep === 4
                  ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.9)]'
                  : 'bg-zinc-800'
              }`}
            />
            <div
              className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-black transition-all ${
                hud.countdownStep === 3
                  ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.9)] scale-110'
                  : hud.countdownStep === 4
                  ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.9)]'
                  : 'bg-zinc-800'
              }`}
            />
          </div>

          <div
            className={`font-black italic tracking-tighter text-6xl sm:text-8xl drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] animate-bounce ${
              hud.countdownStep === 4 ? 'text-green-400' : 'text-amber-400'
            }`}
          >
            {hud.countdownText}
          </div>
          {hud.countdownStep === 3 && (
            <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-yellow-300 bg-black/60 px-3 py-1 rounded-full mt-2">
              ⚡ Hit Gas on GO for Start Boost!
            </div>
          )}
        </div>
      )}

      {/* Bottom Area: Speedometer, Drift Gauge & Mobile Controls */}
      <div className="flex items-end justify-between w-full">
        {/* Mobile Left Controls: Steer Left & Steer Right */}
        <div className="flex items-center gap-3 pointer-events-auto sm:hidden pb-1">
          <button
            id="touch-steer-left"
            onTouchStart={(e) => {
              e.preventDefault();
              onMobileInput({ steerLeft: true });
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onMobileInput({ steerLeft: false });
            }}
            onMouseDown={() => onMobileInput({ steerLeft: true })}
            onMouseUp={() => onMobileInput({ steerLeft: false })}
            className="w-16 h-16 rounded-2xl bg-zinc-900/90 border-2 border-zinc-600 active:bg-amber-500 active:border-amber-400 flex items-center justify-center text-2xl font-bold shadow-2xl active:scale-95"
          >
            ◀
          </button>
          <button
            id="touch-steer-right"
            onTouchStart={(e) => {
              e.preventDefault();
              onMobileInput({ steerRight: true });
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onMobileInput({ steerRight: false });
            }}
            onMouseDown={() => onMobileInput({ steerRight: true })}
            onMouseUp={() => onMobileInput({ steerRight: false })}
            className="w-16 h-16 rounded-2xl bg-zinc-900/90 border-2 border-zinc-600 active:bg-amber-500 active:border-amber-400 flex items-center justify-center text-2xl font-bold shadow-2xl active:scale-95"
          >
            ▶
          </button>
        </div>

        {/* Center Bottom: Speedometer & Drift Charge Bar */}
        <div id="speedometer-panel" className="flex flex-col items-center mx-auto">
          {/* Boost Notification */}
          {hud.boostRatio > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full bg-cyan-500/90 text-black font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(6,182,212,0.8)] animate-pulse">
              <Zap className="w-3.5 h-3.5 fill-black" />
              MINI-TURBO BOOST!
            </div>
          )}

          {/* Drift Charge Gauge */}
          {hud.isDrifting && (
            <div className="flex flex-col items-center mb-1">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-300">
                {hud.driftLevel === 3
                  ? '⚡ ULTRA TURBO!'
                  : hud.driftLevel === 2
                  ? '🔥 SUPER TURBO'
                  : hud.driftLevel === 1
                  ? '💧 MINI TURBO'
                  : 'DRIFTING...'}
              </div>
              <div className="w-32 h-2.5 bg-zinc-950/80 rounded-full overflow-hidden border border-zinc-600 p-0.5 mt-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-75 ${
                    hud.driftLevel === 3
                      ? 'bg-purple-500 shadow-[0_0_10px_#a855f7]'
                      : hud.driftLevel === 2
                      ? 'bg-orange-500 shadow-[0_0_8px_#f97316]'
                      : hud.driftLevel === 1
                      ? 'bg-sky-400 shadow-[0_0_6px_#38bdf8]'
                      : 'bg-zinc-500'
                  }`}
                  style={{ width: `${Math.min(100, (hud.driftLevel / 3) * 100 || 25)}%` }}
                />
              </div>
            </div>
          )}

          {/* Speed Gauge Display */}
          <div className="flex items-baseline bg-zinc-900/80 border-2 border-zinc-700/80 rounded-2xl px-5 py-2 backdrop-blur-md shadow-2xl">
            <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white">
              {hud.speed}
            </span>
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-zinc-400 ml-1.5">
              KM/H
            </span>
          </div>

          {/* Keyboard Controls Desktop Helper */}
          <div className="hidden md:flex items-center gap-3 text-[11px] font-semibold text-zinc-400 bg-zinc-950/70 border border-zinc-800 px-3 py-1 rounded-xl mt-2">
            <span><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-200">W/▲</kbd> Gas</span>
            <span><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-200">S/▼</kbd> Brake</span>
            <span><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-200">A/D</kbd> Steer</span>
            <span><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-200">SPACE</kbd> Drift</span>
            <span><kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-200">C</kbd> Camera</span>
          </div>
        </div>

        {/* Mobile Right Controls: Gas, Brake, Drift */}
        <div className="flex items-center gap-2.5 pointer-events-auto sm:hidden pb-1">
          {/* Drift Button */}
          <button
            id="touch-drift"
            onTouchStart={(e) => {
              e.preventDefault();
              onMobileInput({ drift: true });
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onMobileInput({ drift: false });
            }}
            onMouseDown={() => onMobileInput({ drift: true })}
            onMouseUp={() => onMobileInput({ drift: false })}
            className="w-14 h-14 rounded-2xl bg-purple-900/80 border-2 border-purple-500 active:bg-purple-600 flex flex-col items-center justify-center shadow-xl active:scale-95"
          >
            <Zap className="w-5 h-5 text-purple-200" />
            <span className="text-[9px] font-bold uppercase text-purple-200">Drift</span>
          </button>

          {/* Brake Button */}
          <button
            id="touch-brake"
            onTouchStart={(e) => {
              e.preventDefault();
              onMobileInput({ brake: true });
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onMobileInput({ brake: false });
            }}
            onMouseDown={() => onMobileInput({ brake: true })}
            onMouseUp={() => onMobileInput({ brake: false })}
            className="w-14 h-14 rounded-2xl bg-rose-950/80 border-2 border-rose-600 active:bg-rose-700 flex items-center justify-center font-black text-xs text-rose-200 shadow-xl active:scale-95"
          >
            REV
          </button>

          {/* Gas Accelerator Pedal */}
          <button
            id="touch-gas"
            onTouchStart={(e) => {
              e.preventDefault();
              onMobileInput({ throttle: true });
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onMobileInput({ throttle: false });
            }}
            onMouseDown={() => onMobileInput({ throttle: true })}
            onMouseUp={() => onMobileInput({ throttle: false })}
            className="w-18 h-18 rounded-2xl bg-emerald-600 active:bg-emerald-500 border-2 border-emerald-400 flex flex-col items-center justify-center font-black text-sm text-white shadow-2xl active:scale-95"
          >
            <span>GAS</span>
            <span className="text-[9px] font-medium opacity-80">GO!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
