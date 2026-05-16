import React, { useState, useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function MenuTextItem({ label, position, onClick, isMobile, onHoverChange }) {
  const [hovered, setHover] = useState(false);
  const meshRef = useRef();

  // انیمیشن نرم برای بزرگ شدن و تغییر رنگ
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // تغییر سایز
    const targetScale = hovered ? 1.1 : 1.0;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 10);
    
    // تغییر رنگ (از سفید به آبی فیروزه‌ای یا رنگ برند شما)
    const targetColor = hovered ? new THREE.Color("#00eeff") : new THREE.Color("#ffffff");
    meshRef.current.color.lerp(targetColor, delta * 10);
    
    // انیمیشن ریز شناوری (Floating)
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.05;
  });

  return (
    <group position={position}>
      <Text
        ref={meshRef}
        fontSize={isMobile ? 0.8 : 1.2} // سایز فونت
        font="/fonts/Geist-Regular.ttf" // 🔴 مسیر فونت خود را بدهید یا این خط را حذف کنید تا پیش‌فرض شود
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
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
        {label}
        {/* متریال متن برای درخشش */}
        <meshBasicMaterial toneMapped={false} />
      </Text>

      {/* یک صفحه نامرئی پشت متن برای راحت‌تر شدن کلیک */}
      <mesh visible={false} onClick={onClick} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
         <planeGeometry args={[6, 2]} />
      </mesh>
    </group>
  );
}