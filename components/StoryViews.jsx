"use client";
import React, { useState, useEffect } from "react";
import { Key, Sparkles, Heart, Flower2 } from "lucide-react";
import Confetti from "react-confetti";
import { sfx } from "../utils/audio";

export function IntroStory({ dialogues, index, setIndex, onComplete }) {
  return (
    <div className="w-full max-w-2xl bg-slate-800 border-4 border-amber-600 rounded-2xl p-5 md:p-6 shadow-2xl relative">
      <div className="flex items-center gap-4 mb-4 border-b border-slate-700 pb-3">
        <div className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center text-2xl border-2 border-white shadow">
          👨‍🌾
        </div>
        <div>
          <h3 className="font-bold text-amber-400 text-base md:text-lg">
            Mayor Thomas
          </h3>
          <p className="text-xs text-slate-400">Kepala Desa Mineral Town</p>
        </div>
      </div>

      <div className="min-h-[90px] text-sm md:text-base leading-relaxed text-slate-200">
        "{dialogues[index]}"
      </div>

      <div className="mt-6 flex justify-between items-center">
        <span className="text-xs text-slate-400">
          {index + 1} / {dialogues.length}
        </span>
        {index < dialogues.length - 1 ? (
          <button
            onClick={() => setIndex(index + 1)}
            className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs md:text-sm rounded-lg shadow transition active:scale-95"
          >
            Lanjut ▶
          </button>
        ) : (
          <button
            onClick={onComplete}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm rounded-lg shadow transition animate-bounce active:scale-95"
          >
            Mulai Petualangan 🚀
          </button>
        )}
      </div>
    </div>
  );
}

export function MasterChestView({ totalCollected, onClaimMasterKey, onBack }) {
  return (
    <div className="w-full max-w-md bg-slate-800 border-4 border-amber-600 rounded-2xl p-5 md:p-6 text-center shadow-2xl">
      <span className="text-5xl md:text-6xl block mb-3 animate-bounce">🧰</span>
      <h3 className="text-lg md:text-xl font-bold text-amber-400 mb-2">
        Peti Utama Desa
      </h3>

      <p className="text-xs text-slate-300 mb-5 leading-relaxed">
        Selamat! Kamu mengumpulkan 5 Kunci Wilayah ({totalCollected}/5). <br />
        Gunakan kelima kunci tersebut untuk mengambil **Master Key**!
      </p>

      <div className="flex flex-col gap-2">
        <button
          onClick={onClaimMasterKey}
          className="py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs md:text-sm rounded-xl transition shadow flex items-center justify-center gap-2 active:scale-95"
        >
          <Key className="w-4 h-4" /> Ambil Master Key 🗝️
        </button>
        <button
          onClick={onBack}
          className="py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded-xl transition active:scale-95"
        >
          Kembali ke Peta
        </button>
      </div>
    </div>
  );
}

export function BirthdayLetterView({ onViewFlower }) {
  const [windowDimension, setWindowDimension] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    setWindowDimension({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    const handleResize = () => {
      setWindowDimension({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {windowDimension.width > 0 && (
        <Confetti
          width={windowDimension.width}
          height={windowDimension.height}
          recycle={false}
          numberOfPieces={600}
          gravity={0.2}
          className="fixed inset-0 z-50 pointer-events-none"
        />
      )}

      <div className="w-full max-w-2xl bg-amber-50 border-4 md:border-8 border-amber-800 rounded-3xl p-5 md:p-8 text-slate-900 shadow-2xl relative font-serif z-10 max-h-[82vh] overflow-y-auto">
        <div className="absolute top-3 right-3 border-2 border-dashed border-amber-800 p-1.5 text-center text-[10px] font-mono">
          <Sparkles className="w-4 h-4 mx-auto text-amber-700" />
          15TH B-DAY
        </div>

        <div className="text-center border-b-2 border-amber-200 pb-3 mb-4">
          <h2 className="text-xl md:text-3xl font-bold text-amber-900 font-sans tracking-wide">
            🎉 Happy Birthday Aiss! 🎂
          </h2>
          <p className="text-[10px] md:text-xs text-amber-700 mt-1 italic font-mono">
            Selamat bertambah tua ke-15 ✨
          </p>
        </div>

        <div className="space-y-3 text-xs md:text-base leading-relaxed text-slate-800">
          <p className="font-semibold">
            happy birthday aiss, selamat bertambah tua.
          </p>

          <p>
            semoga ulang tahun ke 15 ini hidupmu lebih beruntung dan lebih baik
            dari sebelumnyaa, sehat sehat terus yaa, yaa ane tau kau suka makan
            manis sama minum es, ane gabakal larang itu selama dalam batas
            wajar, contoh sehari sekali atau 2 hari sekali, jangan sampe kau
            sakit gara gara itu, apalagi pola makan kau kadang ancur, bahkan
            bisa seharian ga makan. lebih care sama diri kau sendiri, klo ada
            waktu free belajar atau olahraga jangan baca <b>Fanfic</b> terus.
          </p>

          <p>
            Kurangin juga tuh naksir sama orang yang namanya <b>TOM</b>, apalagi sama
            <b> TOM yang gapunya hidung</b> itu. Maap juga klo ane suka buat kau jengkel
            atau marah (jail dikit ga apa lah yaa😅). Jangan OVT terus, kau klo
            mikirin skenario terlalu jauh mikirnya, emg bagus sih gitu tapi itu
            too much, ga sejauh itu mikirnya, kurang kurangin juga paranoidnya.
          </p>

          <p>
            I hope you're stay on that character like ais as i know, yang selalu
            mood swimming, selalu mabok dan yang pasti yapper, karna itu bisa
            buat temen temen kau di sekitar bisa melepaskan penat dan langsung
            keluar dari zona serius mereka, tapi klo kau emg butuh cerita, cerita
            aja, ke siapapun itu yang kau percaya. Klo kau cerita tentang
            masalah kau ke ane mungkin ane bisa bantu itu, yaa walaupun kadang slowres
            sih(telat 6jam ga ngaruh kan?). Apapun yang kau lakuin ane pasti
            tetep jadi teman kau, even its you killed some people or maybe
            become cannibal, i'll stay with U.
          </p>

          <p>
            I Hope you like my gift for you. Udah mungkin itu aja yang mau ane
            ucapin. Oh iya klo tuh hadiah belum sampe nih ane kasih bunga secara
            online😅, maap juga klo bunganya kecil atau jelek soalnya ane ga
            bisa design hehe😅
          </p>
        </div>

        <div className="mt-6 pt-3 border-t-2 border-amber-200 flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-1.5 text-rose-600 font-bold text-xs md:text-sm">
            <Heart className="w-5 h-5 fill-current animate-pulse" />
            <span>Happy 15th Birthday, Aiss!</span>
          </div>
          <div className="text-right font-bold text-amber-900 text-xs md:text-sm">
            <p>Dari,</p>
            <p className="text-sm md:text-base">
              yang suka nyelamatin kota karena dia Batman.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-amber-300/70 flex justify-center">
          <button
            onClick={() => {
              sfx.interact();
              onViewFlower();
            }}
            className="px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-500 hover:to-pink-400 text-white font-sans font-bold text-xs md:text-sm rounded-2xl shadow-lg flex items-center gap-2 transition transform hover:-translate-y-0.5 active:scale-95 animate-bounce"
          >
            <Flower2 className="w-5 h-5" /> Lihat Bunga Online-nya 🌸
          </button>
        </div>
      </div>
    </>
  );
}
