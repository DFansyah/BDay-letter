"use client";
import React, { useState, useEffect } from "react";
import { RefreshCw, ShieldAlert, Clock, Footprints } from "lucide-react";
import { sfx } from "../utils/audio";

export default function MiniGameContainer({ location, onSuccess, onBack }) {
  return (
    <div className="w-full max-w-xl bg-slate-800 border-4 border-amber-600 rounded-2xl p-5 md:p-6 shadow-2xl relative">
      <button
        onClick={() => {
          sfx.interact();
          onBack();
        }}
        className="text-xs text-slate-400 hover:text-white mb-3 flex items-center gap-1"
      >
        ← Kembali ke Peta
      </button>

      <div className="border-b border-slate-700 pb-2 mb-4 flex justify-between items-center">
        <div>
          <h3 className="text-lg md:text-xl font-bold text-amber-400 flex items-center gap-2">
            <span>{location.icon}</span> {location.name}
          </h3>
          <p className="text-xs text-slate-400">{location.description}</p>
        </div>
        <span className="bg-rose-950 text-rose-400 border border-rose-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase">
          Hard Mode
        </span>
      </div>

      {location.gameType === "quiz" && <MathQuizGame onSuccess={onSuccess} />}
      {location.gameType === "memory" && (
        <MemoryCardGame onSuccess={onSuccess} />
      )}
      {location.gameType === "rhythm" && <RhythmGame onSuccess={onSuccess} />}
      {location.gameType === "trivia" && <TriviaGame onSuccess={onSuccess} />}
      {location.gameType === "maze" && <MazeGame onSuccess={onSuccess} />}
    </div>
  );
}

/* =========================================================================
   1. HARD MATH & PATTERN LOGIC (3 Nyawa + Soal Acak)
   ========================================================================= */
const MATH_RIDDLES = [
  {
    q: "Pola: 2, 6, 12, 20, 30, ... Angka selanjutnya adalah?",
    a: "42",
    hint: "Selisih tiap angka bertambah +2 (4, 6, 8, 10, ...)",
  },
  {
    q: "Jika 4 kurcaci memanen 4 lobak dalam 4 menit, berapa menit waktu yang dibutuhkan 12 kurcaci untuk memanen 12 lobak?",
    a: "4",
    hint: "Setiap kurcaci butuh waktu tetap untuk 1 lobak.",
  },
  {
    q: "Sebuah kolam teratai luasnya berlipat ganda setiap hari. Jika hari ke-20 kolam penuh 100%, hari ke berapa kolam terisi setengahnya (50%)?",
    a: "19",
    hint: "Mundur satu hari dari kapasitas penuh.",
  },
  {
    q: "Pecahkan kode: 1 = 5, 2 = 25, 3 = 125, 4 = 625, maka 5 = ?",
    a: "1",
    hint: "Lihat persamaan paling awal.",
  },
];

function MathQuizGame({ onSuccess }) {
  const [riddleIndex, setRiddleIndex] = useState(0);
  const [ans, setAns] = useState("");
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    setRiddleIndex(Math.floor(Math.random() * MATH_RIDDLES.length));
  }, []);

  const currentRiddle = MATH_RIDDLES[riddleIndex];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (ans.trim() === currentRiddle.a) {
      onSuccess();
    } else {
      sfx.error();
      const remaining = lives - 1;
      setAns("");
      if (remaining <= 0) {
        setLives(3);
        setRiddleIndex((prev) => (prev + 1) % MATH_RIDDLES.length);
        setFeedback("Nyawa habis! Soal diacak ulang.");
      } else {
        setLives(remaining);
        setFeedback(
          `Salah! Sisa nyawa: ${remaining}. Petunjuk: ${currentRiddle.hint}`,
        );
      }
    }
  };

  return (
    <div className="flex flex-col gap-4 text-center">
      <div className="flex justify-center gap-1 text-sm">
        {Array.from({ length: 3 }).map((_, i) => (
          <span key={i}>{i < lives ? "❤️" : "🖤"}</span>
        ))}
      </div>

      <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700">
        <p className="text-xs md:text-sm text-amber-300 font-bold leading-relaxed">
          "{currentRiddle.q}"
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 max-w-xs mx-auto w-full"
      >
        <input
          type="number"
          value={ans}
          onChange={(e) => {
            setAns(e.target.value);
            setFeedback("");
          }}
          placeholder="Ketik jawaban..."
          className="px-3 py-2 bg-slate-950 border border-slate-700 rounded text-center text-white text-sm focus:border-amber-500 outline-none"
          required
        />
        {feedback && <p className="text-xs text-rose-400">{feedback}</p>}
        <button
          type="submit"
          className="py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-xs md:text-sm transition"
        >
          Verifikasi Jawaban 🔑
        </button>
      </form>
    </div>
  );
}

