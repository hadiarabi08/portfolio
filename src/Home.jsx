import React, { useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, useProgress } from '@react-three/drei';
import HomeScene from './HomeScene';
import { useNavigate } from 'react-router-dom';

function Loader() {
  const { progress } = useProgress();
  return <Html center style={{ color: '#aaa', fontSize: '0.8rem', letterSpacing: '3px' }}>{progress.toFixed(0)}%</Html>;
}

// Mobile detection hook
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  return isMobile;
}

export default function Home() {
  const navigate = useNavigate();
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const isMobile = useIsMobile();

  useEffect(() => {
    const updatePos = (clientX, clientY) => {
      const x = clientX / window.innerWidth;
      const y = clientY / window.innerHeight;
      setMousePos({ x, y });
    };

    const handleMouseMove = (e) => updatePos(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        updatePos(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  // Define styles for desktop and mobile
  const heroContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    flexDirection: isMobile ? 'row' : 'column',
    ...(isMobile && { justifyContent: 'space-evenly' })
  };

  const heroLineStyle = {
    fontFamily: "'bold', sans-serif",
    fontWeight: isMobile? 1000 : 700,
    lineHeight: isMobile ? 0.8: 1,
    margin: 0,
    whiteSpace: 'nowrap',
    color: '#000000',
    ...(isMobile && {
      writingMode: 'vertical-rl',
      textOrientation: 'mixed',
      transform: 'rotate(180deg)',
      width: 'auto'
    })
  };
  
    const fogLineStyle = {
    ...heroLineStyle,
    backgroundImage: "url('/BG_PT.webp')",
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    filter: isMobile ? 'blur(6px)' : 'blur(9px)',
    opacity: isMobile ? 0.8 : 0.3,
  };


  const buttonContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'auto',
    flexDirection: isMobile ? 'column' : 'row',
    gap: isMobile ? '40px' : '8vw',
  };

  const separatorStyle = {
    backgroundColor: '#66666625',
    width: isMobile ? '60px' : '2px',
    height: isMobile ? '2px' : '160px',
  };


  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#fff' }}>
      
      {/* لایه ۱: صحنه سه بعدی (ویدیو) */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 1], fov: 75 }}>
            <Suspense fallback={<Loader />}>
                <HomeScene mousePos={mousePos} />
            </Suspense>
        </Canvas>
      </div>

      {/* لایه ۲: متن‌ها */}
      <div className="mask-layer">
        <div style={heroContainerStyle}>
           <h1 className="hero-line line-1" style={heroLineStyle}>ARCHITECT</h1>
           <h1 className="hero-line line-2" style={heroLineStyle}>DIGITAL ARTIST</h1>
           <h1 className="hero-line line-3" style={heroLineStyle}>EXPERIENCE DESIGNER</h1>
        </div>
      </div>

      {/* لایه ۳: افکت متن (Fog) */}
      <div className="fog-layer">
        <div style={heroContainerStyle}>
           <h1 className="fog-line line-1" style={fogLineStyle}>ARCHITECT</h1>
           <h1 className="fog-line line-2" style={fogLineStyle}>DIGITAL ARTIST</h1>
           <h1 className="fog-line line-3" style={fogLineStyle}>EXPERIENCE DESIGNER</h1>
        </div>
      </div>

      {/* لایه ۴: دکمه‌ها */}
      <div className="ui-layer">
        <div style={buttonContainerStyle}>
           <div className="main-btn" onClick={() => navigate('/works')}>WORKS</div>
           <div style={separatorStyle}></div>
           <div className="main-btn" onClick={() => navigate('/identity')}>IDENTITY</div>
        </div>
      </div>

      <style>{`
        body { margin: 0; padding: 0; background: #ffffff; }
        
        .mask-layer {
            position: absolute; top: 0; left: 0; width: 100%; height: 100%;
            z-index: 2;
            background-color: #ffffff; 
            mix-blend-mode: screen; 
            display: flex; flex-direction: column; justify-content: center; align-items: center;
            pointer-events: none; 
        }

        /* --- لایه بخار رنگی --- */
        .fog-layer {
            position: absolute; top: 0; left: 0; width: 100%; height: 100%;
            z-index: 3; 
            display: flex; flex-direction: column; justify-content: center; align-items: center;
            pointer-events: none; 
            mix-blend-mode: multiply; 
        }

        .line-1 { font-size: 18vw; letter-spacing: -0.04em; }
        .line-2 { font-size: 14vw; letter-spacing: -0.05em; }
        .line-3 { font-size: 9.5vw; letter-spacing: -0.06em; }

        .ui-layer {
            position: absolute; top: 0; left: 0; width: 100%; height: 100%;
            z-index: 10; 
            pointer-events: none;
            display: flex; justify-content: center; align-items: center;
        }

      .main-btn {
            font-family: 'Inter', sans-serif; 
            font-weight: 900; 
            font-size: clamp(2rem, 5vw, 5rem); 
            cursor: pointer;
            letter-spacing: -1px;
            transition: all 0.5s ease;
            position: relative;
            background: #ffffff;
            border: none;
            padding: 10px;
            background-image: url('/BG_PT.webp'); 
            background-size: cover;
            background-position: center;
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent; 
            opacity: 1.9; 
            filter: grayscale(10%) brightness(1.2);
            animation: pulseBtn 4s infinite ease-in-out;
        }

        @keyframes pulseBtn {
            100%, 100% { opacity: 1; transform: scale(1); }
            100% { opacity: 1; transform: scale(1.04); } 
        }

        .main-btn:hover {
            animation: none; 
            opacity: 1; 
            transform: scale(1.1);
            letter-spacing: 5px;
            background-image: url('/BG_PT.webp'); 
            background-size: cover;
            background-position: center;
            -webkit-background-clip: text;
            background-clip: text;
            opacity: 1; 
            }

        @media (max-width: 768px) {
            .line-1 { font-size: 12vh; letter-spacing: 18px; }
            .line-2 { font-size: 11vh; letter-spacing: 9px; }
            .line-3 { font-size: 8vh; letter-spacing: 0px; }
        }
      `}</style>
    </div>
  );
}