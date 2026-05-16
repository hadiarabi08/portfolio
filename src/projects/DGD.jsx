import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

// ==========================================
// ⚙️ DATA
// ==========================================
const PROJECTS_DATA = [
  { id: 1, title: "WEB DESIGN & DEV", location: "", image: "/images/DGD/DGD_WEB.jpg", desc: "Proficient in website and software design, utilizing tools like Figma for UI/UX and the Adobe Creative Suite for graphic design. The very site you're browsing was both designed and developed by me using JavaScript. My approach is to create unique, memorable user experiences, not just conventional websites. This site, for example, incorporates biophilic design principles to foster a sense of well-being, and features a VR experience with 3D models and spaces compatible with VR headsets.", slides: ["/images/DGD/DGD_WEB.jpg"] },
  { id: 2, title: "VR/AR EXPERIENCE DESIGN", location: "", image: "/images/LAB/LAB_AR00.webp", desc: "As the Head of VR/AR Experience Design at Mymall and Metatech, I lead the development of multiple confidential projects, set for release soon. We specialize in creating high-fidelity, near-realistic virtual experiences using industry-standard 3D software and the Unreal Engine, delivering exceptionally immersive content for our clients. This sector is poised to revolutionize the future of technology.", slides: ["/images/LAB/LAB_AR00.webp"] },
  { id: 3, title: "ARCHITECTURAL VISUALIZATION", location: "", image: "/images/LAB/LAB_T1.webp", desc: "Architectural visualization is a cornerstone of modern real estate, crucial for both pre-construction marketing and off-plan sales. Everything you see on this site represents a curated selection of projects I have completed over the past decade.", slides: [ "/images/LAB/LAB_T1.webp"] },
  //{ id: 4, title: "", location: "Sheikh Zayed Road", image: "/images/ARC/TJ/TJ_4.webp", desc: "A gateway to the world of tomorrow. This architectural marvel combines technology and spirituality.", slides: ["/images/ARC/TJ/TJ_3.webp", "/images/ARC/TJ/TJ_5.webp", "/images/ARC/TJ/TJ_1.webp"] },
  //{ id: 5, title: "DESERT RESORT", location: "Al Qudra", image: "/images/ARC/TJ/TJ_5.webp", desc: "A sanctuary in the dunes. This resort offers a unique connection with nature using traditional elements.", slides: ["/images/ARC/TJ/TJ_2.webp", "/images/ARC/TJ/TJ_4.webp", "/images/ARC/TJ/TJ_6.webp"] },
  //{ id: 6, title: "HARBOUR HEIGHTS", location: "Dubai Creek Harbour", image: "/images/ARC/TJ/TJ_6.webp", desc: "Modern waterfront living at its finest. Featuring state-of-the-art amenities and direct yacht club access.", slides: ["/images/ARC/TJ/TJ_1.webp", "/images/ARC/TJ/TJ_3.webp", "/images/ARC/TJ/TJ_5.webp"] },
  //{ id: 7, title: "ROYAL ATLANTIS", location: "The Palm", image: "/images/ARC/TJ_First.webp", desc: "Experiential luxury resort. The design challenges the conventional architecture of high-rise towers.", slides: ["/images/ARC/TJ/TJ_2.webp", "/images/ARC/TJ/TJ_4.webp", "/images/ARC/TJ/TJ_6.webp"] },
  //{ id: 8, title: "MARINA GATE", location: "Dubai Marina", image: "/images/ARC/TJ/TJ_2.webp", desc: "Standing tall at the gateway to the world's largest man-made marina. A symbol of modern architectural prowess.", slides: ["/images/ARC/TJ/TJ_1.webp", "/images/ARC/TJ/TJ_3.webp", "/images/ARC/TJ/TJ_5.webp"] }
];

// ==========================================
// 🛠️ UTILS
// ==========================================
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

import DecoderText from '../DecoderText';