/* =========================================================================
   2. HARD MEMORY GAME (4x4 Grid, Batas 45 Detik & Maksimal 15 Langkah)
   ========================================================================= */
function MemoryCardGame({ onSuccess }) {
  const symbols = ["🍎", "🌽", "🥚", "🥛", "🍯", "🍄", "🐟", "💎"];
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const MAX_MOVES = 50;

  const initGame = () => {
    const deck = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTimeLeft(45);
  };

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (matched.length === 51) return;
    if (timeLeft <= 0 || moves >= MAX_MOVES) {
      sfx.error();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, moves, matched]);

  const isFailed = (timeLeft <= 0 || moves >= MAX_MOVES) && matched.length < 16;

  const handleCardClick = (idx) => {
    if (
      isFailed ||
      flipped.length === 2 ||
      flipped.includes(idx) ||
      matched.includes(idx)
    )
      return;

    sfx.step();
    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      if (cards[newFlipped[0]] === cards[newFlipped[1]]) {
        sfx.interact();
        setMatched((prev) => {
          const updated = [...prev, ...newFlipped];
          if (updated.length === cards.length) {
            setTimeout(onSuccess, 500);
          }
          return updated;
        });
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex justify-between w-full max-w-xs text-xs bg-slate-900 px-3 py-2 rounded-lg border border-slate-700">
        <span
          className={`flex items-center gap-1 font-bold ${timeLeft <= 10 ? "text-rose-400 animate-pulse" : "text-amber-400"}`}
        >
          <Clock className="w-3.5 h-3.5" /> {timeLeft}s
        </span>
        <span
          className={`flex items-center gap-1 font-bold ${moves >= MAX_MOVES - 3 ? "text-rose-400" : "text-emerald-400"}`}
        >
          <Footprints className="w-3.5 h-3.5" /> Langkah: {moves}/{MAX_MOVES}
        </span>
      </div>

      {isFailed ? (
        <div className="text-center py-6 space-y-3">
          <p className="text-sm text-rose-400 font-bold">
            Waktu atau Batas Langkah Habis!
          </p>
          <button
            onClick={() => {
              sfx.interact();
              initGame();
            }}
            className="px-4 py-2 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1 mx-auto"
          >
            <RefreshCw className="w-4 h-4" /> Ulangi Tantangan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {cards.map((item, idx) => {
            const isFlipped = flipped.includes(idx) || matched.includes(idx);
            return (
              <button
                key={idx}
                onClick={() => handleCardClick(idx)}
                className={`w-12 h-12 md:w-14 md:h-14 text-xl md:text-2xl flex items-center justify-center rounded-lg border-2 transition-all ${
                  isFlipped
                    ? "bg-slate-700 border-amber-400"
                    : "bg-slate-900 border-slate-700 hover:border-amber-500"
                }`}
              >
                {isFlipped ? item : "❓"}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   3. HARD RHYTHM GAME (Simon Says Memory Sequence - 6 Langkah Tanpa Teks)
   ========================================================================= */
function RhythmGame({ onSuccess }) {
  const [sequence, setSequence] = useState([]);
  const [playerSeq, setPlayerSeq] = useState([]);
  const [activePad, setActivePad] = useState(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [statusText, setStatusText] = useState("Perhatikan pola nadanya...");

  const generateAndPlay = () => {
    const newSeq = Array.from(
      { length: 6 },
      () => Math.floor(Math.random() * 4) + 1,
    );
    setSequence(newSeq);
    setPlayerSeq([]);
    playDemo(newSeq);
  };

  const playDemo = async (seqToPlay) => {
    setIsPlayingDemo(true);
    setStatusText("Dengarkan & Hafalkan Nada...");
    await new Promise((r) => setTimeout(r, 600));

    for (let i = 0; i < seqToPlay.length; i++) {
      const pad = seqToPlay[i];
      setActivePad(pad);
      sfx.interact();
      await new Promise((r) => setTimeout(r, 400));
      setActivePad(null);
      await new Promise((r) => setTimeout(r, 200));
    }

    setIsPlayingDemo(false);
    setStatusText("Giliranmu! Ulangi 6 nada tadi.");
  };

  useEffect(() => {
    generateAndPlay();
  }, []);

  const handlePress = (num) => {
    if (isPlayingDemo) return;

    sfx.step();
    setActivePad(num);
    setTimeout(() => setActivePad(null), 150);

    const nextSeq = [...playerSeq, num];
    setPlayerSeq(nextSeq);

    const currentIndex = nextSeq.length - 1;
    if (nextSeq[currentIndex] !== sequence[currentIndex]) {
      sfx.error();
      setStatusText("Nada salah! Pola baru dimainkan...");
      setTimeout(() => generateAndPlay(), 1000);
      return;
    }

    if (nextSeq.length === sequence.length) {
      onSuccess();
    }
  };

  const padColors = {
    1: "border-rose-500 text-rose-400",
    2: "border-emerald-500 text-emerald-400",
    3: "border-cyan-500 text-cyan-400",
    4: "border-amber-500 text-amber-400",
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="bg-slate-900 px-4 py-2 rounded-lg border border-slate-700 w-full max-w-xs">
        <p className="text-xs text-amber-300 font-bold">{statusText}</p>
        <p className="text-[10px] text-slate-400 mt-1">
          Progres: {playerSeq.length} / {sequence.length}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-xs w-full">
        {[1, 2, 3, 4].map((num) => (
          <button
            key={num}
            disabled={isPlayingDemo}
            onClick={() => handlePress(num)}
            className={`py-5 border-2 font-bold rounded-xl text-sm transition-all ${
              activePad === num
                ? "bg-amber-400 text-slate-950 scale-95 border-white shadow-lg"
                : `bg-slate-900 ${padColors[num]} hover:bg-slate-800`
            }`}
          >
            🎵 Nada {num}
          </button>
        ))}
      </div>

      <button
        disabled={isPlayingDemo}
        onClick={() => playDemo(sequence)}
        className="text-xs text-slate-400 hover:text-amber-400 underline disabled:opacity-40"
      >
        Putar Ulang Nada Saat Ini
      </button>
    </div>
  );
}

/* =========================================================================
   4. HARD TRIVIA & CIPHER (3 Ronde Beruntun Tanpa Boleh Salah)
   ========================================================================= */
const CIPHER_QUESTIONS = [
  {
    q: "Sandi Geser (Caesar Cipher +1): Jika K-U-N-C-I menjadi L-V-O-D-J, maka S-U-R-A-T menjadi?",
    options: ["T-V-S-B-U", "R-T-Q-Z-S", "T-U-S-B-U", "U-W-T-C-V"],
    ans: 0,
  },
  {
    q: "Teka-teki Logika: Aku selalu ada di depanmu tapi tak pernah bisa kamu lihat. Apakah aku?",
    options: ["Bayangan", "Masa Depan", "Angin", "Cermin"],
    ans: 1,
  },
  {
    q: "Kode Biner: Berapakah nilai desimal dari angka biner 10101 ?",
    options: ["19", "21", "25", "17"],
    ans: 1,
  },
];

function TriviaGame({ onSuccess }) {
  const [step, setStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const current = CIPHER_QUESTIONS[step];

  const handleAnswer = (idx) => {
    if (idx === current.ans) {
      sfx.interact();
      setErrorMsg("");
      if (step + 1 >= CIPHER_QUESTIONS.length) {
        onSuccess();
      } else {
        setStep(step + 1);
      }
    } else {
      sfx.error();
      setStep(0);
      setErrorMsg("Jawaban salah! Ujian diulang dari tahap 1.");
    }
  };

  return (
    <div className="flex flex-col gap-3 text-center">
      <div className="flex justify-between items-center text-xs text-slate-400 bg-slate-900 px-3 py-1.5 rounded border border-slate-700">
        <span>
          Tahap Ujian: {step + 1} / {CIPHER_QUESTIONS.length}
        </span>
        <span className="text-rose-400 font-bold">1x Salah = Reset</span>
      </div>

      <p className="text-xs md:text-sm text-slate-200 bg-slate-900/60 p-3 rounded-lg border border-slate-700 leading-relaxed">
        {current.q}
      </p>

      {errorMsg && (
        <p className="text-xs text-rose-400 font-bold flex items-center justify-center gap-1">
          <ShieldAlert className="w-4 h-4" /> {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md mx-auto w-full">
        {current.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(idx)}
            className="py-2.5 px-3 bg-slate-900 hover:bg-amber-600/30 border border-slate-700 hover:border-amber-400 rounded text-xs font-semibold text-slate-200 transition"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   5. HARD MAZE GAME (6x6 Grid, Dinding, Jebakan Reset & Fog of War)
   ========================================================================= */
// 0 = Jalan, 1 = Dinding, 2 = Jebakan Reset ke Awal
const MAZE_LAYOUT = [
  [0, 0, 1, 0, 0, 0],
  [1, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 2],
  [0, 1, 0, 2, 0, 1],
  [0, 2, 0, 1, 2, 1],
  [1, 1, 0, 0, 0, 0],
];

function MazeGame({ onSuccess }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [trapAlert, setTrapAlert] = useState(false);
  const target = { x: 5, y: 5 };

  const move = (dx, dy) => {
    const newX = pos.x + dx;
    const newY = pos.y + dy;

    if (newX < 0 || newX > 5 || newY < 0 || newY > 5) {
      sfx.error();
      return;
    }

    const cell = MAZE_LAYOUT[newY][newX];

    // Dinding
    if (cell === 1) {
      sfx.error();
      return;
    }

    // Jebakan
    if (cell === 2) {
      sfx.error();
      setTrapAlert(true);
      setPos({ x: 0, y: 0 });
      setTimeout(() => setTrapAlert(false), 1200);
      return;
    }

    sfx.step();
    setPos({ x: newX, y: newY });

    if (newX === target.x && newY === target.y) {
      onSuccess();
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs text-slate-300 text-center">
        Labirin Gelap (6x6): Hindari dinding & jebakan tersembunyi untuk
        mencapai 🔑!
      </p>

      {trapAlert && (
        <span className="text-xs bg-rose-950 text-rose-400 border border-rose-600 px-3 py-1 rounded animate-bounce">
          💥 Terkena Jebakan! Kembali ke titik awal.
        </span>
      )}

      <div className="grid grid-cols-6 gap-1 bg-slate-950 p-2.5 rounded-xl border-2 border-slate-700">
        {MAZE_LAYOUT.map((row, y) =>
          row.map((cell, x) => {
            const isPlayer = pos.x === x && pos.y === y;
            const isTarget = target.x === x && target.y === y;
            // Fog of war: Hanya terlihat dalam radius 1 kotak dari pemain atau titik target
            const distance = Math.abs(pos.x - x) + Math.abs(pos.y - y);
            const isVisible = distance <= 1 || isTarget;

            return (
              <div
                key={`${x}-${y}`}
                className={`w-9 h-9 md:w-11 md:h-11 rounded flex items-center justify-center text-base transition-colors ${
                  !isVisible
                    ? "bg-black border border-slate-900"
                    : cell === 1
                      ? "bg-slate-700 border border-slate-600"
                      : "bg-slate-900 border border-slate-800"
                }`}
              >
                {!isVisible
                  ? ""
                  : isPlayer
                    ? "🏃"
                    : isTarget
                      ? "🔑"
                      : cell === 1
                        ? "🧱"
                        : ""}
              </div>
            );
          }),
        )}
      </div>

      <div className="flex flex-col items-center gap-1 mt-1">
        <button
          onClick={() => move(0, -1)}
          className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs font-bold"
        >
          ▲
        </button>
        <div className="flex gap-3">
          <button
            onClick={() => move(-1, 0)}
            className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs font-bold"
          >
            ◀
          </button>
          <button
            onClick={() => move(1, 0)}
            className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs font-bold"
          >
            ▶
          </button>
        </div>
        <button
          onClick={() => move(0, 1)}
          className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs font-bold"
        >
          ▼
        </button>
      </div>
    </div>
  );
}
