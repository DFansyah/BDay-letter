// utils/audio.js

let audioCtx = null;
let bgmOscillator = null;

const initAudio = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
};

// --- SFX GENERATOR ---
const playTone = (frequency, type, duration, vol = 0.1) => {
    if (!audioCtx) return;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type; // 'square', 'sawtooth', 'triangle', 'sine'
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + duration,
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
};

export const sfx = {
    step: () => {
        initAudio();
        playTone(150, "square", 0.05, 0.02); // Suara langkah kecil
    },
    interact: () => {
        initAudio();
        playTone(400, "square", 0.1, 0.05);
        setTimeout(() => playTone(600, "square", 0.15, 0.05), 100);
    },
    success: () => {
        initAudio();
        playTone(523.25, "square", 0.1, 0.05); // C5
        setTimeout(() => playTone(659.25, "square", 0.1, 0.05), 150); // E5
        setTimeout(() => playTone(783.99, "square", 0.3, 0.05), 300); // G5
    },
    error: () => {
        initAudio();
        playTone(150, "sawtooth", 0.3, 0.05);
    },
    chestOpen: () => {
        initAudio();
        playTone(300, "square", 0.2, 0.05);
        setTimeout(() => playTone(400, "square", 0.2, 0.05), 200);
        setTimeout(() => playTone(500, "square", 0.2, 0.05), 400);
        setTimeout(() => playTone(800, "square", 0.6, 0.08), 600);
    },
};

// --- BGM GENERATOR (Retro Melody) ---
const melody = [
    261.63,
    293.66,
    329.63,
    261.63, // C4, D4, E4, C4
    261.63,
    293.66,
    329.63,
    261.63,
    329.63,
    349.23,
    392.0,
    0, // E4, F4, G4, (rest)
    329.63,
    349.23,
    392.0,
    0,
];

let isPlayingBGM = false;
let noteIndex = 0;
let nextNoteTime = 0;
let bgmTimer = null;

const playBGMStep = () => {
    if (!isPlayingBGM || !audioCtx) return;

    while (nextNoteTime < audioCtx.currentTime + 0.1) {
        const freq = melody[noteIndex % melody.length];
        if (freq > 0) {
            playTone(freq, "triangle", 0.2, 0.03); // Volume sangat pelan (0.03)
        }

        // Kecepatan tempo (0.3 detik per nada)
        nextNoteTime += 0.3;
        noteIndex++;
    }
    bgmTimer = requestAnimationFrame(playBGMStep);
};

export const toggleBGM = (play) => {
    initAudio();
    if (play) {
        if (!isPlayingBGM) {
            isPlayingBGM = true;
            nextNoteTime = audioCtx.currentTime + 0.05;
            playBGMStep();
        }
    } else {
        isPlayingBGM = false;
        cancelAnimationFrame(bgmTimer);
    }
};
