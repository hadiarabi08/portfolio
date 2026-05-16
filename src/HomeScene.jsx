import React, { useRef, useMemo } from 'react'
import { useFrame, useThree, extend } from '@react-three/fiber'
import { shaderMaterial, useVideoTexture } from '@react-three/drei'
import * as THREE from 'three'

// --- SHADER MATERIAL ---
const TrailPointMaterial = shaderMaterial(
  {
    uTexture: null,
    uMouse: new THREE.Vector2(0.5, 0.5),
    uAlpha: 1.0,
    uRadius: 0.05,
    uSeed: 0.0,
    uResolution: new THREE.Vector2(1, 1), 
    uImageResolution: new THREE.Vector2(1, 1), // مقدار اولیه ۱ برای جلوگیری از تقسیم بر صفر
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform sampler2D uTexture;
    uniform float uAlpha;
    uniform float uRadius;
    uniform float uSeed;
    uniform vec2 uMouse;
    uniform vec2 uResolution;
    uniform vec2 uImageResolution;
    varying vec2 vUv;

    float rand(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453); }
    float noise(vec2 n) {
      const vec2 d = vec2(0.0, 1.0);
      vec2 b = floor(n), f = smoothstep(vec2(0.0), vec2(1.0), fract(n));
      return mix(mix(rand(b), rand(b + d.yx), f.x), mix(rand(b + d.xy), rand(b + d.yy), f.x), f.y);
    }

    void main() {
      // محاسبات Aspect Ratio برای حالت Cover
      float screenAspect = uResolution.x / uResolution.y;
      float imgAspect = uImageResolution.x / uImageResolution.y;
      
      // جلوگیری از باگ اگر ابعاد صفر بود
      if (uImageResolution.x == 0.0) imgAspect = 1.0;

      vec2 ratio = vec2(
        min(screenAspect / imgAspect, 1.0),
        min((1.0 / screenAspect) / (1.0 / imgAspect), 1.0)
      );

      vec2 newUv = vec2(
        vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
        vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
      );

      vec2 st = vUv;
      st.x *= screenAspect;
      vec2 m = uMouse;
      m.x *= screenAspect;

      float d = distance(st, m);
      float n = noise(st * 12.0 + uSeed); 
      
      // ماسک کردن (ایجاد دایره)
      float mask = 1.0 - smoothstep(uRadius - 0.02, uRadius + 0.02, d - (n * 0.03));
      
      vec4 tex = texture2D(uTexture, newUv);
      
      // خروجی نهایی
      gl_FragColor = vec4(tex.rgb, mask * uAlpha);
    }
  `
)

extend({ TrailPointMaterial })

export default function HomeScene({ mousePos }) {
  const { viewport, size } = useThree()
  
  // لود ویدیو
  const myVideo = useVideoTexture('/BG_VD.webm', {
    muted: true,
    loop: true,
    start: true,
    playsInline: true,
    crossOrigin: 'Anonymous'
  })
  
  // تنظیمات کیفیت ویدیو
  myVideo.minFilter = THREE.LinearFilter
  myVideo.magFilter = THREE.LinearFilter

  const isMobile = size.width < 768 
  const pointsCount = 60 
  const meshRefs = useRef([])
  const lastMousePos = useRef({ x: 0.5, y: 0.5 })

  const trailData = useMemo(() => 
    Array.from({ length: pointsCount }).map(() => ({
      x: 0, y: 0, age: 1000, isAuto: false, alpha: 0, seed: Math.random() * 100
    })), [])

  useFrame((state, delta) => {
    
    // --- 1. مدیریت ردپا ---
    // تولید لکه‌های تصادفی
    if (Math.random() < 0.03) {
        const idx = trailData.reduce((prev, curr, i, arr) => curr.age > arr[prev].age ? i : prev, 0);
        trailData[idx].x = Math.random();
        trailData[idx].y = Math.random();
        trailData[idx].age = 0;
        trailData[idx].isAuto = true;
        trailData[idx].seed = Math.random() * 1000;
    }

    // تولید لکه با حرکت موس
    const dx = mousePos.x - lastMousePos.current.x;
    const dy = mousePos.y - lastMousePos.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 0.01) {
        const idx = trailData.reduce((prev, curr, i, arr) => curr.age > arr[prev].age ? i : prev, 0);
        trailData[idx].x = mousePos.x;
        trailData[idx].y = 1 - mousePos.y;
        trailData[idx].age = 0;
        trailData[idx].isAuto = false;
        trailData[idx].seed = Math.random() * 1000;
        lastMousePos.current.x = mousePos.x;
        lastMousePos.current.y = mousePos.y;
    }

    // --- 2. دریافت ابعاد ویدیو (ایمن) ---
    // اگر ویدیو لود نشده، از ابعاد صفحه استفاده کن تا کرش نکند
    let vidW = size.width;
    let vidH = size.height;
    
    // چک کردن اینکه آیا ویدیو واقعاً ابعاد دارد
    if (myVideo && myVideo.image && myVideo.image.videoWidth > 0) {
        vidW = myVideo.image.videoWidth;
        vidH = myVideo.image.videoHeight;
    }

    // --- 3. آپدیت مش‌ها ---
    meshRefs.current.forEach((mesh, i) => {
      if (mesh) {
        const data = trailData[i]
        data.age += delta;

        const fadeInTime = 0.02;
        const stayTime =  0.80;
        const fadeOutTime = 4.4;

        if (data.age < fadeInTime) {
            data.alpha = data.age / fadeInTime;
        } else if (data.age < stayTime) {
            data.alpha = 0.60;
        } else if (data.age < stayTime + fadeOutTime) {
            const progress = (data.age - stayTime) / fadeOutTime;
            data.alpha = 0.5 - progress;
        } else {
            data.alpha = 0.0;
        }

        let baseRadius = isMobile ? 0.04 : 0.055;
        if (data.isAuto) baseRadius *= 1.2;
        const currentRadius = baseRadius + (data.age * 0.015);

        // ارسال داده‌ها به شیدر
        mesh.material.uAlpha = data.alpha;
        mesh.material.uRadius = currentRadius;
        mesh.material.uSeed = data.seed;
        mesh.material.uMouse.set(data.x, data.y);
        mesh.material.uResolution.set(size.width, size.height);
        
        // ارسال ابعاد ویدیو به شیدر (نکته حیاتی برای فیکس شدن باگ)
        mesh.material.uImageResolution.set(vidW, vidH);
        
        mesh.material.uTexture = myVideo;
      }
    })
  })

  return (
    <group renderOrder={1000}>
      {trailData.map((_, i) => (
        <mesh key={i} ref={el => meshRefs.current[i] = el}>
          <planeGeometry args={[viewport.width, viewport.height]} />
          <trailPointMaterial transparent={true} depthTest={false} />
        </mesh>
      ))}
    </group>
  )
}