// ==========================================
// 🔄 LOADING SCREEN
// ==========================================
function LoadingScreen({ onComplete }) {
    return (
        <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ delay: 2.2, duration: 0.8, ease: "easeInOut" }}
            onAnimationComplete={onComplete}
            style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                background: '#fff', zIndex: 9999,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none'
            }}
        >
            <div style={{ width: '200px', height: '2px', background: '#eee', overflow: 'hidden', position: 'relative' }}>
                <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                    style={{ height: '100%', background: '#000', position: 'absolute', left: 0, top: 0 }}
                />
            </div>
        </motion.div>
    );
}

// ==========================================
// 🅰️ INTRO OVERLAY
// ==========================================
function IntroOverlay({ onComplete }) {
    const title = "DIGITAL DESIGN";
    const subtitle = "Creating immersive experiences through code and design.";
    
    const titleChars = useMemo(() => [...title], []);
    const subChars = useMemo(() => [...subtitle], []);

    const titlePos = useMemo(() => titleChars.map(() => ({
        x: (Math.random() - 0.5) * 800,
        y: (Math.random() - 0.5) * 600,
        r: (Math.random() - 0.5) * 180
    })), []);

    const subPos = useMemo(() => subChars.map(() => ({
        x: (Math.random() - 0.5) * 400,
        y: (Math.random() - 0.5) * 200,
        r: (Math.random() - 0.5) * 90
    })), []);

    return (
        <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ delay: 4, duration: 1.5, ease: "easeInOut" }} 
            onAnimationComplete={onComplete}
            style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                background: '#fff', zIndex: 50,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden'
            }}
        >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '20px' }}>
                {titleChars.map((char, i) => (
                    <motion.span
                        key={i}
                        initial={{ x: titlePos[i].x, y: titlePos[i].y, rotate: titlePos[i].r, opacity: 0, filter: 'blur(10px)' }}
                        animate={{ x: 0, y: 0, rotate: 0, opacity: 1, filter: 'blur(0px)' }}
                        transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                        style={{ 
                            fontSize: 'clamp(2rem, 8vw, 6rem)', 
                            fontWeight: 300, 
                            letterSpacing: '0.1em',
                            display: 'inline-block',
                            color: '#000'
                        }}
                    >
                        {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '90%' }}>
                {subChars.map((char, i) => (
                    <motion.span
                        key={i}
                        initial={{ x: subPos[i].x, y: subPos[i].y, rotate: subPos[i].r, opacity: 0 }}
                        animate={{ x: 0, y: 0, rotate: 0, opacity: 0.6 }}
                        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
                        style={{ 
                            fontSize: 'clamp(0.8rem, 2vw, 1.2rem)', 
                            fontWeight: 400, 
                            display: 'inline-block',
                            color: '#000'
                        }}
                    >
                        {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                ))}
            </div>
        </motion.div>
    );
}

// ==========================================
// 🖼️ SUB-COMPONENTS
// ==========================================
function ProjectSlideshow({ slides, video, paused }) { 
  const [index, setIndex] = useState(0);
  const currentSlides = slides && slides.length > 0 ? slides : [];

  // 🟢 OPTIMIZED: Preload images on mount
  useEffect(() => {
    if (currentSlides.length > 0) {
      currentSlides.forEach((src) => {
        if(!src.endsWith('.webm')){ // Skip preloading video here
            const img = new Image();
            img.src = src;
        }
      });
    }
  }, [currentSlides]);

  useEffect(() => {
    // If video exists, we don't need image slideshow interval
    if (video || currentSlides.length === 0 || paused) return; 
    const interval = setInterval(() => { setIndex((prevIndex) => (prevIndex + 1) % currentSlides.length); }, 4000); 
    return () => clearInterval(interval);
  }, [currentSlides, paused, video]);

  if (currentSlides.length === 0 && !video) return null;

  // 🟢 CHANGE: If video exists for this project, play it instead of slideshow
  if (video) {
      return (
        <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <video 
                src={video}
                muted 
                loop 
                autoPlay={!paused}
                playsInline
                style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover' 
                }} 
            />
        </div>
      )
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {currentSlides.map((src, i) => {
         const isActive = i === index;
         // Skip videos in slideshow mode (just in case they are in slides array)
         if(src.endsWith('.webm')) return null;

         return (
           <img 
             key={i}
             src={src} 
             decoding="async"
             loading="eager"
             alt={`Slide ${i}`} 
             style={{ 
               position: 'absolute', 
               top: 0, 
               left: 0, 
               width: '100%', 
               height: '100%', 
               objectFit: 'cover',
               opacity: isActive ? 1 : 0,
               transition: 'opacity 1s ease-in-out', 
               zIndex: isActive ? 1 : 0,
               willChange: 'opacity', 
               pointerEvents: 'none'
             }} 
           />
         );
      })}
    </div>
  );
}

