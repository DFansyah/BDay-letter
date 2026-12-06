"use client";
import React, { useRef, useState } from "react";

export default function AnalogStick({ onMove }) {
    const stickRef = useRef(null);
    const [activeDir, setActiveDir] = useState(null);

    const handleTouch = (e) => {
        if (!stickRef.current) return;
        const rect = stickRef.current.getBoundingClientRect();
        const touch = e.touches[0];
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = touch.clientX - centerX;
        const dy = touch.clientY - centerY;

        if (Math.abs(dx) > Math.abs(dy)) {
            if (dx > 10) {
                onMove(1, 0);
                setActiveDir("RIGHT");
            } else if (dx < -10) {
                onMove(-1, 0);
                setActiveDir("LEFT");
            }
        } else {
            if (dy > 10) {
                onMove(0, 1);
                setActiveDir("DOWN");
            } else if (dy < -10) {
                onMove(0, -1);
                setActiveDir("UP");
            }
        }
    };

    const handleTouchEnd = () => {
        setActiveDir(null);
    };

    return (
        <div className="flex flex-col items-center">
            <div
                ref={stickRef}
                onTouchMove={handleTouch}
                onTouchEnd={handleTouchEnd}
                className="w-28 h-28 md:w-32 md:h-32 bg-slate-900/90 border-4 border-amber-600 rounded-full relative p-2 shadow-2xl flex items-center justify-center touch-none"
            >
                <button
                    onClick={() => onMove(0, -1)}
                    className={`absolute top-1 p-2 rounded-t-lg ${activeDir === "UP" ? "bg-amber-500" : "bg-slate-800"} text-slate-200 text-xs font-bold`}
                >
                    ▲
                </button>
                <button
                    onClick={() => onMove(-1, 0)}
                    className={`absolute left-1 p-2 rounded-l-lg ${activeDir === "LEFT" ? "bg-amber-500" : "bg-slate-800"} text-slate-200 text-xs font-bold`}
                >
                    ◀
                </button>
                <div className="w-8 h-8 bg-amber-500/80 rounded-full border-2 border-white shadow-inner"></div>
                <button
                    onClick={() => onMove(1, 0)}
                    className={`absolute right-1 p-2 rounded-r-lg ${activeDir === "RIGHT" ? "bg-amber-500" : "bg-slate-800"} text-slate-200 text-xs font-bold`}
                >
                    ▶
                </button>
                <button
                    onClick={() => onMove(0, 1)}
                    className={`absolute bottom-1 p-2 rounded-b-lg ${activeDir === "DOWN" ? "bg-amber-500" : "bg-slate-800"} text-slate-200 text-xs font-bold`}
                >
                    ▼
                </button>
            </div>
        </div>
    );
}
