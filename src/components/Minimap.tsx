import React, { useEffect, useRef } from 'react';
import { TrackPoint } from '../types';

interface MinimapProps {
  trackPoints: TrackPoint[];
  racers: Array<{
    id: string;
    isPlayer: boolean;
    color: string;
    x: number;
    z: number;
    heading: number;
    rank: number;
  }>;
}

export const Minimap: React.FC<MinimapProps> = ({ trackPoints, racers }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || trackPoints.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Calculate bounds of track points
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of trackPoints) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }

    const pad = 24;
    const trackW = maxX - minX || 1;
    const trackH = maxZ - minZ || 1;
    const scale = Math.min((w - pad * 2) / trackW, (h - pad * 2) / trackH);

    const mapX = (x: number) => pad + (x - minX) * scale;
    const mapZ = (z: number) => pad + (z - minZ) * scale;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    // Dark semi-transparent radar backdrop
    ctx.fillStyle = 'rgba(9, 9, 11, 0.75)';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 14);
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.stroke();

    // Draw Track Path (Glow outline + road center)
    ctx.beginPath();
    trackPoints.forEach((p, idx) => {
      const cx = mapX(p.x);
      const cz = mapZ(p.z);
      if (idx === 0) ctx.moveTo(cx, cz);
      else ctx.lineTo(cx, cz);
    });
    ctx.closePath();

    // Road outer line
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.8)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Road inner line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw Start/Finish Line Mark
    if (trackPoints.length > 0) {
      const sp = trackPoints[0];
      const sx = mapX(sp.x);
      const sz = mapZ(sp.z);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(sx, sz, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Racers
    // Draw AI karts first, then Player on top
    const sortedRacers = [...racers].sort((a) => (a.isPlayer ? 1 : -1));

    for (const r of sortedRacers) {
      const rx = mapX(r.x);
      const rz = mapZ(r.z);

      if (r.isPlayer) {
        // Player pulsing indicator
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(rx, rz, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(rx, rz, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Direction pointer
        const dirLen = 9;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rx, rz);
        ctx.lineTo(rx + Math.sin(r.heading) * dirLen, rz + Math.cos(r.heading) * dirLen);
        ctx.stroke();
      } else {
        // AI Opponent Dot
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(rx, rz, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }, [trackPoints, racers]);

  return (
    <div id="radar-minimap" className="relative pointer-events-none drop-shadow-lg">
      <canvas
        ref={canvasRef}
        width={160}
        height={160}
        className="w-36 h-36 md:w-44 md:h-44 rounded-2xl"
      />
      <div className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded-md">
        Circuit Radar
      </div>
    </div>
  );
};
