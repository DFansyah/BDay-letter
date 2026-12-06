"use client";
import React, { useState, useEffect } from "react";
import { Mail, Sparkles, Map } from "lucide-react";
import AnalogStick from "./AnalogStick";
import {
    MAP_SIZE,
    SOLID_TILES,
    MAPS_DICTIONARY,
    WORLD_GRID,
} from "../constants/maps";
import { sfx } from "../utils/audio";

export default function GameWorldMultiMap({
    currentZone,
    setCurrentZone,
    playerPos,
    setPlayerPos,
    keys,
    totalCollected,
    hasMasterKey,
    onInteractLocation,
    onInteractChest,
    onOpenLetter,
}) {
    const [nearObject, setNearObject] = useState(null);

    const activeLayout = MAPS_DICTIONARY[currentZone];
    const chestPos = { x: 5, y: 1 }; // Peti utama selalu ada di "town" pada koordinat (5,1)

    // Mencari posisi zona aktif di dalam Grid Dunia (3x4)
    const getZoneGridPos = (zoneName) => {
        for (let r = 0; r < WORLD_GRID.length; r++) {
            for (let c = 0; c < WORLD_GRID[r].length; c++) {
                if (WORLD_GRID[r][c] === zoneName) return { r, c };
            }
        }
        return { r: 1, c: 1 }; // Default ke 'town' jika tidak ketemu
    };

    // Logika Pergerakan & Transisi Zona
    const movePlayer = (dx, dy) => {
        setPlayerPos((prev) => {
            const targetX = prev.x + dx;
            const targetY = prev.y + dy;

            const gridPos = getZoneGridPos(currentZone);

            // --- Transisi ke Kiri (Barat) ---
            if (targetX < 0) {
                if (gridPos.c > 0) {
                    sfx.step();
                    setCurrentZone(WORLD_GRID[gridPos.r][gridPos.c - 1]);
                    return { x: MAP_SIZE.width - 1, y: prev.y };
                }
                sfx.error(); // Ujung dunia
                return prev;
            }

            // --- Transisi ke Kanan (Timur) ---
            if (targetX >= MAP_SIZE.width) {
                if (gridPos.c < WORLD_GRID[0].length - 1) {
                    sfx.step();
                    setCurrentZone(WORLD_GRID[gridPos.r][gridPos.c + 1]);
                    return { x: 0, y: prev.y };
                }
                sfx.error();
                return prev;
            }

            // --- Transisi ke Bawah (Selatan) ---
            if (targetY >= MAP_SIZE.height) {
                if (gridPos.r < WORLD_GRID.length - 1) {
                    sfx.step();
                    setCurrentZone(WORLD_GRID[gridPos.r + 1][gridPos.c]);
                    return { x: prev.x, y: 0 };
                }
                sfx.error();
                return prev;
            }

            // --- Transisi ke Atas (Utara) ---
            if (targetY < 0) {
                if (gridPos.r > 0) {
                    sfx.step();
                    setCurrentZone(WORLD_GRID[gridPos.r - 1][gridPos.c]);
                    return { x: prev.x, y: MAP_SIZE.height - 1 };
                }
                sfx.error();
                return prev;
            }

            // Cek Rintangan / Collision
            const targetTile = activeLayout[targetY][targetX];
            if (SOLID_TILES.includes(targetTile)) {
                sfx.error(); // Nabrak pohon, batu, air
                return prev;
            }

            sfx.step(); // Langkah sukses
            return { x: targetX, y: targetY };
        });
    };

    // Listener Input Keyboard (Desktop)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "ArrowUp" || e.key === "w" || e.key === "W")
                movePlayer(0, -1);
            if (e.key === "ArrowDown" || e.key === "s" || e.key === "S")
                movePlayer(0, 1);
            if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A")
                movePlayer(-1, 0);
            if (e.key === "ArrowRight" || e.key === "d" || e.key === "D")
                movePlayer(1, 0);
            if (e.key === "e" || e.key === "E" || e.key === " ") {
                handleInteract();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [playerPos, currentZone, nearObject]);

    // Deteksi Pendekatan dengan Objek Interaktif (Puzzle / Peti)
    useEffect(() => {
        const locMatch = keys.find(
            (k) =>
                k.zone === currentZone &&
                k.x === playerPos.x &&
                k.y === playerPos.y,
        );
        if (locMatch) {
            setNearObject({ type: "location", data: locMatch });
            return;
        }

        if (
            currentZone === "town" &&
            playerPos.x === chestPos.x &&
            playerPos.y === chestPos.y
        ) {
            setNearObject({ type: "chest" });
            return;
        }

        setNearObject(null);
    }, [playerPos, currentZone, keys]);

    // Fungsi Interaksi
    const handleInteract = () => {
        if (!nearObject) return;

        sfx.interact(); // Bunyi klik UI

        if (nearObject.type === "location") {
            if (!nearObject.data.isUnlocked) {
                onInteractLocation(nearObject.data);
            } else {
                alert("Kamu sudah menyelesaikan tantangan di tempat ini!");
            }
        } else if (nearObject.type === "chest") {
            if (totalCollected === 5) {
                onInteractChest();
            } else {
                alert(
                    `Peti ini terkunci rapat. Kamu butuh 5 Kunci Wilayah! (${totalCollected}/5)`,
                );
            }
        }
    };

    // Renderer Visual untuk Setiap Jenis Tile
    const renderTileVisual = (tileType) => {
        switch (tileType) {
            case "T":
                return <span className="text-emerald-400">🌲</span>;
            case "W":
                return <span className="text-blue-400 animate-pulse">🌊</span>;
            case "R":
                return <span className="text-slate-400">⛰️</span>;
            case "I":
                return (
                    <div className="w-full h-full bg-cyan-100/60 rounded-sm" />
                ); // Es
            case "S":
                return (
                    <div className="w-full h-full bg-yellow-600/40 rounded-sm" />
                ); // Pasir
            case "F":
                return <span className="text-pink-400">🌸</span>;
            case "P":
                return (
                    <div className="w-full h-full bg-amber-950/40 rounded-sm" />
                );
            case "G":
            default:
                return (
                    <div className="w-1.5 h-1.5 bg-emerald-700/30 rounded-full" />
                );
        }
    };

    // Menentukan warna background grid berdasarkan cuaca/zona aktif
    const getBackgroundColor = () => {
        if (["snow", "mountain"].includes(currentZone)) return "bg-cyan-950/40";
        if (["desert", "beach"].includes(currentZone))
            return "bg-orange-950/40";
        if (["swamp", "cave"].includes(currentZone)) return "bg-purple-950/40";
        return "bg-emerald-900/50"; // Default Hutan / Padang Rumput
    };

    return (
        <div className="w-full flex flex-col items-center gap-3 relative">
            {/* Floating Tag Zona Terkini */}
            <div className="absolute -top-10 z-20 bg-amber-500 text-slate-950 px-4 py-1.5 rounded-full font-bold text-xs shadow-lg flex items-center gap-2 border-2 border-white">
                <span className="uppercase">{currentZone}</span>
            </div>

            {/* Tombol Terbuka jika sudah mendapatkan Master Key */}
            {hasMasterKey && (
                <button
                    onClick={onOpenLetter}
                    className="w-full py-3 bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-bold text-sm md:text-base rounded-xl shadow-lg border-2 border-white/20 animate-bounce flex items-center justify-center gap-2"
                >
                    <Mail className="w-5 h-5" /> Buka Surat Rahasia 💌
                </button>
            )}

            {/* Kontainer Utama Grid Map */}
            <div className="w-full max-w-full overflow-auto bg-slate-950 p-2 md:p-4 rounded-2xl border-4 border-amber-800 shadow-2xl flex justify-center">
                <div
                    className={`grid gap-0.5 md:gap-1 p-1 rounded-xl transition-colors duration-500 ${getBackgroundColor()}`}
                    style={{
                        gridTemplateColumns: `repeat(${MAP_SIZE.width}, minmax(0, 1fr))`,
                    }}
                >
                    {activeLayout.map((row, y) =>
                        row.map((tile, x) => {
                            const isPlayer =
                                playerPos.x === x && playerPos.y === y;
                            const isChest =
                                currentZone === "town" &&
                                chestPos.x === x &&
                                chestPos.y === y;

                            // Cek apakah ada puzzle/kunci di kordinat ini
                            const loc = keys.find(
                                (k) =>
                                    k.zone === currentZone &&
                                    k.x === x &&
                                    k.y === y,
                            );

                            // Pewarnaan dasar tiap kotak grid
                            let tileBgClass = "bg-slate-800/30";
                            if (tile === "W") tileBgClass = "bg-blue-900/60";
                            if (tile === "P") tileBgClass = "bg-amber-950/60";
                            if (tile === "T") tileBgClass = "bg-emerald-950/80";
                            if (tile === "S") tileBgClass = "bg-orange-950/40";
                            if (tile === "I") tileBgClass = "bg-cyan-900/40";
                            if (tile === "R") tileBgClass = "bg-slate-700/60";

                            return (
                                <div
                                    key={`${x}-${y}`}
                                    className={`w-7 h-7 md:w-12 md:h-12 rounded flex items-center justify-center text-sm md:text-xl transition-all duration-150 relative ${tileBgClass}`}
                                >
                                    {/* Visual Background */}
                                    {renderTileVisual(tile)}

                                    {/* Peti Utama */}
                                    {isChest && (
                                        <span
                                            className={`absolute inset-0 flex items-center justify-center ${totalCollected === 5 ? "animate-bounce" : "opacity-80"}`}
                                        >
                                            🧰
                                        </span>
                                    )}

                                    {/* Kunci / Mini Game */}
                                    {loc && (
                                        <span
                                            className={`absolute inset-0 flex items-center justify-center ${loc.isUnlocked ? "opacity-30 grayscale" : "animate-bounce"}`}
                                        >
                                            {loc.icon}
                                        </span>
                                    )}

                                    {/* Karakter Pemain */}
                                    {isPlayer && (
                                        <span className="absolute inset-0 flex items-center justify-center text-lg md:text-2xl z-10">
                                            👨‍🌾
                                        </span>
                                    )}
                                </div>
                            );
                        }),
                    )}
                </div>
            </div>

            {/* Kontroler Analog & Tombol Aksi (Untuk Mobile) */}
            <div className="w-full flex justify-between items-center px-2 pt-1">
                <AnalogStick onMove={movePlayer} />

                <div className="flex flex-col items-center">
                    {nearObject ? (
                        <button
                            onClick={handleInteract}
                            className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-tr from-amber-500 to-yellow-400 active:scale-95 text-slate-950 font-extrabold rounded-full border-4 border-white shadow-2xl flex flex-col items-center justify-center animate-bounce cursor-pointer"
                        >
                            <Sparkles className="w-6 h-6 md:w-8 md:h-8" />
                            <span className="text-xs md:text-sm font-bold">
                                INTERAK
                            </span>
                        </button>
                    ) : (
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-slate-800/30 border-2 border-dashed border-slate-700 rounded-full flex items-center justify-center text-slate-600 text-xs text-center p-2">
                            Mendekat ke Objek
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
