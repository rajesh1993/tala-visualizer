
import React from 'react';
import { TALAS } from '../constants';
import { TalaDefinition } from '../types';

interface ControlsProps {
  tempo: number;
  setTempo: (val: number) => void;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  selectedTalaId: string;
  setSelectedTala: (id: string) => void;
  currentBeatIndex: number;
}

export const Controls: React.FC<ControlsProps> = ({
  tempo,
  setTempo,
  isPlaying,
  setIsPlaying,
  selectedTalaId,
  setSelectedTala,
  currentBeatIndex,
}) => {
  const selectedTala = TALAS.find(t => t.id === selectedTalaId) || TALAS[0];

  return (
    <div className="flex flex-col gap-6 w-full max-w-md bg-gray-900/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 shadow-2xl">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-amber-200 bg-clip-text text-transparent">
          Carnatic Rhythm Assistant
        </h1>
        <p className="text-sm text-gray-400">Master your swaras with precision 3D visuals.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Select Tala
          </label>
          <select
            value={selectedTalaId}
            onChange={(e) => setSelectedTala(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-gray-200"
          >
            {TALAS.map(tala => (
              <option key={tala.id} value={tala.id}>{tala.name}</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Tempo (BPM)
            </label>
            <span className="text-orange-400 font-mono font-bold">{tempo}</span>
          </div>
          <input
            type="range"
            min="40"
            max="240"
            step="1"
            value={tempo}
            onChange={(e) => setTempo(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 py-4">
        {selectedTala.beats.map((beat, idx) => (
          <div
            key={idx}
            className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
              isPlaying && currentBeatIndex === idx
                ? 'bg-orange-500/20 border-orange-500 text-orange-400 scale-105 shadow-[0_0_15px_rgba(249,115,22,0.3)]'
                : 'bg-gray-800 border-gray-700 text-gray-500'
            }`}
          >
            <span className="text-[10px] font-bold">{idx + 1}</span>
            <span className="text-[8px] uppercase">{beat.action}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex-1 py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
            isPlaying
              ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-900/20'
              : 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-900/20'
          }`}
        >
          {isPlaying ? (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              STOP
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              START
            </>
          )}
        </button>
      </div>

      <div className="text-[10px] text-gray-600 border-t border-gray-800 pt-4 leading-relaxed italic">
        {selectedTala.description}
      </div>
    </div>
  );
};
