import React from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { useGLTF } from '@react-three/drei' 

// صفحات اصلی
import Home from './Home'
import Works from './Works' // صفحه منوی آب
import Identity from './Identity'
import Footer from './Footer'

// 🟢 صفحات پروژه (فایل‌های جدید)
import LAB from './projects/LAB'
import ARC from './projects/ARC'
import INT from './projects/INT'
import DGD from './projects/DGD'
import VRTour from './VRTour'

export default function App() {
  const location = useLocation()

  return (
    <>
      {/* کانتینر اصلی کل سایت */}
      <div style={{ 
          position: 'absolute', inset: 0, width: '100vw', height: '100vh', 
          overflow: 'hidden', // اسکرول توسط R3F کنترل می‌شود، پس بادی نباید اسکرول داشته باشد
          backgroundColor: '#161616',
      }}>
        
        {/* فوتر (شامل دکمه بک و سایدبارها) */}
        {/* zIndex بالا دادیم تا روی صحنه سه بعدی بیفتد */}
        <div style={{ position: 'fixed', bottom: 0, left: 0, width: '100%', zIndex: 9999 }}>
           <Footer />
        </div>

        {/* بخش نمایش صفحات */}
        <div key={location.pathname} style={{ width: '100%', height: '100%' }}>
            <Routes>
              {/* صفحات اصلی */}
              <Route path="/" element={<Home />} />
              <Route path="/works" element={<Works />} />
              <Route path="/identity" element={<Identity />} />
              
              {/* 🟢 روت‌های مستقیم به پروژه‌ها */}
              <Route path="/lab" element={<LAB />} />
              <Route path="/arc" element={<ARC />} />
              <Route path="/int" element={<INT />} />
              <Route path="/int/vrtour" element={<VRTour />} />
              <Route path="/arc/vrtour" element={<VRTour tourUrl="/tours/TJTour/index.html" />} />
              <Route path="/dgd" element={<DGD />} />
            </Routes>
        </div>
        
      </div>

      <style>{`
        html, body, #root { 
            width: 100%; height: 100%; margin: 0; padding: 0; 
            background-color: #161616; 
            overflow: hidden !important; /* جلوگیری از اسکرول مرورگر */
        }
      `}</style>
    </>
  )
}

// Preload مدل‌های سنگین برای جلوگیری از تاخیر
useGLTF.preload('/model_Home.glb')
useGLTF.preload('/model_Work_Menu.glb')
useGLTF.preload('/model_Identity_A.glb')
useGLTF.preload('/model_Identity_B.glb')
// اگر مدل وایت تاور سنگین است، اینجا پریلود کنید:
useGLTF.preload('/model_WhiteTower.glb')