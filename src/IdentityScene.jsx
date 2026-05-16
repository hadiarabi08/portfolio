import React, { useRef, useEffect, useState, useMemo } from 'react'
import { useGLTF, useScroll, Text } from '@react-three/drei' // OrbitControls removed
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useNavigate } from 'react-router-dom'
// Leva imports removed

const toRad = (deg) => deg * (Math.PI / 180);

// ==========================================
// 🎛️ تنظیمات کلی
// ==========================================
const SETTINGS = {
  visuals: { 
      lineColor: "#c2beff", 
      lineOpacity: 0.09, 
      pointColor: "#c3bfff", 
      pointOpacity: 0.9,
      fixedPointSize: 0.4, 
  },
  finalModel: { scale: 0.1, position: [0, -2, 0], rotation: [0, 0, 0] },
  startModel: { scale: 0.12, position: [-5,-5, 15], rotation: [0, 180, 0] },
  explosion: { radius: 100.0, intensity: 100 }
}

const ScrollTypewriterText = ({ text, position, rotation = [0, 0, 0], scale = 1, fontSize = 0.5, color = "#5a0000", startScroll, endScroll, fadeOutStart, fadeOutEnd, maxWidth, textAlign }) => {
  const textRef = useRef();
  const scroll = useScroll();
  const radRotation = useMemo(() => [toRad(rotation[0]), toRad(rotation[1]), toRad(rotation[2])], [rotation]);
  useFrame(() => {
    if (!textRef.current) return;
    const r = scroll.offset;
    let typeProgress = (r - startScroll) / (endScroll - startScroll);
    typeProgress = THREE.MathUtils.clamp(typeProgress, 0, 1);
    let deleteProgress = 1;
    if (fadeOutStart !== undefined && fadeOutEnd !== undefined) {
        let d = (r - fadeOutStart) / (fadeOutEnd - fadeOutStart);
        d = THREE.MathUtils.clamp(d, 0, 1);
        deleteProgress = 1 - d;
    }
    const finalProgress = Math.min(typeProgress, deleteProgress);
    const charIndex = Math.floor(finalProgress * text.length);
    textRef.current.text = text.substring(0, charIndex);
    if(textRef.current.material) {
        textRef.current.material.opacity = finalProgress > 0 ? 1 : 0;
        textRef.current.material.transparent = true;
    }
  });
  return ( <Text ref={textRef} position={position} rotation={radRotation} scale={scale} color={color} fontSize={fontSize} maxWidth={maxWidth} textAlign={textAlign} anchorX="center" anchorY="middle"> {""} </Text> );
};

const ThreeDButton = ({ text, link, onClick, position, rotation = [0, 0, 0], scale = 1, fontSize = 0.5, color = "#ECDFCC", hoverColor = "#C5C997" }) => {
  const [hovered, setHovered] = useState(false)
  const navigate = useNavigate()
  const radRotation = useMemo(() => [toRad(rotation[0]), toRad(rotation[1]), toRad(rotation[2])], [rotation]);
  const handleClick = () => { if (onClick) onClick(); else if (link) navigate(link); }
  return (
    <group position={position} rotation={radRotation} scale={scale}>
      <Text fontSize={fontSize} color={hovered ? hoverColor : color} anchorX="center" anchorY="middle" letterSpacing={hovered ? 0.2 : 0.1} onClick={handleClick} onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true) }} onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false) }}>{text}</Text>
      <mesh onClick={handleClick} onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true) }} onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false) }} visible={false}><planeGeometry args={[text.length * fontSize * 0.8, fontSize * 1.5]} /></mesh>
    </group>
  )
}

const collectAllVertices = (scene, scale, position, rotation) => {
  const vertices = [];
  const dummyGroup = new THREE.Group();
  dummyGroup.scale.setScalar(scale);
  dummyGroup.position.set(...position);
  dummyGroup.rotation.set(...rotation);
  dummyGroup.updateMatrixWorld(true);
  scene.traverse((child) => {
    if (child.isMesh) {
      child.updateMatrixWorld(true);
      const geometry = child.geometry;
      const posAttr = geometry.attributes.position;
      const indexAttr = geometry.index;
      const getVector = (idx) => {
        const v = new THREE.Vector3().fromBufferAttribute(posAttr, idx);
        v.applyMatrix4(child.matrixWorld);
        v.applyMatrix4(dummyGroup.matrixWorld);
        return v;
      };
      if (indexAttr) {
        for (let i = 0; i < indexAttr.count; i += 3) vertices.push(getVector(indexAttr.getX(i)), getVector(indexAttr.getX(i+1)), getVector(indexAttr.getX(i+2)));
      } else {
        for (let i = 0; i < posAttr.count; i += 3) vertices.push(getVector(i), getVector(i+1), getVector(i+2));
      }
    }
  });
  return vertices;
};

