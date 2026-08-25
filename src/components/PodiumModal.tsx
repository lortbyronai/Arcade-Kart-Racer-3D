import React, { useEffect } from 'react';
import { RaceResults } from '../types';
import confetti from 'canvas-confetti';
import { Trophy, Medal, RotateCcw, Flame } from 'lucide-react';

interface PodiumModalProps {
  results: RaceResults;
  onRestart: () => void;
}

export const PodiumModal: React.FC<PodiumModalProps> = ({ results, onRestart }) => {
  const playerResult = results.racers.find((r) => r.isPlayer);
  const playerRank = playerResult ? playerResult.rank : 4;

  useEffect(() => {
    // Launch celebratory confetti if player is 1st or podium
    if (playerRank <= 3) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      const timer = setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
        });
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
        });
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [playerRank]);

  const formatTime = (sec: number | null) => {
    if (!sec || sec <= 0 || !Number.isFinite(sec)) return '--:--.--';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center gap-1 text-amber-400 font-black">
          <Trophy className="w-5 h-5 fill-amber-400" />
          <span>1ST</span>
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="flex items-center gap-1 text-slate-300 font-bold">
          <Medal className="w-5 h-5 fill-slate-300" />
          <span>2ND</span>
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="flex items-center gap-1 text-amber-600 font-bold">
          <Medal className="w-5 h-5 fill-amber-600" />
          <span>3RD</span>
        </div>
      );
    }
    return <span className="text-zinc-500 font-bold ml-2">4TH</span>;
  };

  return (
    <div id="podium-modal" className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-700 w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center">
        {/* Header Ribbon */}
        <div className="text-3xl sm:text-4xl mb-2">🏁</div>
        <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white mb-1 uppercase">
          {playerRank === 1 ? '🏆 VICTORY CHAMPION!' : playerRank <= 3 ? '🎉 PODIUM FINISH!' : 'RACE COMPLETE!'}
        </h2>
        <p className="text-sm text-zinc-400 mb-6">
          {playerRank === 1
            ? 'Incredible driving! You dominated the Grand Prix.'
            : playerRank <= 3
            ? 'Solid race pace! You claimed a spot on the podium.'
            : 'Keep practicing your drift lines to climb the podium!'}
        </p>

        {/* Results Standings Table */}
        <div className="w-full bg-zinc-950/80 rounded-2xl border border-zinc-800 p-2 sm:p-3 mb-6 divide-y divide-zinc-800/80">
          <div className="grid grid-cols-12 text-[11px] font-bold uppercase tracking-wider text-zinc-500 pb-2 px-3">
            <span className="col-span-3 text-left">Rank</span>
            <span className="col-span-4 text-left">Racer</span>
            <span className="col-span-3 text-right">Total</span>
            <span className="col-span-2 text-right">Best</span>
          </div>

          {results.racers.map((r, idx) => (
            <div
              key={r.id}
              className={`grid grid-cols-12 items-center py-2.5 px-3 rounded-xl transition-all ${
                r.isPlayer ? 'bg-zinc-800/90 border border-amber-500/40 text-white font-bold' : 'text-zinc-300'
              }`}
            >
              <div className="col-span-3 flex items-center">{getRankBadge(idx + 1)}</div>
              <div className="col-span-4 flex items-center gap-2 text-left truncate">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: r.color }}
                />
                <span className="truncate text-sm font-semibold">
                  {r.name} {r.isPlayer && <span className="text-[10px] text-amber-400 font-bold">(YOU)</span>}
                </span>
              </div>
              <div className="col-span-3 text-right font-mono text-xs text-zinc-300">
                {formatTime(r.totalTime)}
              </div>
              <div className="col-span-2 text-right font-mono text-xs text-amber-400">
                {formatTime(r.bestLap)}
              </div>
            </div>
          ))}
        </div>

        {/* Action Button */}
        <button
          id="btn-race-again"
          onClick={onRestart}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-lg italic tracking-wider flex items-center justify-center gap-2 shadow-xl active:scale-98 transition-all"
        >
          <RotateCcw className="w-5 h-5" />
          RACE AGAIN
        </button>
      </div>
    </div>
  );
};
