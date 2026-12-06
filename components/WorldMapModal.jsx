"use client";
import React from "react";
import { X } from "lucide-react";
import { WORLD_GRID } from "../constants/maps";

export default function WorldMapModal({ isOpen, onClose, currentZone, keys }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-slate-800 border-4 border-amber-600 rounded-2xl w-full max-w-2xl shadow-2xl relative font-pixel">
                {/* Tombol Tutup */}
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 w-10 h-10 bg-rose-600 hover:bg-rose-500 rounded-full border-2 border-white flex items-center justify-center text-white shadow-lg z-10 transition active:scale-95"
                >
                    <X className="w-6 h-6" />
                </button>

                {/* Header Modal */}
                <div className="p-4 md:p-5 text-center border-b border-slate-700 bg-slate-900 rounded-t-xl">
                    <h2 className="text-xl md:text-2xl font-bold text-amber-400 flex items-center justify-center gap-2">
                        🗺️ Peta Dunia Mineral
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Lihat posisimu dan temukan petunjuk letak kunci rahasia!
                    </p>
                </div>

                {/* Grid Map 3x4 */}
                <div className="p-4 md:p-6 bg-slate-800 rounded-b-xl">
                    <div className="grid grid-cols-4 gap-2 md:gap-4">
                        {WORLD_GRID.map((row, rIdx) =>
                            row.map((zone, cIdx) => {
                                const isCurrent = currentZone === zone;
                                // Cek apakah ada kunci di zona ini
                                const zoneKeys = keys.filter(
                                    (k) => k.zone === zone,
                                );
                                const hasKeys = zoneKeys.length > 0;

                                return (
                                    <div
                                        key={`${rIdx}-${cIdx}`}
                                        className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all h-20 md:h-28 relative ${
                                            isCurrent
                                                ? "bg-amber-500/20 border-amber-400 scale-[1.03] shadow-[0_0_15px_rgba(251,191,36,0.3)] z-10"
                                                : "bg-slate-900/50 border-slate-700"
                                        }`}
                                    >
                                        {/* Indikator Pemain */}
                                        {isCurrent && (
                                            <div className="absolute -top-3 bg-amber-500 text-slate-950 text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full border border-white animate-bounce shadow-md">
                                                KAMU DI SINI
                                            </div>
                                        )}

                                        {/* Nama Zona */}
                                        <span
                                            className={`text-[9px] md:text-xs font-bold uppercase text-center mb-1 ${isCurrent ? "text-amber-400" : "text-slate-400"}`}
                                        >
                                            {zone}
                                        </span>

                                        {/* Ikon Konten Zona (Peti atau Kunci) */}
                                        <div className="flex gap-1 mt-1 text-lg md:text-2xl">
                                            {zone === "town" && (
                                                <span className="opacity-80">
                                                    🧰
                                                </span>
                                            )}
                                            {hasKeys &&
                                                zoneKeys.map((k) => (
                                                    <span
                                                        key={k.id}
                                                        className={
                                                            k.isUnlocked
                                                                ? "opacity-30 grayscale"
                                                                : "animate-pulse"
                                                        }
                                                        title={
                                                            k.isUnlocked
                                                                ? "Selesai"
                                                                : "Ada Misteri Disini!"
                                                        }
                                                    >
                                                        {k.icon}
                                                    </span>
                                                ))}
                                        </div>
                                    </div>
                                );
                            }),
                        )}
                    </div>
                </div>

                {/* Petunjuk / Legend */}
                <div className="p-3 bg-slate-900 rounded-b-xl border-t border-slate-700 text-center flex flex-wrap justify-center gap-4 text-[10px] md:text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                        🧰 = Peti Utama
                    </span>
                    <span className="flex items-center gap-1">
                        🧩/🎵/dll = Lokasi Puzzle
                    </span>
                    <span className="flex items-center gap-1 opacity-40 grayscale">
                        🧩 = Selesai
                    </span>
                </div>
            </div>
        </div>
    );
}
