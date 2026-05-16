import React, { Suspense, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { ScrollControls, Html, useProgress } from '@react-three/drei'
import { motion } from 'framer-motion' // اطمینان حاصل کنید که این پکیج نصب باشد
import IdentityScene from './IdentityScene'

// ==========================================
// 🔄 MINIMAL LINE LOADER
// ==========================================
function Loader() {
  const { progress } = useProgress()
  
  return (
    <Html center zIndexRange={[100, 0]}>
      {/* کانتینر تمام صفحه سفید برای پوشاندن صحنه تا زمان لود شدن */}
      <div style={{ 
        width: '100vw', 
        height: '100vh', 
        background: '#000000', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        {/* کانتینر خط خاکستری کمرنگ (ترک) */}
        <div style={{ 
          width: '200px', 
          height: '2px', 
          background: '#ffffff', 
          overflow: 'hidden', 
          position: 'relative' 
        }}>
          {/* خط مشکی (یا رنگ برند) که پر می‌شود */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.2, ease: "easeOut" }} // انیمیشن نرم برای تغییر درصد
            style={{ 
              height: '100%', 
              background: '#000', // رنگ خط (می‌توانید بهrgb(34, 34, 34) تغییر دهید)
              position: 'absolute', 
              left: 0, 
              top: 0 
            }}
          />
        </div>
      </div>
    </Html>
  )
}

// ==========================================
// 🎬 MAIN COMPONENT
// ==========================================
export default function Identity() {
  // --- تشخیص سایز موبایل ---
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      
      <Canvas 
        // 1. تنظیم موقعیت دوربین
        camera={{ position: [0, 0, isMobile ? 22 : 14], fov: 35 }}
        
        // 2. تنظیم کیفیت رندر
        dpr={isMobile ? [0.75, 1] : [1, 1.5]}
        
        gl={{ antialias: true }}
      >
        
        {/* نورپردازی ترکیبی */}
        <ambientLight intensity={1.2} />
        <spotLight position={[10, 20, 10]} angle={0.2} penumbra={1} intensity={1.5} />
        
        {/* استفاده از لودر جدید در فال‌بک */}
        <Suspense fallback={<Loader />}>
            <ScrollControls pages={10} damping={isMobile ? 0.5 : 0.8}>
              <IdentityScene isMobile={isMobile} />
            </ScrollControls>
        </Suspense>

      </Canvas>

      {/* مخفی کردن اسکرول بار مزاحم */}
      <style>{`div[style*="overflow"]::-webkit-scrollbar { display: none; }`}</style>
    </div>
  )
}