// 🟢 MODIFIED: Full Screen Image Viewer now supports Video Slides
function FullScreenImageViewer({ images, initialIndex, onClose }) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    const handleNext = useCallback((e) => {
        if (e) e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % images.length);
    }, [images.length]);

    const handlePrev = useCallback((e) => {
        if (e) e.stopPropagation();
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    }, [images.length]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleNext, handlePrev, onClose]);

    const currentSlide = images[currentIndex];
    const isVideo = currentSlide.endsWith('.webm'); // Assuming .webm is the video format used

    return createPortal(
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                zIndex: 100,
                background: 'rgba(255, 255, 255, 0.95)', // Slightly more opaque for video contrast
                backdropFilter: 'blur(5px)',                    
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            onClick={(e) => { e.stopPropagation(); onClose(); }}
        >
            {/* 🟢 CHANGE: Render Video or Image based on file type */}
            {isVideo ? (
                <motion.video 
                    key={currentIndex}
                    src={currentSlide} 
                    controls
                    autoPlay
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    style={{ maxWidth: '90%', maxHeight: '80%', objectFit: 'contain', outline: 'none' }}
                    onClick={(e) => e.stopPropagation()} 
                />
            ) : (
                <motion.img 
                    key={currentIndex}
                    src={currentSlide} 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    style={{ maxWidth: '90%', maxHeight: '80%', objectFit: 'contain' }}
                    onClick={(e) => e.stopPropagation()} 
                />
            )}

            <div 
                style={{
                    position: 'absolute', top: '30px', left: '50%', transform: 'translateX(-50%)',
                    display: 'flex', alignItems: 'center', gap: '30px',
                    padding: '5px 30px',
                    borderRadius: '50px',
                    background: 'rgba(214, 214, 214, 0.43)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.73)',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                    zIndex: 101
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <span onClick={handlePrev} style={{ cursor: 'pointer', color: '#2b2b2bd8', fontSize: '1.3rem', userSelect: 'none' }}>←</span>
                <span onClick={onClose} style={{ cursor: 'pointer', color: '#2b2b2bd8', fontSize: '1.1rem', lineHeight: '0' ,  userSelect: 'none' }}>✕</span>
                <span onClick={handleNext} style={{ cursor: 'pointer', color: '#2b2b2bd8', fontSize: '1.3rem', userSelect: 'none' }}>→</span>
            </div>
        </motion.div>,
        document.body
    );
}

function GridItem({ project, onClick, isMobile, isMobileActive, id }) {
    const [isHovered, setIsHovered] = useState(false);
    const isActive = isMobile ? isMobileActive : isHovered;
    return (
        <motion.div id={id} style={{ position: 'relative', width: '100%', paddingBottom: '100%', backgroundColor: '#ffffff', cursor: 'pointer', overflow: 'hidden' }} onClick={onClick} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} animate={{ scale: isActive ? (isMobile ? 1.05 : 1.02) : 1 }} transition={{ duration: 0.4 }}>
            <div style={{ position: 'absolute', top: '10%', left: '15%', width: '70%', height: '70%' }}>
                <motion.img src={project.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} animate={{ filter: isActive ? 'grayscale(0%)' : 'grayscale(100%)', scale: isActive ? 1 : 0.95 }} transition={{ duration: 0.4 }} />
            </div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '20%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' }}>
                <AnimatePresence>
                    {isActive && (
                        <div style={{ textAlign: 'center', color: '#777', fontSize: '0.75rem', fontFamily: '"Courier New", monospace', letterSpacing: '2px', pointerEvents: 'none' }}>
                            <DecoderText text={project.title} start={true} />
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}

// ==========================================
// 🎬 MAIN COMPONENT: DGD
// ==========================================
export default function DGD() {
  const [activeProject, setActiveProject] = useState(null);
  const [mobileCenteredId, setMobileCenteredId] = useState(null);
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);
  const [loadingFinished, setLoadingFinished] = useState(false);
  const containerRef = useRef(null);
  const isMobile = useIsMobile();
  const location = useLocation();
  const projectId = location.state?.projectId;
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const handleMenuPause = () => setIsPaused(true);
    const handleMenuResume = () => setIsPaused(false);
    window.addEventListener('menupause', handleMenuPause);
    window.addEventListener('menuresume', handleMenuResume);
    return () => {
        window.removeEventListener('menupause', handleMenuPause);
        window.removeEventListener('menuresume', handleMenuResume);
    };
    }, []);

  useEffect(() => {
    if (projectId) {
      const project = PROJECTS_DATA.find(p => p.id === projectId);
      if (project) {
        setActiveProject(project);
        // Scroll to bottom
        containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [projectId]);

  // 🟢 Handle ESC to close project (only if gallery is not open)
  useEffect(() => {
    const handleKeyDown = (e) => {
        if (e.key === 'Escape' && activeProject && !showFullScreen) {
            setActiveProject(null);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, showFullScreen]);

  // Mobile Logic: Auto-center active item
  useEffect(() => {
    if (isMobile && PROJECTS_DATA.length > 0) {
        setMobileCenteredId(PROJECTS_DATA[0].id);
    }
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile) return;
    const handleScroll = () => {
        if (!containerRef.current) return;
        const container = containerRef.current;
        if (container.scrollTop < 50) { setMobileCenteredId(PROJECTS_DATA[0].id); return; }
        const containerCenter = container.getBoundingClientRect().top + container.clientHeight / 2;
        let closestId = null; let minDistance = Infinity;
        Array.from(container.children).forEach((child) => {
            if(!child.id) return; 
            const rect = child.getBoundingClientRect();
            const childCenter = rect.top + rect.height / 2;
            const distance = Math.abs(containerCenter - childCenter);
            if (distance < minDistance) { minDistance = distance; closestId = parseInt(child.id); }
        });
        if (minDistance < 300) { setMobileCenteredId(closestId); }
    };
    const container = containerRef.current;
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [isMobile]);

  // Shared Button Style
  const buttonStyle = {
    background: '#333',
    border: '1px solid #33333354',
    color: '#fff',
    padding: '10px 20px',
    borderRadius: '30px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    letterSpacing: '1.5px',
    fontWeight: 'bold',
    fontFamily: '"Courier New", monospace',
    minWidth: '130px',
    textAlign: 'center',
    marginLeft: isMobile ? '7.5%' : '0px',
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', background: '#fff', overflow: 'hidden' }}>
      
      {/* 1. Loading Screen */}
      <LoadingScreen onComplete={() => setLoadingFinished(true)} />

      {/* 2. Intro Animation (Only after loading) */}
      {loadingFinished && (
          <IntroOverlay onComplete={() => setIntroFinished(true)} />
      )}

      {/* Background Blur Layer */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 9, pointerEvents:'none' }}>
         <AnimatePresence>
            {activeProject && (
                <motion.div 
                    key={activeProject.image} 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }} 
                    transition={{ duration: 0.5 }} 
                    style={{ 
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                        background: `white`, 
                        backgroundSize: 'cover', 
                        backgroundPosition: 'center', 
                        filter: 'blur(50px) brightness(1) saturate(1)' 
                    }} 
                />
            )}
         </AnimatePresence>
      </div>

      {/* Main Grid Container - Revealed after intro */}
      <motion.div 
        ref={containerRef}
        className="hide-scrollbar"
        initial={{ opacity: 0 }}
        animate={{ opacity: introFinished ? 1 : 0 }}
        transition={{ duration: 1 }}
        style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', 
            gap: isMobile ? '60px' : '4vw', 
            width: '100%',
            height: '100%', 
            overflowY: 'auto', 
            position: 'relative',
            zIndex: 5,
            opacity: activeProject ? 0.1 : 1, 
            pointerEvents: activeProject || !introFinished ? 'none' : 'auto',
            padding: isMobile ? '35vh 20px 40vh 20px' : '5vh 0 10vh 0',
            maxWidth: '1800px',
            margin: '0 auto',
            touchAction: 'pan-y', 
            boxSizing: 'border-box'
        }}
      >
        {PROJECTS_DATA.map((project, idx) => (
            <GridItem 
                key={`${project.id}-${idx}`} 
                id={project.id} 
                project={project} 
                isMobile={isMobile} 
                isMobileActive={isMobile && mobileCenteredId === project.id} 
                onClick={() => setActiveProject(project)} 
            />
        ))}
      </motion.div>

      {/* Expanded Project Overlay */}
      <AnimatePresence>
        {activeProject && (
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'center', paddingTop: isMobile ? '4%' : 0 }}>
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }} 
                    exit={{ scale: 0.95, opacity: 0 }} 
                    transition={{ duration: 0.3 }} 
                    style={{ 
                        display: 'flex', 
                        flexDirection: isMobile ? 'column-reverse' : 'row', 
                        width: isMobile ? '96%' : '95%', 
                        maxWidth: '1600px', 
                        height: isMobile ? 'auto' : '80vh', 
                        maxHeight: isMobile ? '85vh' : 'unset', 
                        overflowY: isMobile ? 'auto' : 'visible', 
                        alignItems: 'center', gap: '5vw', 
                        background: 'transparent', 
                        padding: isMobile ? '20px' : '0 40px', 
                        paddingBottom: isMobile ? '100px' : '0' 
                    }} 
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Left: Text & Buttons */}
                    <div style={{ flex: 1, paddingRight: isMobile ? 0 : '20px', paddingLeft: isMobile ? '0' : '30px', textAlign: 'justify', color: '#111', textShadow: '0 2px 20px rgba(255,255,255,0.8)' }}>
                        <h1 style={{ fontSize: isMobile ? '2.5rem' : '4rem', margin: 0, fontWeight: 300, letterSpacing: '-2px', textTransform:'uppercase', textAlign:'left', marginLeft: isMobile ? '7.5%' : '0px' }}>
                            <DecoderText text={activeProject.title} start={true} delay={0} />
                        </h1>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#333', margin: '15px 0', letterSpacing:'2px', textAlign:'left' }}>
                            <DecoderText text={activeProject.location} start={true} delay={200} />
                        </h3>
                        <p style={{ fontSize: isMobile ? '1rem' : '1.1rem', lineHeight: 1.6, color: '#000', fontWeight: 500, minHeight:'120px', maxWidth: isMobile ? '85%' : '100%',marginLeft: isMobile ? '7.5%' : '10px', textAlign: 'justify'   }}>
                            <DecoderText text={activeProject.desc} start={true} delay={400} />
                        </p>
                        
                        <div style={{ marginTop: '30px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                            
                            <motion.button
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                onClick={(e) => { e.stopPropagation(); setActiveProject(null); }}
                                style={buttonStyle}
                                whileHover={{ backgroundColor: '#fff', color: '#333' }}
                            >
                                CLOSE
                            </motion.button>
                          <motion.button
                            initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                style={buttonStyle}
                                whileHover={{ backgroundColor: '#fff', color: '#333' }}
                            >
                                <Link to="/arc/vrtour" style={{ color: 'inherit', textDecoration: 'none', display: 'block', width: '100%', height: '100%' }}> 
                   
                                 WEB VR EXPERIENCE
                                </Link>
                               
                            </motion.button>
                        </div>
                    </div>

                    {/* Right: Slideshow */}
                    <div style={{ flexShrink: 0, width: isMobile ? '90%' : '75vh', height: isMobile ? '40vh' : '75vh', overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.3)', cursor: 'pointer', marginBottom: isMobile ? '20px' : '0' }} onClick={() => setActiveProject(null)}>
                        <ProjectSlideshow slides={activeProject.slides} video={activeProject.video} paused={showFullScreen || isPaused} />
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      {/* Full Screen Viewer */}
      <AnimatePresence>
        {showFullScreen && activeProject && (
            <FullScreenImageViewer 
                images={activeProject.slides} 
                initialIndex={0} 
                onClose={() => setShowFullScreen(false)} 
            />
        )}
      </AnimatePresence>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}