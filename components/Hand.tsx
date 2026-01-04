
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TalaAction } from '../types';

interface HandProps {
  currentAction: TalaAction | null;
  isActive: boolean;
  showLowerHand?: boolean;
  currentBeatIndex: number;
  tempo: number;
}

interface FingerProps {
  position: [number, number, number];
  rotation: [number, number, number];
  isHighlighted: boolean;
  flexion: number;
  scale?: [number, number, number];
  isBaseHand?: boolean;
}

const Finger: React.FC<FingerProps> = ({ position, rotation, isHighlighted, flexion, scale = [0.15, 0.6, 0.15], isBaseHand }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Flexion bends the finger "inward" (towards palm)
      const targetFlexion = isBaseHand ? 0.2 : flexion * 1.2;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetFlexion, delta * 20);
    }
  });

  return (
    <group position={position} rotation={rotation} ref={groupRef}>
      <mesh position={[0, scale[1] / 2, 0]} scale={scale}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={isHighlighted ? "#fbbf24" : isBaseHand ? "#94a3b8" : "#fca5a5"} 
          emissive={isHighlighted ? "#d97706" : "#000000"}
          emissiveIntensity={isHighlighted ? 0.8 : 0}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
};

export const Hand: React.FC<HandProps> = ({ currentAction, isActive, showLowerHand, currentBeatIndex, tempo }) => {
  const palmRef = useRef<THREE.Group>(null);
  const basePalmRef = useRef<THREE.Group>(null);
  
  // Refs for internal state to avoid re-renders and sync with useFrame
  const lastBeatIndexRef = useRef<number>(-1);
  const beatStartTimeRef = useRef<number>(0);

  const isClapping = currentAction === 'CLAP';

  // Orientation Logic (Right Hand):
  // default (0,0,0) -> Back of Hand facing camera
  // WAVE (0, PI, 0) -> Palm of Hand facing camera (flip)
  const baseTargetRotation = useMemo(() => {
    if (!isActive) return new THREE.Euler(0, 0, 0);
    switch (currentAction) {
      case 'WAVE': 
        return new THREE.Euler(0, Math.PI, 0);
      default: 
        return new THREE.Euler(0, 0, 0);
    }
  }, [currentAction, isActive]);

  useFrame((state, delta) => {
    // Sync beat start with Three.js clock
    if (currentBeatIndex !== lastBeatIndexRef.current) {
      lastBeatIndexRef.current = currentBeatIndex;
      beatStartTimeRef.current = state.clock.elapsedTime;
    }

    if (palmRef.current) {
      const currentTime = state.clock.elapsedTime;
      const timeSinceBeat = currentTime - beatStartTimeRef.current;
      const beatDuration = 60 / tempo;
      
      // Normalized progress through the strike (0 to 1)
      // Strike completes in ~30% of the beat duration
      const strikeSpeed = 0.3; 
      const strikeProgress = Math.min(1, timeSinceBeat / (beatDuration * strikeSpeed));
      
      // Single percussive pulse: sin(0 to PI) creates one smooth up-and-down arc
      const strikeValue = Math.sin(strikeProgress * Math.PI);

      // Handle Rotation
      let targetRotX = baseTargetRotation.x;
      if (isClapping && showLowerHand && isActive) {
        // Deep rotation to ensure fingers clearly hit the lower hand
        targetRotX = 0.1 + (strikeValue * 1.6); 
      }
      
      // Use higher lerp factor for "snap" during the strike, lower for return
      const lerpSpeed = strikeValue > 0.1 ? 40 : 15;
      palmRef.current.rotation.x = THREE.MathUtils.lerp(palmRef.current.rotation.x, targetRotX, delta * lerpSpeed);
      palmRef.current.rotation.y = THREE.MathUtils.lerp(palmRef.current.rotation.y, baseTargetRotation.y, delta * 12);
      palmRef.current.rotation.z = THREE.MathUtils.lerp(palmRef.current.rotation.z, baseTargetRotation.z, delta * 15);
      
      // Handle Position
      if (isClapping && isActive) {
        if (showLowerHand) {
          // Physical translation during clap strike
          const impactAdjustmentY = strikeValue * 0.25;
          const impactAdjustmentZ = strikeValue * 0.15;
          palmRef.current.position.y = THREE.MathUtils.lerp(palmRef.current.position.y, -impactAdjustmentY, delta * 25);
          palmRef.current.position.z = THREE.MathUtils.lerp(palmRef.current.position.z, -impactAdjustmentZ, delta * 25);
        } else {
          // Simple vertical bobbing
          const strikeDepth = 0.4;
          palmRef.current.position.y = THREE.MathUtils.lerp(palmRef.current.position.y, -strikeValue * strikeDepth, delta * 20);
          palmRef.current.position.z = THREE.MathUtils.lerp(palmRef.current.position.z, 0, delta * 10);
        }
        
        // Base hand haptic reaction on impact
        if (basePalmRef.current && strikeValue > 0.85) {
          basePalmRef.current.position.y = -0.65 - (strikeValue * 0.1);
        } else if (basePalmRef.current) {
          basePalmRef.current.position.y = THREE.MathUtils.lerp(basePalmRef.current.position.y, -0.65, delta * 15);
        }
      } else {
        // Idle animation
        const idleMotion = Math.sin(state.clock.elapsedTime * 2) * 0.02;
        palmRef.current.position.y = THREE.MathUtils.lerp(palmRef.current.position.y, idleMotion, delta * 5);
        palmRef.current.position.z = THREE.MathUtils.lerp(palmRef.current.position.z, 0, delta * 5);
        if (basePalmRef.current) {
          basePalmRef.current.position.y = THREE.MathUtils.lerp(basePalmRef.current.position.y, -0.65, delta * 5);
        }
      }
    }
  });

  const getFlexion = (action: TalaAction) => {
    if (!isActive) return 0.1;
    // Highlighted finger flexes significantly
    if (currentAction === action) return 0.9;
    // During a clap, fingers flex slightly for natural contact
    if (currentAction === 'CLAP') return 0.35;
    return 0.15;
  };

  return (
    <group position={[0, 0.3, 0]} scale={[1.8, 1.8, 1.8]}>
      {/* Active Hand (Right Hand) */}
      <group ref={palmRef}>
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.85, 0.65, 0.22]} />
          <meshStandardMaterial 
            color={isClapping ? "#fbbf24" : "#fca5a5"} 
            emissive={isClapping ? "#d97706" : "#000000"}
            emissiveIntensity={isClapping ? 0.6 : 0}
            roughness={0.7}
          />
        </mesh>
        
        {/* Fingers - Right Hand layout (Looking at back: Pinky is right, Thumb is left) */}
        <Finger position={[0.35, 0.12, 0]} rotation={[0, 0, -0.05]} isHighlighted={currentAction === 'PINKY'} flexion={getFlexion('PINKY')} scale={[0.13, 0.45, 0.13]} />
        <Finger position={[0.12, 0.12, 0]} rotation={[0, 0, -0.02]} isHighlighted={currentAction === 'RING'} flexion={getFlexion('RING')} scale={[0.16, 0.6, 0.16]} />
        <Finger position={[-0.12, 0.12, 0]} rotation={[0, 0, 0.02]} isHighlighted={currentAction === 'MIDDLE'} flexion={getFlexion('MIDDLE')} scale={[0.17, 0.65, 0.17]} />
        <Finger position={[-0.35, 0.12, 0]} rotation={[0, 0, 0.05]} isHighlighted={currentAction === 'INDEX'} flexion={getFlexion('INDEX')} scale={[0.16, 0.55, 0.16]} />
        
        {/* Thumb (Left side for Right Hand) */}
        <group position={[-0.42, -0.15, 0]} rotation={[0, 0, Math.PI / 3]}>
          <mesh position={[0, 0.2, 0]} scale={[0.18, 0.4, 0.18]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#fca5a5" roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* Base Hand (Stationary Target) */}
      {showLowerHand && (
        <group ref={basePalmRef} position={[0, -0.65, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <boxGeometry args={[1, 0.8, 0.15]} />
            <meshStandardMaterial color="#334155" roughness={0.9} transparent opacity={0.6} />
          </mesh>
          <Finger position={[0.38, 0.35, 0]} rotation={[0, 0, -0.05]} isHighlighted={false} flexion={0} scale={[0.13, 0.45, 0.1]} isBaseHand />
          <Finger position={[0.12, 0.35, 0]} rotation={[0, 0, -0.02]} isHighlighted={false} flexion={0} scale={[0.16, 0.5, 0.1]} isBaseHand />
          <Finger position={[-0.12, 0.35, 0]} rotation={[0, 0, 0.02]} isHighlighted={false} flexion={0} scale={[0.17, 0.55, 0.1]} isBaseHand />
          <Finger position={[-0.38, 0.35, 0]} rotation={[0, 0, 0.05]} isHighlighted={false} flexion={0} scale={[0.16, 0.45, 0.1]} isBaseHand />
        </group>
      )}
    </group>
  );
};
