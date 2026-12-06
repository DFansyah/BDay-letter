"use client";

import React, { useState, useEffect } from "react";
import { Key, Lock, Volume2, VolumeX, Map } from "lucide-react";
import GameWorldMultiMap from "../components/GameWorld";
import MiniGameContainer from "../components/MiniGames";
import {
  IntroStory,
  MasterChestView,
  BirthdayLetterView,
} from "../components/StoryViews";
import FlowerAnimationView from "../components/FlowerAnimationView";
import WorldMapModal from "../components/WorldMapModal";
import { MAPS_DICTIONARY, MAP_SIZE, SOLID_TILES } from "../constants/maps";
import { toggleBGM, sfx } from "../utils/audio";

export default function BirthdayGame() {
  const [stage, setStage] = useState("intro"); // 'intro' | 'world' | 'minigame' | 'master_chest' | 'letter' | 'flower'
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [activeLocation, setActiveLocation] = useState(null);
  const [hasMasterKey, setHasMasterKey] = useState(false);
  const [bgMusic, setBgMusic] = useState(false);

  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [currentZone, setCurrentZone] = useState("town");
  const [playerPos, setPlayerPos] = useState({ x: 5, y: 4 });

  const [keys, setKeys] = useState([]);
  const [keysGenerated, setKeysGenerated] = useState(false);

  const handleMusicToggle = () => {
    const newState = !bgMusic;
    setBgMusic(newState);
    toggleBGM(newState);
  };

  useEffect(() => {
    return () => {
      toggleBGM(false);
    };
  }, []);

  useEffect(() => {
    if (keysGenerated) return;

    const availableZones = Object.keys(MAPS_DICTIONARY).filter(
      (z) => z !== "town",
    );
    const shuffledZones = availableZones
      .sort(() => 0.5 - Math.random())
      .slice(0, 5);

    const puzzleData = [
      {
        id: 1,
        name: "Teka-teki Angka",
        description: "Pecahkan logika angka yang tersembunyi!",
        icon: "🧩",
        gameType: "quiz",
      },
      {
        id: 2,
        name: "Ujian Ingatan",
        description: "Samakan kartu-kartu pasangan rahasia!",
        icon: "🃏",
        gameType: "memory",
      },
      {
        id: 3,
        name: "Nada Harmoni",
        description: "Ikuti urutan nada musik yang benar!",
        icon: "🎵",
        gameType: "rhythm",
      },
      {
        id: 4,
        name: "Buku Kenangan",
        description: "Jawab trivia tentang hari spesial ini!",
        icon: "📖",
        gameType: "trivia",
      },
      {
        id: 5,
        name: "Jalur Labirin",
        description: "Temukan jalan keluar di kotak labirin!",
        icon: "🧭",
        gameType: "maze",
      },
    ];

    const generatedKeys = shuffledZones.map((zone, idx) => {
      const layout = MAPS_DICTIONARY[zone];
      let rx, ry;
      let valid = false;

      while (!valid) {
        rx = Math.floor(Math.random() * (MAP_SIZE.width - 4)) + 2;
        ry = Math.floor(Math.random() * (MAP_SIZE.height - 4)) + 2;
        const tile = layout[ry][rx];
        if (!SOLID_TILES.includes(tile)) valid = true;
      }

      return {
        ...puzzleData[idx],
        isUnlocked: false,
        zone: zone,
        x: rx,
        y: ry,
      };
    });

    setKeys(generatedKeys);
    setKeysGenerated(true);
  }, [keysGenerated]);

  const totalCollected = keys.filter((k) => k.isUnlocked).length;

  const introDialogues = [
    "Selamat datang di Dunia Petualangan yang Luas! Hari ini amat spesial...",
    "Surat Ulang Tahun rahasiamu dikunci rapat di Peti Utama di TOWN (Pusat Desa).",
    "Ada 12 Wilayah Berbeda (Gunung salju, Gurun, Goa, Pantai, dll).",
    "5 Kunci Wilayah telah disebar secara ACAK di berbagai tempat di dunia ini!",
    "Tekan ikon Speaker/Musik di pojok kanan atas untuk memutar BGM Retro!",
  ];

  const unlockKey = (id) => {
    sfx.success();
    setKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, isUnlocked: true } : k)),
    );
    setStage("world");
    setActiveLocation(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-pixel flex flex-col justify-between p-2 md:p-6 select-none overflow-hidden relative">
      <WorldMapModal
        isOpen={isMapModalOpen}
        onClose={() => {
          sfx.interact();
          setIsMapModalOpen(false);
        }}
        currentZone={currentZone}
        keys={keys}
      />

      <header className="max-w-4xl mx-auto w-full bg-slate-900/90 border-2 md:border-4 border-amber-600 rounded-xl p-3 shadow-lg flex justify-between items-center gap-2 z-10">
        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
          <div className="bg-amber-500 px-2 py-1 rounded text-slate-950 font-bold text-[10px] md:text-sm whitespace-nowrap">
            Open World B-Day
          </div>

          {stage === "world" && (
            <button
              onClick={() => {
                sfx.interact();
                setIsMapModalOpen(true);
              }}
              className="text-[10px] md:text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 font-bold flex items-center justify-center gap-1 px-2 py-1 rounded border border-amber-200 transition active:scale-95"
            >
              BUKA PETA
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            <Key className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-xs md:text-sm font-bold">
              {totalCollected}/5
            </span>
          </div>
          <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded border border-slate-800 hidden sm:flex">
            <Lock
              className={`w-4 h-4 ${hasMasterKey ? "text-emerald-400" : "text-slate-500"}`}
            />
            <span className="text-xs md:text-sm font-bold">
              {hasMasterKey ? "Master Key" : "LOCKED"}
            </span>
          </div>

          <button
            onClick={handleMusicToggle}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-amber-300 transition active:scale-95"
          >
            {bgMusic ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto w-full my-3 flex-1 flex flex-col justify-center items-center relative">
        {stage === "intro" && (
          <IntroStory
            dialogues={introDialogues}
            index={dialogueIndex}
            setIndex={(idx) => {
              sfx.interact();
              setDialogueIndex(idx);
            }}
            onComplete={() => {
              sfx.success();
              setStage("world");
            }}
          />
        )}

        {stage === "world" && (
          <GameWorldMultiMap
            currentZone={currentZone}
            setCurrentZone={setCurrentZone}
            playerPos={playerPos}
            setPlayerPos={setPlayerPos}
            keys={keys}
            totalCollected={totalCollected}
            hasMasterKey={hasMasterKey}
            onInteractLocation={(loc) => {
              sfx.interact();
              setActiveLocation(loc);
              setStage("minigame");
            }}
            onInteractChest={() => {
              if (totalCollected === 5) sfx.chestOpen();
              else sfx.error();
              setStage("master_chest");
            }}
            onOpenLetter={() => {
              sfx.success();
              setStage("letter");
            }}
          />
        )}

        {stage === "minigame" && activeLocation && (
          <MiniGameContainer
            location={activeLocation}
            onSuccess={() => unlockKey(activeLocation.id)}
            onBack={() => {
              sfx.interact();
              setStage("world");
            }}
          />
        )}

        {stage === "master_chest" && (
          <MasterChestView
            totalCollected={totalCollected}
            onClaimMasterKey={() => {
              sfx.success();
              setHasMasterKey(true);
              setStage("world");
            }}
            onBack={() => {
              sfx.interact();
              setStage("world");
            }}
          />
        )}

        {stage === "letter" && (
          <BirthdayLetterView onViewFlower={() => setStage("flower")} />
        )}

        {stage === "flower" && (
          <FlowerAnimationView onBackToLetter={() => setStage("letter")} />
        )}
      </main>

      <footer className="max-w-4xl mx-auto w-full text-center text-[10px] md:text-xs text-slate-600 pt-2">
        Game World Size: 12 Area (3x4 Grid) | Puzzle diacak setiap main
      </footer>
    </div>
  );
}
