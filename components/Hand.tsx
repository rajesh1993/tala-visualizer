
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TalaAction } from '../types';

interface HandProps {
  currentAction: TalaAction | null;
  isActive: boolean;
  showLowerHand?: boolean;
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
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetFlexion, delta * 15);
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

export const Hand: React.FC<HandProps> = ({ currentAction, isActive, showLowerHand }) => {
  const palmRef = useRef<THREE.Group>(null);
  const basePalmRef = useRef<THREE.Group>(null);
  const isClapping = currentAction === 'CLAP';

  // Orientation Logic:
  // default (0,0,0) -> Back of Right Hand facing camera
  // WAVE (0, PI, 0) -> Palm of Right Hand facing camera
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
    if (palmRef.current) {
      const strikePhase = (state.clock.elapsedTime * 14) % (Math.PI * 2);
      const strikeValue = Math.sin(strikePhase);

      // Handle Rotation
      let finalRotationX = baseTargetRotation.x;
      if (isClapping && showLowerHand) {
        // Strike forward to meet the lower hand (Positive X rotates fingers toward camera if Y=0)
        finalRotationX = 0.2 + Math.max(0, strikeValue * 0.95);
      }
      
      palmRef.current.rotation.x = THREE.MathUtils.lerp(palmRef.current.rotation.x, finalRotationX, delta * 25);
      palmRef.current.rotation.y = THREE.MathUtils.lerp(palmRef.current.rotation.y, baseTargetRotation.y, delta * 10);
      palmRef.current.rotation.z = THREE.MathUtils.lerp(palmRef.current.rotation.z, baseTargetRotation.z, delta * 15);
      
      // Handle Position
      if (isClapping) {
        if (showLowerHand) {
          // Stationary wrist when rotating to strike
          palmRef.current.position.y = THREE.MathUtils.lerp(palmRef.current.position.y, 0, delta * 10);
        } else {
          // Traditional bobbing if lower hand is hidden
          const strikeDepth = 0.25;
          palmRef.current.position.y = -Math.max(0, strikeValue * strikeDepth);
        }
        
        // Base hand haptic-visual feedback on impact
        if (basePalmRef.current && strikeValue > 0.8) {
          basePalmRef.current.position.y = -0.65 - (strikeValue * 0.06);
        } else if (basePalmRef.current) {
          basePalmRef.current.position.y = THREE.MathUtils.lerp(basePalmRef.current.position.y, -0.65, delta * 10);
        }
      } else {
        const idleMotion = Math.sin(state.clock.elapsedTime * 2) * 0.02;
        palmRef.current.position.y = THREE.MathUtils.lerp(palmRef.current.position.y, idleMotion, delta * 5);
        if (basePalmRef.current) {
          basePalmRef.current.position.y = THREE.MathUtils.lerp(basePalmRef.current.position.y, -0.65, delta * 5);
        }
      }
    }
  });

  const getFlexion = (action: TalaAction) => {
    if (!isActive) return 0.1;
    // During a clap, fingers flex slightly to look more natural
    if (currentAction === 'CLAP') return 0.25;
    if (currentAction === 'WAVE') return 0.1;
    // Highlighted finger flexes significantly
    return currentAction === action ? 0.9 : 0.15;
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
        
        {/* Fingers - X positions mirrored for Right Hand (Pinky on right, Thumb on left) */}
        <Finger position={[0.35, 0.12, 0]} rotation={[0, 0, -0.05]} isHighlighted={currentAction === 'PINKY'} flexion={getFlexion('PINKY')} scale={[0.13, 0.45, 0.13]} />
        <Finger position={[0.12, 0.12, 0]} rotation={[0, 0, -0.02]} isHighlighted={currentAction === 'RING'} flexion={getFlexion('RING')} scale={[0.16, 0.6, 0.16]} />
        <Finger position={[-0.12, 0.12, 0]} rotation={[0, 0, 0.02]} isHighlighted={currentAction === 'MIDDLE'} flexion={getFlexion('MIDDLE')} scale={[0.17, 0.65, 0.17]} />
        <Finger position={[-0.35, 0.12, 0]} rotation={[0, 0, 0.05]} isHighlighted={currentAction === 'INDEX'} flexion={getFlexion('INDEX')} scale={[0.16, 0.55, 0.16]} />
        
        {/* Thumb - Mirrored to the left side */}
        <group position={[-0.42, -0.15, 0]} rotation={[0, 0, Math.PI / 3]}>
          <mesh position={[0, 0.2, 0]} scale={[0.18, 0.4, 0.18]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#fca5a5" roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* Base Hand (Lower Hand) - Stays stationary as a target */}
      {showLowerHand && (
        <group ref={basePalmRef} position={[0, -0.65, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.95, 0.75, 0.15]} />
            <meshStandardMaterial color="#334155" roughness={0.9} transparent opacity={0.6} />
          </mesh>
          {/* Static fingers for the base hand */}
          <Finger position={[0.38, 0.35, 0]} rotation={[0, 0, -0.05]} isHighlighted={false} flexion={0} scale={[0.13, 0.45, 0.1]} isBaseHand />
          <Finger position={[0.12, 0.35, 0]} rotation={[0, 0, -0.02]} isHighlighted={false} flexion={0} scale={[0.16, 0.5, 0.1]} isBaseHand />
          <Finger position={[-0.12, 0.35, 0]} rotation={[0, 0, 0.02]} isHighlighted={false} flexion={0} scale={[0.17, 0.55, 0.1]} isBaseHand />
          <Finger position={[-0.38, 0.35, 0]} rotation={[0, 0, 0.05]} isHighlighted={false} flexion={0} scale={[0.16, 0.45, 0.1]} isBaseHand />
        </group>
      )}
    </group>
  );
};
