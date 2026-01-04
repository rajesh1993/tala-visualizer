
import React, { useState } from 'react';
import { TALAS } from '../constants';
import { SoundSettings, TalaAction } from '../types';

interface ControlsProps {
  tempo: number;
  setTempo: (val: number) => void;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  selectedTalaId: string;
  setSelectedTala: (id: string) => void;
  currentBeatIndex: number;
  soundSettings: SoundSettings;
  setSoundSettings: (settings: SoundSettings) => void;
  showLowerHand: boolean;
  setShowLowerHand: (val: boolean) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  tempo,
  setTempo,
  isPlaying,
  setIsPlaying,
  selectedTalaId,
  setSelectedTala,
  currentBeatIndex,
  soundSettings,
  setSoundSettings,
  showLowerHand,
  setShowLowerHand,
}) => {
  const [showSounds, setShowSounds] = useState(false);
  const selectedTala = TALAS.find(t => t.id === selectedTalaId) || TALAS[0];

  const updateSound = (action: TalaAction, key: string, value: any) => {
    setSoundSettings({
      ...soundSettings,
      [action]: { ...soundSettings[action], [key]: value },
    });
  };

  return (
    <div className="flex flex-col gap-5 bg-gray-900/40 backdrop-blur-2xl p-6 rounded-3xl border border-white/10 shadow-2xl max-h-[90vh] overflow-y-auto">
      <div className="space-y-1">
        <h1 className="text-xl font-black tracking-tight text-white uppercase">
          Tala <span className="text-orange-500">Master</span>
        </h1>
        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest">3D Audio-Visual Assistant</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-tighter text-gray-400 mb-2">
            Selected Cycle
          </label>
          <select
            value={selectedTalaId}
            onChange={(e) => setSelectedTala(e.target.value)}
            className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm font-semibold text-gray-200 cursor-pointer"
          >
            {TALAS.map(tala => (
              <option key={tala.id} value={tala.id} className="bg-gray-900">{tala.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
          <label className="text-[10px] font-bold uppercase tracking-tighter text-gray-400">
            Show Lower Hand
          </label>
          <button
            onClick={() => setShowLowerHand(!showLowerHand)}
            className={`w-10 h-5 rounded-full transition-colors relative ${showLowerHand ? 'bg-orange-500' : 'bg-gray-700'}`}
          >
            <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${showLowerHand ? 'translate-x-5' : ''}`} />
          </button>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-[10px] font-bold uppercase tracking-tighter text-gray-400">
              Tempo
            </label>
            <span className="text-lg font-black text-orange-500">{tempo}<span className="text-[10px] text-gray-600 ml-1">BPM</span></span>
          </div>
          <input
            type="range"
            min="30"
            max="180"
            step="1"
            value={tempo}
            onChange={(e) => setTempo(parseInt(e.target.value))}
            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
        {selectedTala.beats.map((beat, idx) => (
          <div
            key={idx}
            className={`flex flex-col items-center justify-center w-8 h-8 rounded-lg border transition-all duration-100 ${
              isPlaying && currentBeatIndex === idx
                ? 'bg-orange-500 border-orange-400 text-white scale-110 shadow-[0_0_15px_rgba(249,115,22,0.5)]'
                : 'bg-white/5 border-white/5 text-gray-600'
            }`}
          >
            <span className="text-[10px] font-bold">{beat.label === '·' ? '' : beat.label}</span>
            <span className="text-[6px] opacity-60 font-black">{beat.action[0]}</span>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <button
          onClick={() => setShowSounds(!showSounds)}
          className="w-full py-2 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors flex justify-between items-center"
        >
          <span>Sound Settings</span>
          <span>{showSounds ? '▲' : '▼'}</span>
        </button>

        {showSounds && (
          <div className="p-4 bg-black/40 rounded-2xl border border-white/5 space-y-4 animate-in fade-in slide-in-from-top-2">
            {(['CLAP', 'PINKY', 'WAVE'] as TalaAction[]).map((action) => (
              <div key={action} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black text-gray-500 uppercase">{action}</label>
                  <select 
                    value={soundSettings[action].waveType}
                    onChange={(e) => updateSound(action, 'waveType', e.target.value)}
                    className="bg-transparent text-[9px] font-bold text-orange-500 outline-none"
                  >
                    <option value="sine">Sine</option>
                    <option value="square">Square</option>
                    <option value="sawtooth">Saw</option>
                    <option value="triangle">Tri</option>
                  </select>
                </div>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="10"
                  value={soundSettings[action].frequency}
                  onChange={(e) => {
                    const freq = parseInt(e.target.value);
                    if (action === 'PINKY') {
                      ['PINKY', 'RING', 'MIDDLE', 'INDEX'].forEach(a => updateSound(a as TalaAction, 'frequency', freq));
                    } else {
                      updateSound(action, 'frequency', freq);
                    }
                  }}
                  className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
                <div className="flex justify-between text-[8px] text-gray-600 font-bold uppercase">
                  <span>Pitch</span>
                  <span>{soundSettings[action].frequency}Hz</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => setIsPlaying(!isPlaying)}
        className={`w-full py-4 rounded-2xl font-black text-xs tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 ${
          isPlaying
            ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20'
            : 'bg-white text-black hover:bg-gray-100'
        }`}
      >
        {isPlaying ? 'STOP RHYTHM' : 'START RHYTHM'}
      </button>

      <div className="text-[9px] text-gray-500 italic text-center font-medium opacity-60">
        {selectedTala.description}
      </div>
    </div>
  );
};
