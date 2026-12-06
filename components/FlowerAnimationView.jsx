"use client";
import React, { useRef, useEffect, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { sfx } from "../utils/audio";

export default function FlowerAnimationView({ onBackToLetter }) {
  const canvasRef = useRef(null);
  const rotationRef = useRef({ yaw: 0.15, pitch: -0.25 });
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const autoRotateRef = useRef(true);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // 1. Generate 3D Point Cloud untuk Buket Bunga (3 Mawar Utama + Baby's Breath + Daun + Tangkai + Pita)
    const points = [];

    // Helper: Tambah bunga mawar/peony 3D berlapis
    const addRose = (cx, cy, cz, radius, tiltX, tiltZ, colorPalette) => {
      const layers = 7;
      for (let l = 0; l < layers; l++) {
        const layerProgress = l / layers;
        const rBase = radius * (0.22 + layerProgress * 0.78);
        const yOffset = (1 - layerProgress) * (radius * 0.45);
        const petals = 5 + l * 2;
        const steps = 28 + l * 10;

        for (let i = 0; i < steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          const wave =
            Math.sin(theta * petals + l * 1.3) *
            (radius * 0.13 * layerProgress);
          const r = rBase + wave;

          let lx = Math.cos(theta) * r;
          let ly =
            yOffset - Math.sin(layerProgress * Math.PI) * (radius * 0.25);
          let lz = Math.sin(theta) * r;

          // Rotasi lokal kemiringan bunga (tiltX & tiltZ)
          const y1 = ly * Math.cos(tiltX) - lz * Math.sin(tiltX);
          const z1 = ly * Math.sin(tiltX) + lz * Math.cos(tiltX);
          const x2 = lx * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
          const y2 = lx * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);

          const shade = layerProgress;
          const color =
            shade < 0.35
              ? colorPalette.inner
              : shade < 0.7
                ? colorPalette.mid
                : colorPalette.outer;

          points.push({
            x: cx + x2,
            y: cy + y2,
            z: cz + z1,
            color,
            type: "petal",
            order: 0.45 + layerProgress * 0.45,
          });
        }
      }
    };

    // 3 Bunga Utama dalam Buket (Persis komposisi buket di video)
    addRose(0, -52, 16, 44, -0.35, 0, {
      inner: "#fda4af",
      mid: "#f472b6",
      outer: "#db2777",
    });
    addRose(-42, -32, -8, 38, -0.25, 0.42, {
      inner: "#fecdd3",
      mid: "#fb7185",
      outer: "#be185d",
    });
    addRose(42, -32, -6, 38, -0.25, -0.42, {
      inner: "#fecdd3",
      mid: "#fb7185",
      outer: "#be185d",
    });

    // Bunga-bunga kecil putih/pink pucat (Baby's Breath) di sela-sela buket
    const fillers = [
      [-22, -64, -14],
      [24, -62, -12],
      [-56, -6, 10],
      [56, -8, 12],
      [0, -16, 36],
      [-26, -12, 30],
      [28, -14, 28],
    ];
    fillers.forEach(([fx, fy, fz]) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const b = ((i % 4) / 4) * Math.PI;
        const rad = 7 + (i % 3) * 3;
        points.push({
          x: fx + Math.cos(a) * Math.sin(b) * rad,
          y: fy + Math.cos(b) * rad,
          z: fz + Math.sin(a) * Math.sin(b) * rad,
          color: i % 2 === 0 ? "#e2e8f0" : "#fbcfe8",
          type: "filler",
          order: 0.75,
        });
      }
    });

    // Daun-daun melebar di pinggir buket
    const addLeaf = (sx, sy, sz, angleY, length) => {
      for (let t = 0; t <= 1; t += 0.08) {
        const width = Math.sin(t * Math.PI) * 14;
        for (let w = -1; w <= 1; w += 0.5) {
          const lx =
            Math.cos(angleY) * (t * length) - Math.sin(angleY) * (w * width);
          const ly = -t * (length * 0.45) + Math.abs(w) * 3;
          const lz =
            Math.sin(angleY) * (t * length) + Math.cos(angleY) * (w * width);
          points.push({
            x: sx + lx,
            y: sy + ly,
            z: sz + lz,
            color: t > 0.5 ? "#94a3b8" : "#64748b",
            type: "leaf",
            order: 0.35 + t * 0.2,
          });
        }
      }
    };
    addLeaf(-24, -6, 0, Math.PI * 0.85, 58);
    addLeaf(24, -6, 0, Math.PI * 0.15, 58);
    addLeaf(-15, -14, -18, Math.PI * 1.15, 52);
    addLeaf(15, -14, -18, -Math.PI * 0.15, 52);

    // Tangkai-tangkai menyatu ke titik ikatan pita (0, 52, 0) dan melebar lagi di bawah
    const stems = [
      { top: [0, -35, 10], bottom: [0, 108, -4] },
      { top: [-35, -20, -6], bottom: [14, 106, 5] },
      { top: [35, -20, -5], bottom: [-14, 106, 4] },
      { top: [-18, -12, 16], bottom: [8, 105, -8] },
      { top: [18, -12, 14], bottom: [-8, 105, -6] },
    ];
    stems.forEach(({ top, bottom }) => {
      const knot = [0, 54, 0];
      for (let s = 0; s <= 40; s++) {
        const t = s / 40;
        let px, py, pz;
        if (t < 0.65) {
          const u = t / 0.65;
          px = top[0] + (knot[0] - top[0]) * u;
          py = top[1] + (knot[1] - top[1]) * u;
          pz = top[2] + (knot[2] - top[2]) * u;
        } else {
          const u = (t - 0.65) / 0.35;
          px = knot[0] + (bottom[0] - knot[0]) * u;
          py = knot[1] + (bottom[1] - knot[1]) * u;
          pz = knot[2] + (bottom[2] - knot[2]) * u;
        }
        points.push({
          x: px,
          y: py,
          z: pz,
          color: "#64748b",
          type: "stem",
          order: t * 0.4,
        });
      }
    });

    // Pita ikatan di leher buket (y = 54)
    for (let a = 0; a < Math.PI * 2; a += 0.25) {
      points.push({
        x: Math.cos(a) * 9,
        y: 54 + Math.sin(a * 2) * 1.5,
        z: Math.sin(a) * 9,
        color: "#cbd5e1",
        type: "ribbon",
        order: 0.3,
      });
    }
    // Simpul & ekor pita
    for (let t = 0; t <= 1; t += 0.08) {
      points.push({
        x: -t * 22,
        y: 54 + t * 24,
        z: 8 + Math.sin(t * 4) * 2,
        color: "#94a3b8",
        type: "ribbon",
        order: 0.32,
      });
      points.push({
        x: t * 22,
        y: 54 + t * 24,
        z: 8 + Math.sin(t * 4) * 2,
        color: "#94a3b8",
        type: "ribbon",
        order: 0.32,
      });
    }

    // Karakter ASCII berdasarkan kedalaman / intensitas cahaya
    const asciiRamp = ".,-~:;=!*#$@01";

    let animationFrameId;
    let startTime = performance.now();

    const render = (now) => {
      const elapsed = (now - startTime) / 1000;
      const growthProgress = Math.min(1, elapsed / 2.2); // Mekar dalam 2.2 detik

      // Auto-rotate pelan jika tidak sedang di-drag oleh user
      if (autoRotateRef.current && !isDraggingRef.current) {
        rotationRef.current.yaw += 0.006;
      }

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (
        canvas.width !== rect.width * dpr ||
        canvas.height !== rect.height * dpr
      ) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#08080a";
      ctx.fillRect(0, 0, rect.width, rect.height);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2 + 8;
      const scaleFactor = Math.min(rect.width, rect.height) / 270;

      const { yaw, pitch } = rotationRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);

      // Proyeksikan seluruh titik 3D ke 2D & urutkan berdasarkan Z (Painter's Algorithm)
      const projected = [];
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        if (pt.order > growthProgress) continue;

        // Efek skala tumbuh saat baru muncul
        const popScale = Math.min(1, (growthProgress - pt.order) * 6 + 0.3);
        const px = pt.x * popScale;
        const py = pt.y * popScale;
        const pz = pt.z * popScale;

        // Rotasi sumbu Y (Yaw - Horizontal)
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;

        // Rotasi sumbu X (Pitch - Vertikal)
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        const fov = 340;
        const perspective = fov / (fov + z2 + 120);

        projected.push({
          sx: centerX + x1 * perspective * scaleFactor,
          sy: centerY + y2 * perspective * scaleFactor,
          z: z2,
          perspective,
          color: pt.color,
          idx: i,
        });
      }

      projected.sort((a, b) => b.z - a.z);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        // Normalisasi kedalaman Z untuk memilih karakter ASCII
        const depthNorm = Math.max(0, Math.min(1, (80 - p.z) / 160));
        const charIdx = Math.floor(depthNorm * (asciiRamp.length - 1));
        const char = asciiRamp[(charIdx + (p.idx % 3)) % asciiRamp.length];

        const fontSize = Math.max(
          8,
          Math.round(11 * p.perspective * scaleFactor),
        );
        ctx.font = `bold ${fontSize}px "Courier New", monospace`;
        ctx.globalAlpha = 0.35 + depthNorm * 0.65;
        ctx.fillStyle = p.color;
        ctx.fillText(char, p.sx, p.sy);
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Handlers Pointer (Support Mouse & Touch Screen secara bersamaan)
  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseRef.current.x;
    const dy = e.clientY - lastMouseRef.current.y;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };

    rotationRef.current.yaw += dx * 0.012;
    rotationRef.current.pitch = Math.max(
      -1.2,
      Math.min(1.2, rotationRef.current.pitch + dy * 0.012),
    );
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleResetView = () => {
    sfx.interact();
    rotationRef.current = { yaw: 0.15, pitch: -0.25 };
    setAutoRotate(true);
  };

  return (
    <div className="w-full max-w-2xl bg-[#08080a] border-2 md:border-4 border-neutral-800 rounded-3xl p-4 md:p-6 text-slate-100 shadow-2xl relative flex flex-col items-center">
      {/* Navigasi Atas Minimalis */}
      <div className="w-full flex justify-between items-center mb-2 z-10">
        <button
          onClick={() => {
            sfx.interact();
            onBackToLetter();
          }}
          className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-pink-300 text-xs font-mono rounded-lg border border-neutral-700 flex items-center gap-1.5 transition active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Surat
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sfx.interact();
              setAutoRotate((prev) => !prev);
            }}
            className={`px-2.5 py-1.5 text-[10px] md:text-xs font-mono rounded-lg border transition ${
              autoRotate
                ? "bg-pink-950/60 border-pink-700 text-pink-300"
                : "bg-neutral-900 border-neutral-700 text-neutral-400"
            }`}
          >
            {autoRotate ? "Auto-Spin: ON" : "Auto-Spin: OFF"}
          </button>

          <button
            onClick={handleResetView}
            className="p-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded-lg border border-neutral-700 transition active:scale-95"
            title="Reset Posisi"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Kanvas 3D ASCII Bouquet Interaktif */}
      <div className="w-full h-[360px] md:h-[430px] relative rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing touch-none">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="w-full h-full block"
        />
      </div>

      {/* Petunjuk Interaksi Singkat */}
      <p className="text-[11px] font-mono text-neutral-500 mt-2 tracking-wide">
        geser layar untuk memutar buket 360°
      </p>
    </div>
  );
}
