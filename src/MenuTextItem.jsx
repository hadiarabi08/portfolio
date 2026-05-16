import React, { useState, useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// =============================================================================
// 🎛️ تنظیمات متن (TEXT SETTINGS)
// =============================================================================
const TEXT_SETTINGS = {
  fontSizeMobile: 0.7,
  fontSizeDesktop: 1.5,

  // تنظیمات شفافیت
  opacityIdle: 1,    // در حالت عادی کمی محو
  opacityHover: 1.0,   // در حالت هاور کاملا پر

  // تنظیمات درخشش (Emissive Intensity)
  emissiveIdle: 10.2,   // درخشش کم در حالت عادی
  emissiveHover: 30.0,  // درخشش زیاد (نئونی) در حالت هاور

  offsetY_Mobile: 0.5, 
  offsetY_Desktop: 1.2, 

  letterSpacing: 0.15, 
  hoverScale: 1.1,
};

export default function MenuTextItem({ label, position, onClick, isMobile, onHoverChange }) {
  const [hovered, setHover] = useState(false);
  const meshRef = useRef();

  const adjustedY = position[1] + (isMobile ? TEXT_SETTINGS.offsetY_Mobile : TEXT_SETTINGS.offsetY_Desktop); 

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // 1. انیمیشن سایز
    const targetScale = hovered ? TEXT_SETTINGS.hoverScale : 1.0;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 5);
    
    // 2. انیمیشن متریال (شفافیت و درخشش)
    if (meshRef.current.material) {
        
        // الف) انیمیشن نرم شفافیت
        const targetOpacity = hovered ? TEXT_SETTINGS.opacityHover : TEXT_SETTINGS.opacityIdle;
        meshRef.current.material.opacity = THREE.MathUtils.lerp(
            meshRef.current.material.opacity, 
            targetOpacity, 
            delta * 8
        );

        // ب) انیمیشن نرم درخشش (Emissive)
        const targetEmissive = hovered ? TEXT_SETTINGS.emissiveHover : TEXT_SETTINGS.emissiveIdle;
        meshRef.current.material.emissiveIntensity = THREE.MathUtils.lerp(
            meshRef.current.material.emissiveIntensity,
            targetEmissive,
            delta * 8
        );
    }
    
    // 3. حرکت شناور
    meshRef.current.position.y = adjustedY + Math.sin(state.clock.elapsedTime * 1.0) * 0.05;
  });

  return (
    <group position={[position[0], adjustedY, position[2]]}>
      <Text
        ref={meshRef}
        fontSize={isMobile ? TEXT_SETTINGS.fontSizeMobile : TEXT_SETTINGS.fontSizeDesktop}
        anchorX="center"
        anchorY="middle"
        letterSpacing={TEXT_SETTINGS.letterSpacing}
        onClick={onClick}
        onPointerOver={() => {
            setHover(true);
            if(onHoverChange) onHoverChange(true);
            document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
            setHover(false);
            if(onHoverChange) onHoverChange(false);
            document.body.style.cursor = 'auto';
        }}
      >
        {label.toUpperCase()} 
        
        {/* 🔴 متریال جدید و حرفه‌ای */}
        <meshStandardMaterial 
            color="#ffffff" 
            
            // تنظیمات فلزی و براق
            metalness={0.8}
            roughness={0.2}
            
            // تنظیمات درخشش (نورانی شدن)
            emissive="#ffffff"
            emissiveIntensity={TEXT_SETTINGS.emissiveIdle} // مقدار اولیه

            // تنظیمات شفافیت
            transparent={true} 
            opacity={TEXT_SETTINGS.opacityIdle}
            
            // برای اینکه درخشش نئونی کار کند
            toneMapped={false} 
        />
      </Text>

    </group>
  );
}