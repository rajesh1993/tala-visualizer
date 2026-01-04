
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Text } from '@react-three/drei';
import { Hand } from './components/Hand';
import { Controls } from './components/Controls';
import { TALAS, INITIAL_BPM } from './constants';
import { GoogleGenAI } from '@google/genai';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempo, setTempo] = useState(INITIAL_BPM);
  const [selectedTalaId, setSelectedTalaId] = useState(TALAS[0].id);
  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  // Using 'any' to avoid NodeJS namespace issues in browser environment for timer references
  const timerRef = useRef<any>(null);
  const selectedTala = TALAS.find(t => t.id === selectedTalaId) || TALAS[0];

  // AI Insight Fetching using Gemini API
  const fetchInsight = useCallback(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Give me a very brief, one-sentence interesting fact or tip for playing Carnatic music in ${selectedTala.name}. Keep it strictly under 20 words.`,
      });
      setAiInsight(response.text || null);
    } catch (err) {
      console.error('Failed to fetch AI insight', err);
    }
  }, [selectedTala.name]);

  useEffect(() => {
    fetchInsight();
  }, [selectedTalaId, fetchInsight]);

  // Rhythm Logic
  useEffect(() => {
    if (isPlaying) {
      const msPerBeat = 60000 / tempo;
      timerRef.current = setInterval(() => {
        setCurrentBeatIndex(prev => (prev + 1) % selectedTala.beats.length);
      }, msPerBeat);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCurrentBeatIndex(0);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, tempo, selectedTala]);

  const currentAction = selectedTala.beats[currentBeatIndex].action;

  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col md:flex-row">
      {/* 3D Visualizer Area */}
      <div className="flex-1 relative order-2 md:order-1 h-1/2 md:h-full">
        <Canvas camera={{ position: [0, 1, 5], fov: 45 }}>
          <color attach="background" args={['#020617']} />
          <Environment preset="studio" />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1.5} />
          <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
          
          <Hand 
            currentAction={isPlaying ? currentAction : null} 
            isActive={isPlaying} 
          />

          <ContactShadows 
            position={[0, -1, 0]} 
            opacity={0.4} 
            scale={10} 
            blur={2.5} 
            far={4} 
          />

          <OrbitControls 
            enablePan={false} 
            minDistance={3} 
            maxDistance={8} 
            makeDefault 
          />

          {/* Visual Beat Indicator */}
          {isPlaying && (
            <Text
              position={[0, 2.5, 0]}
              fontSize={0.4}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {selectedTala.beats[currentBeatIndex].label}
            </Text>
          )}
        </Canvas>

        {/* AI Insight Badge */}
        {aiInsight && (
          <div className="absolute bottom-6 left-6 right-6 md:right-auto md:w-96 bg-indigo-950/40 backdrop-blur-md border border-indigo-500/30 p-4 rounded-xl shadow-lg flex gap-3 items-center">
            <div className="p-2 bg-indigo-500/20 rounded-full">
              <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <p className="text-xs text-indigo-100 italic leading-tight">"{aiInsight}"</p>
          </div>
        )}
      </div>

      {/* Control Panel Area */}
      <div className="z-10 order-1 md:order-2 p-4 md:p-8 flex items-center justify-center pointer-events-none md:pointer-events-auto">
        <div className="pointer-events-auto">
          <Controls
            tempo={tempo}
            setTempo={setTempo}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            selectedTalaId={selectedTalaId}
            setSelectedTala={setSelectedTalaId}
            currentBeatIndex={currentBeatIndex}
          />
        </div>
      </div>
      
      {/* Background Gradient Accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-600/10 blur-[120px] rounded-full -mr-40 -mt-40 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[120px] rounded-full -ml-40 -mb-40 pointer-events-none" />
    </div>
  );
};

export default App;
