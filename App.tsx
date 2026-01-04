
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Text } from '@react-three/drei';
import { Hand } from './components/Hand';
import { Controls } from './components/Controls';
import { TALAS, INITIAL_BPM } from './constants';
import { GoogleGenAI } from '@google/genai';
import { SoundSettings, TalaAction } from './types';

// Enhanced Audio Synthesis for Metronome
class MetronomeAudio {
  private ctx: AudioContext | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  play(action: TalaAction, settings: SoundSettings) {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const config = settings[action];
    const osc = this.ctx.createOscillator();
    const envelope = this.ctx.createGain();

    osc.type = config.waveType;
    osc.frequency.setValueAtTime(config.frequency, this.ctx.currentTime);
    
    osc.frequency.exponentialRampToValueAtTime(config.frequency * 0.5, this.ctx.currentTime + 0.1);

    envelope.gain.setValueAtTime(config.volume, this.ctx.currentTime);
    envelope.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);

    osc.connect(envelope);
    envelope.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }
}

const audio = new MetronomeAudio();

const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  CLAP: { frequency: 880, waveType: 'square', volume: 0.3 },
  PINKY: { frequency: 440, waveType: 'sine', volume: 0.2 },
  RING: { frequency: 440, waveType: 'sine', volume: 0.2 },
  MIDDLE: { frequency: 440, waveType: 'sine', volume: 0.2 },
  INDEX: { frequency: 440, waveType: 'sine', volume: 0.2 },
  WAVE: { frequency: 330, waveType: 'triangle', volume: 0.15 },
};

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempo, setTempo] = useState(INITIAL_BPM);
  const [selectedTalaId, setSelectedTalaId] = useState(TALAS[0].id);
  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(DEFAULT_SOUND_SETTINGS);
  const [showLowerHand, setShowLowerHand] = useState(true);

  const timerRef = useRef<any>(null);
  const selectedTala = TALAS.find(t => t.id === selectedTalaId) || TALAS[0];

  const fetchInsight = useCallback(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Brief Carnatic tip/fact for ${selectedTala.name} (<20 words).`,
      });
      setAiInsight(response.text || null);
    } catch (err) {
      console.error('AI insight failed', err);
    }
  }, [selectedTala.name]);

  useEffect(() => {
    fetchInsight();
  }, [selectedTalaId, fetchInsight]);

  useEffect(() => {
    if (isPlaying) {
      audio.init();
      const msPerBeat = 60000 / tempo;
      
      timerRef.current = setInterval(() => {
        setCurrentBeatIndex(prev => {
          const next = (prev + 1) % selectedTala.beats.length;
          const nextBeat = selectedTala.beats[next];
          audio.play(nextBeat.action, soundSettings);
          return next;
        });
      }, msPerBeat);

      const firstBeat = selectedTala.beats[currentBeatIndex];
      audio.play(firstBeat.action, soundSettings);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCurrentBeatIndex(0);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, tempo, selectedTala, soundSettings]);

  const currentAction = selectedTala.beats[currentBeatIndex].action;

  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col md:flex-row bg-slate-950">
      <div className="flex-1 relative order-2 md:order-1 h-1/2 md:h-full">
        <Canvas camera={{ position: [0, 0.5, 4.5], fov: 40 }}>
          <color attach="background" args={['#020617']} />
          <Environment preset="night" />
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1} />
          
          <Hand 
            currentAction={isPlaying ? currentAction : null} 
            isActive={isPlaying} 
            showLowerHand={showLowerHand}
            currentBeatIndex={currentBeatIndex}
            tempo={tempo}
          />

          <ContactShadows position={[0, -1.2, 0]} opacity={0.6} scale={8} blur={2} />

          <OrbitControls enablePan={false} minDistance={2.5} maxDistance={6} />

          {isPlaying && (
            <Text
              position={[0, 2.5, 0]}
              fontSize={0.4}
              color={currentAction === 'CLAP' ? "#fbbf24" : "white"}
              anchorX="center"
              anchorY="middle"
              font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
            >
              {selectedTala.beats[currentBeatIndex].label}
            </Text>
          )}
        </Canvas>

        {aiInsight && (
          <div className="absolute bottom-6 left-6 right-6 md:right-auto md:w-80 bg-slate-900/60 backdrop-blur-xl border border-white/5 p-4 rounded-2xl shadow-2xl flex gap-3 items-center">
            <p className="text-[11px] text-slate-300 italic leading-snug">"{aiInsight}"</p>
          </div>
        )}
      </div>

      <div className="z-10 order-1 md:order-2 p-4 md:p-8 flex items-center justify-center pointer-events-none md:pointer-events-auto overflow-y-auto">
        <div className="pointer-events-auto w-full max-w-sm">
          <Controls
            tempo={tempo}
            setTempo={setTempo}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            selectedTalaId={selectedTalaId}
            setSelectedTala={setSelectedTalaId}
            currentBeatIndex={currentBeatIndex}
            soundSettings={soundSettings}
            setSoundSettings={setSoundSettings}
            showLowerHand={showLowerHand}
            setShowLowerHand={setShowLowerHand}
          />
        </div>
      </div>
    </div>
  );
};

export default App;