export default function IdentityScene() {
  const modelFinal = useGLTF('/model_Identity_B.glb')
  const modelStart = useGLTF('/model_Identity_A.glb')
  
  const { camera } = useThree()
  const scroll = useScroll()
  const groupRef = useRef()
  // const controlsRef = useRef() // Deleted as it was only for debug
  const [gyro, setGyro] = useState({ x: 0, y: 0 })
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // --- LEVA CONTROLS DELETED HERE ---

  const cameraKeyframes = useMemo(() => {
    const anchors = [
        { pos: [-4.30, 16.6, 34.83], target: [5, 7.79, 2.69], fov: 30 },     
        { pos: [-43.96, 24.93, 12.12], target: [6.83, 3.57, 3.73], fov: 37 },     
        { pos: [2.35, 7.88, 13.86], target: [8.17, -0.01, 7.25], fov: 40 },
        { pos: [89.83, -11.13, 81.72], target: [4.73, 12.07, 26.03], fov: 10 },  
        { pos: [75.43, 78.27, -51.94], target: [-13.05, 9.41, 6.22], fov: 21 },
        { pos: [17.97, 18.15, 378.15], target: [0.95, 15.96, 0.14], fov: 6 },
    ];
    const extendedFrames = [];
    for (let i = 0; i < anchors.length - 1; i++) {
        const start = anchors[i];
        const end = anchors[i+1];
        extendedFrames.push(start);
        extendedFrames.push({
            pos: [ (start.pos[0] + end.pos[0]) / 2, (start.pos[1] + end.pos[1]) / 2, (start.pos[2] + end.pos[2]) / 2 ],
            target: [ (start.target[0] + end.target[0]) / 2, (start.target[1] + end.target[1]) / 2, (start.target[2] + end.target[2]) / 2 ],
            fov: (start.fov + end.fov) / 2
        });
    }
    extendedFrames.push(anchors[anchors.length - 1]);
    return extendedFrames;
  }, [])

  useEffect(() => {
    const handleOrientation = (event) => {
      const factor = isMobile ? 3.0 : 1; 
      const x = event.gamma ? (event.gamma / 45) * factor : 0; 
      const y = event.beta ? (event.beta / 45) * factor : 0;
      setGyro({ x, y })
    }
    window.addEventListener("deviceorientation", handleOrientation);
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, [isMobile])

  const { currentPositions, startPositions, targetPositions, explosionDirs } = useMemo(() => {
    const finalVerts = collectAllVertices(modelFinal.scene, SETTINGS.finalModel.scale, SETTINGS.finalModel.position, SETTINGS.finalModel.rotation);
    const startVerts = collectAllVertices(modelStart.scene, SETTINGS.startModel.scale, SETTINGS.startModel.position, SETTINGS.startModel.rotation);
    if (finalVerts.length === 0 || startVerts.length === 0) return { currentPositions: new Float32Array(0) };
    
    const maxTriangleCount = Math.max(Math.floor(finalVerts.length / 3), Math.floor(startVerts.length / 3));
    const bufferSize = maxTriangleCount * 3 * 2 * 3; 
    
    const current = new Float32Array(bufferSize);
    const start = new Float32Array(bufferSize);
    const target = new Float32Array(bufferSize);
    const explosion = new Float32Array(bufferSize);
    
    let bufferIndex = 0;

    function setXYZ(arr, i, v) { arr[i*3]=v.x; arr[i*3+1]=v.y; arr[i*3+2]=v.z; }
    function setXYZvec(arr, i, v) { arr[i*3]=v.x; arr[i*3+1]=v.y; arr[i*3+2]=v.z; }
    
    const addLineToBuffer = (vEnd, vStart) => {
        setXYZ(target, bufferIndex, vEnd.v1); setXYZ(start, bufferIndex, vStart.v1); setXYZ(current, bufferIndex, vStart.v1);
        setXYZ(target, bufferIndex+1, vEnd.v2); setXYZ(start, bufferIndex+1, vStart.v2); setXYZ(current, bufferIndex+1, vStart.v2);
        
        const center = new THREE.Vector3().addVectors(vEnd.v1, vEnd.v2).multiplyScalar(0.5);
        const dir = center.clone().normalize();
        dir.x += (Math.random() - 0.5) * 0.5; dir.y += (Math.random() - 0.5) * 0.5; dir.z += (Math.random() - 0.5) * 0.5;
        setXYZvec(explosion, bufferIndex, dir); setXYZvec(explosion, bufferIndex+1, dir);
        
        bufferIndex += 2;
    }

    const ftc = Math.floor(finalVerts.length / 3);
    const stc = Math.floor(startVerts.length / 3);
    for (let i = 0; i < maxTriangleCount; i++) {
        const fb = (i % ftc) * 3; const sb = (i % stc) * 3;
        addLineToBuffer({v1: finalVerts[fb], v2: finalVerts[fb+1]}, {v1: startVerts[sb], v2: startVerts[sb+1]});
        addLineToBuffer({v1: finalVerts[fb+1], v2: finalVerts[fb+2]}, {v1: startVerts[sb+1], v2: startVerts[sb+2]});
        addLineToBuffer({v1: finalVerts[fb+2], v2: finalVerts[fb]}, {v1: startVerts[sb+2], v2: startVerts[sb]});
    }
    return { currentPositions: current, startPositions: start, targetPositions: target, explosionDirs: explosion };
  }, [modelFinal, modelStart]);

  const bufferGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
    return geo;
  }, [currentPositions]);

  useFrame((state) => {
    const r = scroll.offset; 
    const percent = Math.round(r * 100);
    window.dispatchEvent(new CustomEvent('scroll-update', { detail: percent }));

    const posAttribute = bufferGeo.attributes.position;
    const array = posAttribute.array;
    let morphFactor = (r < 0.2) ? 0 : (r > 0.8) ? 1 : THREE.MathUtils.smoothstep((r - 0.2) / 0.2, 0, 3);
    const explosionIntensity = Math.sin(morphFactor * Math.PI) * SETTINGS.explosion.radius;

    for (let i = 0; i < array.length / 3; i++) {
        const i3 = i * 3;
        const sx = startPositions[i3]; const sy = startPositions[i3+1]; const sz = startPositions[i3+2];
        const tx = targetPositions[i3]; const ty = targetPositions[i3+1]; const tz = targetPositions[i3+2];
        const ex = explosionDirs[i3]; const ey = explosionDirs[i3+1]; const ez = explosionDirs[i3+2];
        let px = THREE.MathUtils.lerp(sx, tx, morphFactor) + ex * explosionIntensity;
        let py = THREE.MathUtils.lerp(sy, ty, morphFactor) + ey * explosionIntensity;
        let pz = THREE.MathUtils.lerp(sz, tz, morphFactor) + ez * explosionIntensity;
        array[i3] = px; array[i3+1] = py; array[i3+2] = pz;
    }
    
    posAttribute.needsUpdate = true;

    // --- DEBUG LOGIC REMOVED, ONLY PRODUCTION CAMERA LOGIC REMAINS ---
    const totalSegments = cameraKeyframes.length - 1;
    const progress = r * totalSegments;
    const idx = Math.floor(progress);
    const smoothBlend = THREE.MathUtils.smoothstep(progress - idx, 0, 1);
    const p1 = cameraKeyframes[idx];
    const p2 = cameraKeyframes[Math.min(idx + 1, totalSegments)];
    if (p1 && p2) {
       camera.position.lerpVectors(new THREE.Vector3(...p1.pos), new THREE.Vector3(...p2.pos), smoothBlend);
       const target = new THREE.Vector3().lerpVectors(new THREE.Vector3(...p1.target), new THREE.Vector3(...p2.target), smoothBlend);
       camera.lookAt(target);
       camera.fov = THREE.MathUtils.lerp(p1.fov, p2.fov, smoothBlend);
       camera.updateProjectionMatrix();
    }
    // ------------------------------------------------------------------
    
    if (groupRef.current) { // "&& !debugCamera" removed
        let tx = (Math.abs(state.pointer.x) > 0.01) ? state.pointer.x * 0.05 : THREE.MathUtils.clamp(gyro.x, -1, 1) * 0.1;
        let ty = (Math.abs(state.pointer.y) > 0.01) ? -state.pointer.y * 0.02 : THREE.MathUtils.clamp(gyro.y, -1, 1) * 0.05;
        
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, tx + Math.sin(state.clock.elapsedTime * 0.15) * 0.02, 0.05);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, ty, 0.05);
        groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.02;
    }
  })

  const handleIdentityClick = () => { if (scroll.el) scroll.el.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <>
      {/* {debugCamera && <OrbitControls ref={controlsRef} makeDefault />}  <-- REMOVED */}
      <group ref={groupRef} scale={isMobile ? 0.55 : 1}>
        
        <lineSegments geometry={bufferGeo}>
          <lineBasicMaterial 
            color={SETTINGS.visuals.lineColor} 
            transparent 
            opacity={SETTINGS.visuals.lineOpacity} 
            depthTest={false} 
          />
        </lineSegments>

        <ScrollTypewriterText text="IDENTITY" position={isMobile? [10, 14 ,0] : [20, 10, 0]} rotation={[0, 0, 0]} scale={isMobile ? 4 : 2} fontSize={0.8} color="#fffcf0ff" startScroll={0.02} endScroll={0.00} fadeOutStart={0.12} fadeOutEnd={0.18} />
        
        <ScrollTypewriterText text="scroll" position={isMobile? [15, 10 ,0] : [15, 8 ,0]} rotation={isMobile? [0, -45, 0] : [0, -90, 0]} scale={isMobile ? 4 : 2} fontSize={0.4} color="#ffffff" startScroll={0.01} endScroll={0.00} fadeOutStart={0.00} fadeOutEnd={0.02} />
        <ScrollTypewriterText text="The Creative DNA " position={isMobile? [15, 10, 0] : [18, 8, 0]} rotation={isMobile? [0, -0, 0] : [0, -45, 0]} scale={isMobile ? 5 : 3} fontSize={0.3} color="#fffdf5" startScroll={0.00} endScroll={0.02} fadeOutStart={0.05} fadeOutEnd={0.08} />
        
        {/* PARAGRAPH 1 */}
        <ScrollTypewriterText text="The World Ahead" position={isMobile ? [22, 25, 17] : [-0, 12, -1.5]} rotation={[0, -65, 90]} scale={isMobile ? 7 : 5} fontSize={0.32} color="#fffdf5" startScroll={0.050} endScroll={0.085} fadeOutStart={0.25} fadeOutEnd={0.3} />
        <ScrollTypewriterText text="In a world where AI and robotics have taken over repetitive, technical tasks, the only frontier for survival is 'creativity' and 'the ability to ask questions.' Societies that strive to produce uniform individuals will inevitably face cultural and economic isolation in the near future. Our approach to design is a proactive response to this future; we create spaces that, instead of training 'operators,' provide a platform for the flourishing of unique and pioneering individuals—empowering them to reclaim their primary role in the cosmos: the 'production of consciousness.'" position={isMobile ? [13, 25, 7] : [-4, 12, -9] } rotation={[0, -65, 0]} scale={isMobile ? 2.5 : 5} fontSize={ isMobile ? 0.4 : 0.15} color="#ffffff" startScroll={0.080} endScroll={0.2} fadeOutStart={0.25} fadeOutEnd={0.35} maxWidth={isMobile ? 8 : 3} textAlign="justify" />
        
        {/* PARAGRAPH 2 */}
        <ScrollTypewriterText text="Creating Experience" position={isMobile ? [15, 0, 17] : [15, -1, 17]} rotation={[0, -110, -90]} scale={isMobile ? 15 : 7} fontSize={0.3} color="#fffdf5" startScroll={0.25} endScroll={0.3} fadeOutStart={0.4} fadeOutEnd={0.5} />
        <ScrollTypewriterText text="We believe that humans are nothing but the product of the environments they experience. This environment can be the physical carcass of a building or the lived experience of the digital realm. Conversely, humans constantly reproduce their environment. Our mission is to design and construct 'experience-based spaces'—platforms that transcend mere form to nurture creativity and enhance the quality of life for the future audience across both physical and digital worlds." position={isMobile ? [20, 7, 7] : [15, -1, -0.5]} rotation={[-80, -45, -75]} scale={isMobile ? 8 : 8} fontSize={0.1} color="rgb(255, 255, 255)" startScroll={0.25} endScroll={0.3} fadeOutStart={0.4} fadeOutEnd={0.6} maxWidth={isMobile ? 1.5 : 3} textAlign="justify" />
        
        {/* PARAGRAPH 3  */}
        <ScrollTypewriterText text="The Question of Beauty" position={isMobile ? [8, 11, 19] : [-40, 19, 10]} rotation={[0, 45, 90]} scale={isMobile ? 10 : 7} fontSize={0.3} color="#fffdf5" startScroll={0.45} endScroll={0.50} fadeOutStart={0.55} fadeOutEnd={0.60} />
        <ScrollTypewriterText text="In our view, beauty is a subjective variable dependent on the observer's perception, not merely what the artist designs. However, creating new experiences synchronized with a deep awareness of the human-nature relationship can profoundly influence this perception and pave a better path for future generations. As we stated, humans are products of their surroundings. Whether designing a nature-centric villa or the User Experience (UX) of a website, our goal is to stimulate 'Free Beauty' (unconditioned pleasure) and immediate neuro-responses based on scientific research—responses etched into our deepest neural layers over tens of thousands of years. Leveraging 'Neuroaesthetics,' we design environments that communicate intended emotions to the subject at a subconscious level, bypassing logical perception. We gift you the exact experience you need to feel." position={isMobile ? [8, 10, 30] : [-30, 20, -13]} rotation={[0, 45, 0]} scale={isMobile ? 7 : 12} fontSize={0.12} color="rgba(255, 255, 255, 1)" startScroll={0.45} endScroll={0.50} fadeOutStart={0.55} fadeOutEnd={0.60} maxWidth={isMobile ? 2 : 4} textAlign="justify" />
        
        {/* PARAGRAPH 4 */}
        <ScrollTypewriterText text="Design through the Five Senses" position={isMobile ? [9, 25, 35] : [-0, 13, 34]} rotation={[0, +110, 90]} scale={isMobile ? 7.8 : 4} fontSize={0.2} color="#fffdf5" startScroll={0.62} endScroll={0.65} fadeOutStart={0.70} fadeOutEnd={0.75} />
        <ScrollTypewriterText text="The experience of space is a journey through all five senses. In physical architecture, we ensure mental well-being by evoking sensations like the texture of objects, the scent of nature, the warmth of light, and the sounds of the environment. In digital and VR design, we refuse to limit the experience to sight alone; we engage other senses through interactive and creative environments. This multi-sensory approach allows our audience to leverage their ancestral bond with 'life' and nature, reclaiming tranquility and mental health, which ultimately leads to their greater flourishing." position={isMobile ? [10, 25, 28] : [0, 13, 15]} rotation={[0, 90, 0]} scale={isMobile ? 8 : 10} fontSize={0.1} color="rgba(255, 255, 255, 1)" startScroll={0.62} endScroll={0.65} fadeOutStart={0.75} fadeOutEnd={0.80} maxWidth={isMobile ? 1.5 : 3.5} textAlign="justify" />
        
        {/* PARAGRAPH 5 */}
        <ScrollTypewriterText text="Responsibility toward the Future" position={isMobile ? [2, 20, 18] : [2, 20, 17]} rotation={[0, +90, 90]} scale={isMobile ? 8 : 5} fontSize={0.3} color="#fffdf5" startScroll={0.8} endScroll={0.85} fadeOutStart={0.90} fadeOutEnd={0.95} />
        <ScrollTypewriterText text="Creating any environment carries a heavy moral responsibility toward the future. We build spaces where children grow not as mere consumers, but as creative, courageous, and nature-loving human beings. By bridging art and nature, we teach the next generation to strike a sophisticated balance between digital progress and natural authenticity. Our ultimate goal is the architecture of a space where 'Reason' and 'Emotion' evolve in tandem, nurturing humans who will be the conscious guardians of the Earth's future." position={isMobile ? [-10, 20,18] : [-10, 20,18]} rotation={[-0, 0, 0]} scale={isMobile ? 15 : 12} fontSize={0.1} color="rgba(255, 255, 255, 1)" startScroll={0.8} endScroll={0.85} fadeOutStart={0.90} fadeOutEnd={0.95} maxWidth={isMobile ? 1.5 : 1.9} textAlign="justify" />
        
        <ThreeDButton 
          text="IDENTITY" 
          onClick={handleIdentityClick} 
          position={isMobile ? [13, 18, 75] : [20, 18, 100]} 
          rotation={isMobile ? [0, 0, 90] : [0, 0, 0]} 
          scale={isMobile ? 10 : 5} 
          fontSize={0.5} 
          color="#ECDFCC" 
          hoverColor="#C5C997" 
        />
        <ThreeDButton 
          text="WORKS" 
          link="/works" 
          position={isMobile ? [-6, 18, 75] : [-10, 18, 100]} 
          rotation={isMobile ? [0, 0, 90] : [0, 0, 0]} 
          scale={isMobile ? 10 : 5} 
          fontSize={0.5} 
          color="#ECDFCC" 
          hoverColor="#C5C997" 
        />
      </group>
    </>
  )
}