import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture, CubeCamera } from '@react-three/drei';
import { Howl } from 'howler'; 
import * as THREE from 'three';

THREE.ColorManagement.enabled = true;

const SPACING = 0.6;
const FRICTION = 0.960;
const STIFFNESS = 0.08;
const DOMINO_STRENGTH = 0.02;
const MAX_DISPLACEMENT = 1.0;
const MOUSE_ATTRACTION = 0.03;
const MOUSE_DAMPING = 0.90;
const MAX_MOUSE_SPEED = 1.0;
const MOUSE_SIZE = 1.0;
const MAX_FORCE = 1.5;
const RANDOMNESS = 0.05;

const IMAGE_CONFIG = {
  scale: 1, 
  depth: 5.0,
  opacity: 0.5
};

const UnderlyingImage = ({ isMobile }) => {
  const texture = useTexture('/BG_WORK.webp');
  const { viewport } = useThree();
  let width, height;
  if (isMobile) { width = viewport.width * 1.5; height = viewport.height * 1.2; } 
  else { height = viewport.height * IMAGE_CONFIG.scale; width = height * (16/9); }

  useEffect(() => {
    if (texture) {
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        if (isMobile) { texture.center.set(0.5, 0.5); texture.rotation = Math.PI / 2; } 
        else { texture.rotation = 0; }
    }
  }, [texture, isMobile]);

  return (
    <mesh position={[0, 0, IMAGE_CONFIG.depth]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent={true} opacity={IMAGE_CONFIG.opacity} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
};

const BackgroundPlane = ({ texture, isMobile }) => {
  const { viewport } = useThree();
  const planeWidth = viewport.width * 27; 
  const planeHeight = viewport.height * 32;

  useEffect(() => {
    if (texture) {
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.mapping = THREE.UVMapping; 
        if (isMobile) { texture.center.set(0.5, 0.5); texture.rotation = Math.PI / 2; } 
        else { texture.rotation = 0; }
    }
  }, [texture, isMobile]);

  return (
    <mesh position={[0, 0, 650]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[planeWidth, planeHeight]} />
      <meshBasicMaterial map={texture} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
};

const LiquidMesh = ({ active, isMobile, config, engine, reflectionTexture }) => {
  const meshRef = useRef();
  const virtualMouse = useRef(new THREE.Vector2(0, 0));
  const virtualVelocity = useRef(new THREE.Vector2(0, 0));
  const gyroData = useRef({ x: 0, y: 0 });
  const PLANE_WIDTH = (config.COLS - 1) * SPACING;
  const PLANE_HEIGHT = (config.ROWS - 1) * SPACING;

  useEffect(() => {
    if (!isMobile) return;
    const handleOrientation = (event) => {
        const x = event.gamma ? event.gamma / 30 : 0; 
        const y = event.beta ? (event.beta - 45) / 30 : 0; 
        gyroData.current = { x, y };
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [isMobile]);

  useFrame((state, delta) => {
    if (!meshRef.current || !engine) return;
    
    // همیشه فعال است چون فقط صحنه اصلی است
    meshRef.current.visible = true;
    meshRef.current.material.opacity = 1;
    meshRef.current.position.z = 0;

    const { viewport } = state;
    let targetX = (state.pointer.x * viewport.width) / 2;
    let targetY = (state.pointer.y * viewport.height) / 2;
    if (isMobile) { targetX += (gyroData.current.x * viewport.width) / 2; targetY += (gyroData.current.y * viewport.height) / 2; }

    const distX = targetX - virtualMouse.current.x;
    const distY = targetY - virtualMouse.current.y;
    virtualVelocity.current.x += distX * MOUSE_ATTRACTION;
    virtualVelocity.current.y += distY * MOUSE_ATTRACTION;
    virtualVelocity.current.multiplyScalar(MOUSE_DAMPING);
    if (virtualVelocity.current.length() > MAX_MOUSE_SPEED) virtualVelocity.current.setLength(MAX_MOUSE_SPEED);
    virtualMouse.current.add(virtualVelocity.current);
    
    const interactionFade = THREE.MathUtils.smoothstep(virtualVelocity.current.length(), 0.001, 0.99);
    const liqPos = meshRef.current.geometry.attributes.position;
    if (liqPos.count !== engine.length) return;

    for (let i = 0; i < engine.length; i++) {
      const p = engine[i];
      if (interactionFade > 0) {
        const dx = virtualMouse.current.x - p.x;
        const dy = virtualMouse.current.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const dynamicRadius = Math.min(MOUSE_SIZE + (virtualVelocity.current.length() * 3), 10.0);
        if (dist < dynamicRadius) {
          const force = (dynamicRadius - dist) / dynamicRadius; const angle = Math.atan2(dy, dx); const push = force * MAX_FORCE * interactionFade;
          p.vx -= Math.cos(angle) * push * 0.05; p.vy -= Math.sin(angle) * push * 0.05;
        }
      }
      for (let nIndex of p.neighbors) { const n = engine[nIndex]; p.vx += (n.x - n.homeX) * DOMINO_STRENGTH; p.vy += (n.y - n.homeY) * DOMINO_STRENGTH; }
      const homeDx = p.homeX - p.x; const homeDy = p.homeY - p.y;
      p.vx += homeDx * STIFFNESS; p.vy += homeDy * STIFFNESS; p.vx *= FRICTION; p.vy *= FRICTION;
      const currentDist = Math.sqrt(homeDx * homeDx + homeDy * homeDy);
      if (currentDist > MAX_DISPLACEMENT) { p.vx *= 0.5; p.vy *= 0.5; p.vx += homeDx * 0.1; p.vy += homeDy * 0.1; }
      p.x += p.vx; p.y += p.vy;
      p.z = -currentDist * 0.1; 
      liqPos.setXYZ(i, p.x, p.y, p.z);
    }
    liqPos.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals(); 
  });

  return (
    <mesh ref={meshRef} castShadow={false} receiveShadow={false}>
      <planeGeometry key={`${config.ROWS}-${config.COLS}`} args={[PLANE_WIDTH, PLANE_HEIGHT, config.COLS - 1, config.ROWS - 1]} />
      <meshPhysicalMaterial color="#ffffff" metalness={1.0} roughness={0.0} envMap={reflectionTexture} envMapIntensity={0.5} transmission={0.0} thickness={0.0} ior={1.5} side={THREE.DoubleSide} transparent={true} opacity={1.0} />
    </mesh>
  );
};

export default function WorkScene({ active, isMobile }) {
  const bgTexture = useTexture('/BG_WORK.webp');
  const soundRef = useRef(null);
  const lastMouse = useRef({ x: 0, y: 0 });
  const { pointer } = useThree(); 

  useEffect(() => {
    soundRef.current = new Howl({
      src: ['/sounds/water.mp3'], 
      loop: true,        
      volume: 0,         
      rate: 1,
    });
    soundRef.current.play();
    return () => {
      if (soundRef.current) {
        soundRef.current.fade(soundRef.current.volume(), 0, 1000);
        soundRef.current.stop();
        soundRef.current.unload();
      }
    };
  }, []);

  useFrame((state, delta) => {
    if (!soundRef.current) return;
    const distance = Math.sqrt(
      Math.pow(pointer.x - lastMouse.current.x, 2) + 
      Math.pow(pointer.y - lastMouse.current.y, 2)
    );
    const speed = distance / delta; 
    let targetVolume = Math.min(speed * 5, 0.25); 
    if (speed < 0.05) targetVolume = 0;
    const currentVolume = soundRef.current.volume();
    const smoothVolume = THREE.MathUtils.lerp(currentVolume, targetVolume, 0.1);
    soundRef.current.volume(smoothVolume);
    lastMouse.current = { x: pointer.x, y: pointer.y };
  });

  const config = useMemo(() => {
    if (isMobile) { return { ROWS: 150, COLS: 70 }; } else { return { ROWS: 100, COLS: 250 }; }
  }, [isMobile]);

  const engine = useMemo(() => {
    const tempEngine = [];
    for (let i = 0; i < config.ROWS; i++) {
      for (let j = 0; j < config.COLS; j++) {
        const base_x = (j - config.COLS / 2 + 0.5) * SPACING;
        const base_y = ((config.ROWS - 1 - i) - config.ROWS / 2 + 0.5) * SPACING;
        const finalX = base_x + (Math.random() - 0.5) * RANDOMNESS;
        const finalY = base_y + (Math.random() - 0.5) * RANDOMNESS;
        tempEngine.push({ homeX: finalX, homeY: finalY, x: finalX, y: finalY, z: 0, vx: 0, vy: 0, neighbors: [] });
      }
    }
    for (let i = 0; i < config.ROWS; i++) {
      for (let j = 0; j < config.COLS; j++) {
        const idx = i * config.COLS + j;
        const p = tempEngine[idx];
        if (j < config.COLS - 1) p.neighbors.push(idx + 1);
        if (j > 0) p.neighbors.push(idx - 1);
        if (i < config.ROWS - 1) p.neighbors.push(idx + config.COLS);
        if (i > 0) p.neighbors.push(idx - config.COLS);
      }
    }
    return tempEngine;
  }, [config]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1.0} color="#ffffff" />
      <UnderlyingImage isMobile={isMobile} />
      <BackgroundPlane texture={bgTexture} isMobile={isMobile} />
      <CubeCamera resolution={1024} frames={1}>
        {(texture) => (
          <LiquidMesh active={active} isMobile={isMobile} config={config} engine={engine} reflectionTexture={texture} />
        )}
      </CubeCamera>
    </>
  );
}