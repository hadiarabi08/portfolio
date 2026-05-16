import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';

// کامپوننت‌های صحنه
import WorkScene from './WorkScene';
import MenuOverlay from './MenuOverlay'; 

export default function Works() {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // تابع هدایت به صفحات پروژه
  const handleNavigate = (category) => {
    // تبدیل LAB به /lab و ...
    // اگر فایل‌ها را در روت اصلی تعریف کرده‌اید (مثلا path="/lab")
    if (category === 'LAB') navigate('/lab');
    if (category === 'ARC') navigate('/arc'); // قبلا TajvandVilla بود
    if (category === 'IND') navigate('/int'); // قبلا SabetiVilla بود
    if (category === 'DGD') navigate('/dgd');
  };

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative', background: '#000', overflow: 'hidden', touchAction: 'none' }}>
      
      {/* منوی انتخاب دسته‌بندی */}
      <MenuOverlay 
        onCategorySelect={handleNavigate} // تابعی که به منو پاس میدهیم
        isMobile={isMobile} 
      />

      {/* صحنه سه بعدی آب (پس‌زمینه) */}
      <Canvas 
        camera={{ position: [0, 0, isMobile ? 35 : 25], fov: 50 }} 
        dpr={[1, 2]} 
        gl={{ 
          antialias: true, 
          toneMapping: THREE.ACESFilmicToneMapping, 
          toneMappingExposure: 1.2,
          powerPreference: "high-performance"
        }}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
      >
        <Suspense fallback={null}>
          <WorkScene 
            active={true} // همیشه فعال است چون فقط پس‌زمینه منوست
            isMobile={isMobile} 
          />
        </Suspense>
      </Canvas>

      <Loader containerStyles={{ background: '#050505' }} />
    </div>
  );
}