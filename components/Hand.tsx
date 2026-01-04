
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TalaAction } from '../types';

interface HandProps {
  currentAction: TalaAction | null;
  isActive: boolean;
}

interface FingerProps {
  position: [number, number, number];
  rotation: [number, number, number];
  isHighlighted: boolean;
  flexion: number; // 0 (straight) to 1 (fully bent)
  scale?: [number, number, number];
}

const Finger: React.FC<FingerProps> = ({ position, rotation, isHighlighted, flexion, scale = [0.15, 0.6, 0.15] }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Animate finger bending (flexion)
  useFrame((state, delta) => {
    if (groupRef.current) {
      // Rotate around the base of the finger (X axis)
      // Flexion of 1 corresponds to about 70 degrees (1.2 radians)
      const targetFlexion = flexion * 1.2;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetFlexion, delta * 15);
    }
  });

  return (
    <group position={position} rotation={rotation} ref={groupRef}>
      <mesh position={[0, scale[1] / 2, 0]} scale={scale}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={isHighlighted ? "#fbbf24" : "#fca5a5"} 
          emissive={isHighlighted ? "#d97706" : "#000000"}
          emissiveIntensity={isHighlighted ? 0.8 : 0}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
};

export const Hand: React.FC<HandProps> = ({ currentAction, isActive }) => {
  const palmRef = useRef<THREE.Group>(null);
  const isClapping = currentAction === 'CLAP';

  // Target rotation for the palm/wrist
  const targetRotation = useMemo(() => {
    if (!isActive) return new THREE.Euler(0, 0, 0);
    switch (currentAction) {
      case 'CLAP':
        return new THREE.Euler(-0.3, 0, 0); // Slight tilt down for the strike
      case 'WAVE':
        return new THREE.Euler(0, Math.PI, 0); // Flip hand over (Y-axis)
      default:
        return new THREE.Euler(0, 0, 0);
    }
  }, [currentAction, isActive]);

  // Smoothly animate palm rotation, position, and idle breathing
  useFrame((state, delta) => {
    if (palmRef.current) {
      // 1. Smooth Wrist Rotation
      palmRef.current.rotation.x = THREE.MathUtils.lerp(palmRef.current.rotation.x, targetRotation.x, delta * 15);
      palmRef.current.rotation.y = THREE.MathUtils.lerp(palmRef.current.rotation.y, targetRotation.y, delta * 10);
      palmRef.current.rotation.z = THREE.MathUtils.lerp(palmRef.current.rotation.z, targetRotation.z, delta * 15);
      
      // 2. Strike Motion for Clap
      if (isClapping) {
        // Fast snap motion
        const strikePhase = (state.clock.elapsedTime * 12) % (Math.PI * 2);
        const strikeValue = Math.sin(strikePhase);
        palmRef.current.position.y = -Math.max(0, strikeValue * 0.2);
        palmRef.current.position.z = Math.max(0, strikeValue * 0.1);
      } else {
        // Subtle Idle "Breathing"
        const idleMotion = Math.sin(state.clock.elapsedTime * 2) * 0.02;
        palmRef.current.position.y = THREE.MathUtils.lerp(palmRef.current.position.y, idleMotion, delta * 5);
        palmRef.current.position.z = THREE.MathUtils.lerp(palmRef.current.position.z, 0, delta * 5);
      }
    }
  });

  // Calculate flexion for each finger based on the current action
  // In Carnatic music, usually, as you count, the finger taps the palm
  const getFlexion = (action: TalaAction) => {
    if (!isActive) return 0.1; // Slightly curved at rest
    if (currentAction === 'CLAP') return 0.2; // Slightly curved for clap
    if (currentAction === 'WAVE') return 0.1; // Straight for wave
    return currentAction === action ? 0.8 : 0.1;
  };

  return (
    <group ref={palmRef} scale={[2, 2, 2]}>
      {/* Palm Base */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[0.85, 0.65, 0.22]} />
        <meshStandardMaterial 
          color={isClapping ? "#fbbf24" : "#fca5a5"} 
          emissive={isClapping ? "#d97706" : "#000000"}
          emissiveIntensity={isClapping ? 0.6 : 0}
          roughness={0.7}
        />
      </mesh>

      {/* Fingers - Positioning them at the top edge of the palm */}
      <Finger 
        position={[-0.35, 0.12, 0]} 
        rotation={[0, 0, 0.05]} 
        isHighlighted={currentAction === 'PINKY'} 
        flexion={getFlexion('PINKY')}
        scale={[0.13, 0.45, 0.13]}
      />
      <Finger 
        position={[-0.12, 0.12, 0]} 
        rotation={[0, 0, 0.02]} 
        isHighlighted={currentAction === 'RING'} 
        flexion={getFlexion('RING')}
        scale={[0.16, 0.6, 0.16]}
      />
      <Finger 
        position={[0.12, 0.12, 0]} 
        rotation={[0, 0, -0.02]} 
        isHighlighted={currentAction === 'MIDDLE'} 
        flexion={getFlexion('MIDDLE')}
        scale={[0.17, 0.65, 0.17]}
      />
      <Finger 
        position={[0.35, 0.12, 0]} 
        rotation={[0, 0, -0.05]} 
        isHighlighted={currentAction === 'INDEX'} 
        flexion={getFlexion('INDEX')}
        scale={[0.16, 0.55, 0.16]}
      />

      {/* Thumb - Slightly more complex positioning */}
      <group position={[0.42, -0.15, 0]} rotation={[0, 0, -Math.PI / 3]}>
        <mesh position={[0, 0.2, 0]} scale={[0.18, 0.4, 0.18]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#fca5a5" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};
