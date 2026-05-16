import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture, OrbitControls, ScrollControls, useScroll, Scroll, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';

// ==========================================
// ⚙️ DATA & ASSETS
// ==========================================
const IMAGES = {
  flat: "/images/ARC/TJ_First.webp",
  scenes: [
    "/images/ARC/TJ_360_01.webp",
    "/images/ARC/TJ_360_02.webp",
    "/images/ARC/TJ_360_01.webp",
    "/images/ARC/TJ_360_02.webp"
  ]
};

const SCENE_TEXTS = [
  { title: "BIOPHILIC THRESHOLD", desc: "Blurring the boundary between inside and out, inviting nature’s rhythm to flow seamlessly through the built environment." },
  { title: "SOLAR ATRIUM", desc: "Harvesting natural light to sculpt space, creating a breathing core that enhances well-being and reduces energy demand." },
  { title: "ORGANIC SANCTUARY", desc: "A restorative retreat wrapped in natural materials, fostering a deep, quiet dialogue between human comfort and the landscape." },
  { title: "ECOLOGICAL HORIZON", desc: "An elevated green oasis that restores biodiversity to the skyline, merging urban living with the tranquility of nature." }
];

// لیست پروژه ها
const PROJECTS_DATA = [
  {
    id: 1,
    title: "TAJVAND VILLA",
    location: "Ajman, UAE",
    image: "/images/ARC/TJ/TJ_01.webp", 
    desc: "The architectural design of this villa in Ajman is a sophisticated integration of minimalist modernism and climatic responsiveness. By prioritizing strategic orientation, the primary openings are positioned within the building’s self-shaded zones to minimize direct solar gain, while the structural layers on the sun-exposed facades act as a thermal shield with minimal apertures. This climate-conscious approach is complemented by a stark white palette for high albedo and a layout that strictly honors Islamic privacy (Mahramiyat) through layered entrances and a clear separation of public and private realms. Internally, the infusion of natural elements and authentic Persian carpets artfully balances the minimalist aesthetic, introducing a sense of cultural warmth and soul to the serene, light-filled spaces that overlook breathtaking natural views.",
    slides: [
      "/images/ARC/TJ/TJ_00.webp",
      "/images/ARC/TJ/TJ_01.webp",
      "/images/ARC/TJ/TJ_02.webp",
      "/images/ARC/TJ/TJ_03.webp",
      "/images/ARC/TJ/TJ_04.webp",
      "/images/ARC/TJ/TJ_05.webp",
      "/images/ARC/TJ/TJ_06.webp",
      "/images/ARC/TJ/TJ_07.webp",
      "/images/ARC/TJ/TJ_08.webp",
      "/images/ARC/TJ/TJ_09.webp",
      "/images/ARC/TJ/TJ_10.webp",
      "/images/ARC/TJ/TJ_11.webp",
      "/images/ARC/TJ/TJ_12.webp",
      "/images/ARC/TJ/TJ_13.webp",
      "/images/ARC/TJ/TJ_14.webp",
      "/images/ARC/TJ/TJ_15.webp",
      "/images/ARC/TJ/TJ_16.webp",
      "/images/ARC/TJ/TJ_17.webp",
      "/images/ARC/TJ/TJ_18.webp"
    ]
  },
  {
    id: 2,
    title: "FANIRAN FACTORY RENOVATION",
    location: "Tehran, Iran",
    image: "/images/ARC/FN/FN_22.webp",
    desc: "The redesign and renovation of the Fan Iran factory represents a powerful synergy between forty years of industrial heritage and a forward-looking, innovative vision. This project went beyond mere structural updates; it was a strategic reimagining aimed at breathing new life into the facility. By integrating modern architectural concepts and dynamic design principles, we have infused the engineering sector with a sense of vitality and youthful energy. This comprehensive overhaul—spanning the entire interior, the exterior facade, and the main entrance—not only honors the factory’s established identity but also fosters a collaborative environment designed to enhance human interaction and operational efficiency, positioning Fan Iran to embrace a high-tech future with renewed momentum.",
    slides: [
      "/images/ARC/FN/FN_00.webp",
      "/images/ARC/FN/FN_01.webp",
      "/images/ARC/FN/FN_02.webp",
      "/images/ARC/FN/FN_03.webp",
      "/images/ARC/FN/FN_04.webp",
      "/images/ARC/FN/FN_05.webp",
      "/images/ARC/FN/FN_06.webp",
      "/images/ARC/FN/FN_07.webp",
      "/images/ARC/FN/FN_08.webp",
      "/images/ARC/FN/FN_09.webp",
      "/images/ARC/FN/FN_10.webp",
      "/images/ARC/FN/FN_11.webp",
      "/images/ARC/FN/FN_12.webp",
      "/images/ARC/FN/FN_13.webp",
      "/images/ARC/FN/FN_14.webp",
      "/images/ARC/FN/FN_15.webp",
      "/images/ARC/FN/FN_16.webp",
      "/images/ARC/FN/FN_17.webp",
      "/images/ARC/FN/FN_18.webp",
      "/images/ARC/FN/FN_19.webp",
      "/images/ARC/FN/FN_20.webp",
      "/images/ARC/FN/FN_21.webp",
      "/images/ARC/FN/FN_22.webp",
      "/images/ARC/FN/FN_23.webp",
      "/images/ARC/FN/FN_24.webp",
      "/images/ARC/FN/FN_25.webp",
      "/images/ARC/FN/FN_26.webp"
    ]
  },
  {
    id: 3,
    title: "YOUSEF ABAD RESIDENCE",
    location: "Tehran, Iran",
    image: "/images/ARC/YA/YA_04.webp",
    desc: "The Yosef Abad residential project is a bespoke architectural journey characterized by a commitment to finding the perfect aesthetic balance. To achieve the ideal vision, multiple facade concepts in diverse styles were meticulously developed and analyzed. The final selection features a sophisticated combination of stone and brick, blending modern architectural lines with timeless textures. Comprising 5 residential floors above ground and 4 basement levels dedicated to parking and amenities, the project encompasses a comprehensive design of the exterior, landscaping, and interiors—including the private pool and wellness areas. Every detail has been crafted to elevate the urban living experience through a seamless integration of form, function, and material warmth.",
    slides: [
      "/images/ARC/YA/YA_01.webp",
      "/images/ARC/YA/YA_02.webp",
      "/images/ARC/YA/YA_03.webp",
      "/images/ARC/YA/YA_04.webp",
      "/images/ARC/YA/YA_05.webp",
      "/images/ARC/YA/YA_06.webp",
      "/images/ARC/YA/YA_07.webp",
      "/images/ARC/YA/YA_08.webp",
      "/images/ARC/YA/YA_09.webp",
      "/images/ARC/YA/YA_10.webp",
      "/images/ARC/YA/YA_11.webp",
      "/images/ARC/YA/YA_12.webp",
      "/images/ARC/YA/YA_13.webp",
      "/images/ARC/YA/YA_14.webp",
      "/images/ARC/YA/YA_15.webp",
      "/images/ARC/YA/YA_21.webp",
      "/images/ARC/YA/YA_22.webp",
      "/images/ARC/YA/YA_23.webp", 
      "/images/ARC/YA/YA_24.webp",       
      "/images/ARC/YA/YA_25.webp", 
      "/images/ARC/YA/YA_26.webp", 
      "/images/ARC/YA/YA_27.webp", 
      "/images/ARC/YA/YA_28.webp", 
      "/images/ARC/YA/YA_29.webp", 
      "/images/ARC/YA/YA_30.webp", 
      "/images/ARC/YA/YA_31.webp", 
      "/images/ARC/YA/YA_32.webp"

    ]
  },
  {
    id: 4,
    title: "SIAHKAL VILLA",
    location: "Siahkal, Iran",
    image: "/images/ARC/SK/SK_01.webp", 
    video: "/Videos/VID_ARC_SK.webm",
    desc: "The design of this villa in the heart of Siahkal’s pristine wilderness is a sophisticated synergy between modern architecture and the forest ecosystem, offering an immersive 360-degree panoramic view of the surrounding landscape. Committed to sustainability and minimizing the carbon footprint, the structure utilizes indigenous and natural materials to forge an organic bond with its site. Simultaneously, the building’s orientation is meticulously engineered based on bioclimatic requirements, accounting for Caspian humidity, optimal solar gain, and the mitigation of prevailing winds and seasonal rains. By incorporating expansive terraces and maximal openings, the project blurs the boundary between interior and exterior, elevating the occupant's physical and visual interaction with the forest atmosphere to its zenith.",
    slides: [
      "/images/ARC/SK/SK_01.webp",
      "/images/ARC/SK/SK_02.webp",
      "/images/ARC/SK/SK_03.webp",
      "/images/ARC/SK/SK_04.webp",
      "/images/ARC/SK/SK_05.webp",
      "/images/ARC/SK/SK_06.webp",
      "/images/ARC/SK/SK_07.webp",
      "/images/ARC/SK/SK_08.webp",
      "/images/ARC/SK/SK_09.webp",
      "/images/ARC/SK/SK_10.webp",
      "/images/ARC/SK/SK_11.webp",
      "/images/ARC/SK/SK_12.webp",
      "/images/ARC/SK/SK_13.webp",
      "/images/ARC/SK/SK_14.webp",
      "/images/ARC/SK/SK_15.webp",
      "/images/ARC/SK/SK_16.webp",
      "/images/ARC/SK/SK_17.webp",
      "/images/ARC/SK/SK_18.webp",
      "/images/ARC/SK/SK_19.webp",
     "/Videos/VID_ARC_SK.webm"

    ]
  },
  {
  id: 5,
    title: "MOTELQU VILLA RENOVATION",
    location: "Motelqu, Iran",
    image: "/images/ARC/MQ/MQ_08.webp",
    video: "/Videos/VID_ARC_MQ.webm",
    desc: "The renovation and redesign of this Motel Goo villa honors the building's original classical identity while seamlessly integrating modern standards of living. By blending timeless aesthetics with Smart Building Systems (BMS) and advanced material science, the project achieves a high level of climatic sustainability and operational efficiency, specifically tailored to the humid coastal environment. This revitalization prioritizes a premium user experience, ensuring that the grandeur of classical architecture is supported by cutting-edge technology to deliver the highest possible quality of life for its residents.",
    slides: [
      "/images/ARC/MQ/MQ_01.webp",
      "/images/ARC/MQ/MQ_02.webp",
      "/images/ARC/MQ/MQ_03.webp",
      "/images/ARC/MQ/MQ_04.webp",
      "/images/ARC/MQ/MQ_05.webp",
      "/images/ARC/MQ/MQ_06.webp",
      "/images/ARC/MQ/MQ_07.webp",
      "/images/ARC/MQ/MQ_08.webp",
      "/images/ARC/MQ/MQ_09.webp",
      "/images/ARC/MQ/MQ_10.webp",
      "/images/ARC/MQ/MQ_11.webp",
      "/images/ARC/MQ/MQ_12.webp",
      "/images/ARC/MQ/MQ_13.webp",
      "/images/ARC/MQ/MQ_14.webp",
      "/images/ARC/MQ/MQ_15.webp",
      "/images/ARC/MQ/MQ_16.webp",
      "/images/ARC/MQ/MQ_17.webp",
      "/images/ARC/MQ/MQ_18.webp",
      "/images/ARC/MQ/MQ_19.webp",
      "/images/ARC/MQ/MQ_20.webp",
      "/images/ARC/MQ/MQ_21.webp",
      "/images/ARC/MQ/MQ_22.webp",
      "/Videos/VID_ARC_MQ.webm"
    ]
  },
  {
    id: 6,
    title: "OTHER PRIVATE PROJECTS ",
    location: "Various Locations",
    image: "/images/ARC/OT/OT_01.webp",
    desc: "A collection of private architectural projects that, while not publicly showcased, represent a significant portion of our design portfolio. These projects encompass a range of residential and commercial spaces, each tailored to the unique needs and visions of our clients. Due to confidentiality agreements, we are unable to share specific details of these works, but they have been instrumental in shaping our design philosophy and expertise.",
    slides: [
      "/images/ARC/OT/OT_01.webp",
      "/images/ARC/OT/OT_02.webp",
      "/images/ARC/OT/OT_03.webp",
      "/images/ARC/OT/OT_04.webp",
      "/images/ARC/OT/OT_05.webp",
      "/images/ARC/OT/OT_06.webp",
      "/images/ARC/OT/OT_07.webp",
      "/images/ARC/OT/OT_08.webp",
      "/images/ARC/OT/OT_09.webp",
      "/images/ARC/OT/OT_10.webp",
      "/images/ARC/OT/OT_11.webp",
      "/images/ARC/OT/OT_12.webp",
      "/images/ARC/OT/OT_13.webp",
      "/images/ARC/OT/OT_14.webp",
      "/images/ARC/OT/OT_15.webp",
      "/images/ARC/OT/OT_16.webp",
      "/images/ARC/OT/OT_17.webp",
      "/images/ARC/OT/OT_18.webp",
      "/images/ARC/OT/OT_19.webp",
      "/images/ARC/OT/OT_20.webp",
      "/images/ARC/OT/OT_21.webp",
      "/images/ARC/OT/OT_22.webp",
      "/images/ARC/OT/OT_23.webp",
      "/images/ARC/OT/OT_24.webp",
      "/images/ARC/OT/OT_25.webp",
      "/images/ARC/OT/OT_26.webp",
      "/images/ARC/OT/OT_27.webp"
    ]
  },
  //{
    //id: 7,
    //title: "SAADAT ABAD RESIDENCE ",
    //location: "Tehran, Iran",
    //image: "/images/ARC/TJ_First.webp",
    //desc: "Experiential luxury resort. The design challenges the conventional architecture of high-rise towers.",
    //slides: ["/images/ARC/TJ/TJ_2.webp", "/images/ARC/TJ/TJ_4.webp", "/images/ARC/TJ/TJ_6.webp"]
  //},
  //{
    //id: 8,
    //title: "MOTELQU VILLA RENOVATION",
    //location: "Motelqu, Iran",
    //image: "/images/ARC/TJ/TJ_2.webp",
    //desc: "Standing tall at the gateway to the world's largest man-made marina. A symbol of modern architectural prowess.",
    //slides: ["/images/ARC/TJ/TJ_1.webp", "/images/ARC/TJ/TJ_3.webp", "/images/ARC/TJ/TJ_5.webp"]
 // }
];

// 🟢 هوک تشخیص موبایل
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
// 🕹️ MOBILE JOYSTICK
// ==========================================
function MobileJoystick({ setMousePos }) {
    const [thumbPos, setThumbPos] = useState({ x: 0, y: 0 });
    const joystickRef = useRef(null);
    const maxRadius = 40; 

    const handleMove = (clientX, clientY) => {
        if (!joystickRef.current) return;
        const rect = joystickRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = clientX - centerX;
        const dy = clientY - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const clampedDistance = Math.min(distance, maxRadius);
        const angle = Math.atan2(dy, dx);
        const x = Math.cos(angle) * clampedDistance;
        const y = Math.sin(angle) * clampedDistance;
        setThumbPos({ x, y });
        setMousePos({ x: (x / maxRadius), y: (y / maxRadius) }); 
    };

    const handleEnd = () => {
        setThumbPos({ x: 0, y: 0 });
        setMousePos({ x: 0, y: 0 }); 
    };

    const onTouchStart = () => {};
    const onTouchMove = (e) => {
        e.preventDefault(); 
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = () => handleEnd();

    return (
        <div style={{
            position: 'fixed', bottom: '40px', left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 60
        }}>
            <div 
                ref={joystickRef}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                style={{
                    width: '100px', height: '100px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: 'rgba(0,0,0,0.1)',
                    backdropFilter: 'blur(2px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: '10px',
                    position: 'relative'
                }}
            >
                <motion.div 
                    style={{
                        width: '40px', height: '40px',
                        background: 'rgba(255,255,255,0.4)', 
                        borderRadius: '50%',
                        position: 'absolute',
                        boxShadow: '0 0 10px rgba(255,255,255,0.1)'
                    }}
                    animate={{ x: thumbPos.x, y: thumbPos.y }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }} 
                />
            </div>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontFamily: '"Courier New", monospace', fontSize: '0.7rem', letterSpacing: '2px' }}>ROTATE</span>
        </div>
    );
}

// ==========================================
// 🧊 360 SCENE
// ==========================================
function Scene360({ scrollOffset, mousePos, isMobile }) {
  const textures = useTexture(IMAGES.scenes);
  textures.forEach(t => t.colorSpace = THREE.SRGBColorSpace);
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (groupRef.current) {
        if (isMobile) {
            groupRef.current.rotation.y += mousePos.x * 1.5 * delta; 
            groupRef.current.rotation.x += mousePos.y * 1.0 * delta; 
            groupRef.current.rotation.x = THREE.MathUtils.clamp(groupRef.current.rotation.x, -0.5, 0.5);
        } else {
            groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, mousePos.x * 0.2, 0.05);
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, mousePos.y * 0.1, 0.05);
        }
    }
  });

  const calculateOpacity = (index) => {
    const start = 0.2 + (index * 0.18); 
    const end = start + 0.18;
    if (scrollOffset < start) return THREE.MathUtils.smoothstep(scrollOffset, start - 0.1, start);
    if (scrollOffset > end) return 1 - THREE.MathUtils.smoothstep(scrollOffset, end, end + 0.1);
    return 1;
  };

  return (
    <group ref={groupRef}>
      {textures.map((tex, i) => (
        <mesh key={i} scale={[-1, 1, 1]} rotation={[0, -Math.PI / 2, 0]}>
          <sphereGeometry args={[500 - i, 60, 40]} />
          <meshBasicMaterial 
            map={tex} 
            side={THREE.BackSide} 
            transparent 
            opacity={calculateOpacity(i)} 
            depthWrite={false} 
          />
        </mesh>
      ))}
    </group>
  );
}

// ==========================================
// 🎮 EXPERIENCE MANAGER
// ==========================================
function ExperienceManager({ setUiState }) {
  const scroll = useScroll();

  useFrame(() => {
    const r = scroll.offset;
    const flatImageOp = 1 - scroll.range(0, 0.15);

    let activeSceneIndex = -1;
    let showSidePanel = false;

    if (r > 0.25 && r < 0.38) { activeSceneIndex = 0; showSidePanel = true; }
    else if (r > 0.43 && r < 0.56) { activeSceneIndex = 1; showSidePanel = true; }
    else if (r > 0.61 && r < 0.74) { activeSceneIndex = 2; showSidePanel = true; }
    else if (r > 0.79 && r < 0.90) { activeSceneIndex = 3; showSidePanel = true; }
    else { showSidePanel = false; }

    if (activeSceneIndex === -1) activeSceneIndex = 0; 

    const showGallery = r > 0.95;

    setUiState({
      flatImageOp,
      activeSceneIndex,
      showSidePanel,
      scrollFor360: r,
      showGallery
    });
  });

  return null;
}

// ==========================================
// 🎞️ SLIDESHOW COMPONENT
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
    const isVideo = currentSlide.endsWith('.webm');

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
                    position: 'absolute', bottom: '10vh', left: '50%', transform: 'translateX(-50%)',
                    display: 'flex', alignItems: 'center', gap: '30px',
                    padding: '5px 30px',
                    borderRadius: '50px',
                    background: 'rgba(65, 63, 63, 0.43)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.73)',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                    zIndex: 101
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <span onClick={handlePrev} style={{ cursor: 'pointer', color: '#ffffffd8', fontSize: '1.3rem', userSelect: 'none' }}>←</span>
                <span onClick={onClose} style={{ cursor: 'pointer', color: '#ffffffd8', fontSize: '1.1rem', lineHeight: '0' ,  userSelect: 'none' }}>✕</span>
                <span onClick={handleNext} style={{ cursor: 'pointer', color: '#ffffffd8', fontSize: '1.3rem', userSelect: 'none' }}>→</span>
            </div>
        </motion.div>,
        document.body
    );
}

// ==========================================
// 🔲 FULL PAGE GRID GALLERY
// ==========================================
function FullPageGridGallery({ isMobile, projectId, isPaused }) {
  const [activeProject, setActiveProject] = useState(null);
  const [mobileCenteredId, setMobileCenteredId] = useState(null);
  const [showFullScreen, setShowFullScreen] = useState(false);
  const containerRef = useRef(null);
  
  const scroll = useScroll(); 
  const [enableInternalScroll, setEnableInternalScroll] = useState(false);

  useEffect(() => {
    if (projectId) {
      const project = PROJECTS_DATA.find(p => p.id === projectId);
      if (project) {
        setActiveProject(project);
        if (scroll && scroll.el) {
          const offset = 1;
          scroll.el.scrollTop = offset * (scroll.el.scrollHeight - scroll.el.clientHeight);
        }
      }
    }
  }, [projectId, scroll.el]);

  // Handle ESC to close project (only if gallery is not open)
  useEffect(() => {
    const handleKeyDown = (e) => {
        if (e.key === 'Escape' && activeProject && !showFullScreen) {
            setActiveProject(null);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, showFullScreen]);

  const bgImage = activeProject ? activeProject.image : null;

  useFrame(() => {
    if (isMobile) {
        const atBottom = scroll.offset > 0.99;
        if (atBottom !== enableInternalScroll) {
            setEnableInternalScroll(atBottom);
        }
    }
  });

  // 🟢 رفع باگ موبایل: تنظیم پیش‌فرض پروژه اول به عنوان آیتم وسط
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
        // 🟢 فیکس: اگر اسکرول در بالای صفحه (کمتر از ۵۰ پیکسل) بود، پروژه اول را فعال کن
        if (container.scrollTop < 50) {
            setMobileCenteredId(PROJECTS_DATA[0].id);
            return; 
        }
        const containerCenter = container.getBoundingClientRect().top + container.clientHeight / 2;
        
        let closestId = null;
        let minDistance = Infinity;

        Array.from(container.children).forEach((child) => {
            if(!child.id) return; 
            const rect = child.getBoundingClientRect();
            const childCenter = rect.top + rect.height / 2;
            const distance = Math.abs(containerCenter - childCenter);

            if (distance < minDistance) {
                minDistance = distance;
                closestId = parseInt(child.id);
            }
        });

        if (minDistance < 300) { // افزایش محدوده تشخیص برای اطمینان
            setMobileCenteredId(closestId);
        }
    };

    const container = containerRef.current;
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [isMobile]);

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
    textAlign: 'center'
  };

  return (
    <div style={{ 
        position: 'relative', width: '100%', minHeight: '100vh', 
        background: '#fff', 
        padding: isMobile ? '0' : '5vh 5vw', 
        boxSizing: 'border-box',
        overflow: 'hidden'
    }}>
      
      {/* Background */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents:'none' }}>
         <AnimatePresence>
            {bgImage && (
                <motion.div
                    key={bgImage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        background: `transparent`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(50px) brightness(0) saturate(1)',
                    }}
                />
            )}
         </AnimatePresence>
      </div>

      {/* Grid Container */}
      <motion.div 
        ref={containerRef}
        className="hide-scrollbar"
        style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', 
            gap: isMobile ? '0px' : '4vw', 
            width: '100%',
            height: '100vh',
            overflowY: isMobile ? (enableInternalScroll ? 'auto' : 'hidden') : 'auto',
            position: 'relative',
            zIndex: 5,
            opacity: activeProject ? 0.1 : 1, 
            transition: 'opacity 0.4s ease',
            pointerEvents: activeProject ? 'none' : 'auto',
            padding: isMobile ? '0vh 20px 20vh 20px' : '0', // پدینگ نرمال برای موبایل
            maxWidth: '1800px',
            margin: '100'
        }}
      >
        {PROJECTS_DATA.map((project, idx) => (
            <GridItem 
                key={`${project.id}-${idx}`} 
                id={project.id} 
                project={project} 
                isMobile={isMobile}
                // اگر موبایل است و هنوز اسکرول نشده، اولی فعال باشد، در غیر این صورت بر اساس محاسبه اسکرول
                isMobileActive={isMobile && mobileCenteredId === project.id}
                onClick={() => setActiveProject(project)} 
            />
        ))}
        {!isMobile && <div style={{ height: '20vh', width:'100%', gridColumn: '1/-1' }}></div>}
      </motion.div>

      {/* Expanded Overlay */}
      <AnimatePresence>
        {activeProject && (
            <div 
                style={{ 
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                    zIndex: 10, display: 'flex', 
                    alignItems: isMobile ? 'flex-start' : 'center', 
                    justifyContent: 'center',
                    paddingTop: isMobile ? '4%' : 0
                }}
            >
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0.5 }}
                    transition={{ duration: 0.2 }}
                    style={{ 
                        display: 'flex', 
                        flexDirection: isMobile ? 'column-reverse' : 'row',
                        width: isMobile ? '96%' : '95%', 
                        maxWidth: '75vw', 
                        height: isMobile ? 'auto' : '80vh', 
                        maxHeight: isMobile ? '85vh' : 'unset',
                        overflowY: isMobile ? 'auto' : 'visible',
                        alignItems: 'center', gap: '5vw',
                        background: 'transparent', 
                        padding: isMobile ? '20px' : '0 40px',
                        paddingBottom: isMobile ? '100px' : '0', 
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    
                    <div style={{ 
                        flex: 1, 
                        paddingRight: isMobile ? 0 : '20px', 
                        paddingLeft: isMobile ? '0' : '30px', 
                        textAlign: 'justify', 
                        color: '#111', 
                        textShadow: '0 2px 20px rgba(255,255,255,0.8)' 
                    }}>
                        <h1 style={{ fontSize: isMobile ? '1.5rem' : '2rem', margin: 0, fontWeight: 200, letterSpacing: '-2px', textTransform:'uppercase', textAlign:'left', marginLeft: isMobile ? '10px' : '-70px' }}>
                            <DecoderText text={activeProject.title} start={true} delay={0} />
                        </h1>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 300, color: '#333', margin: '15px 0', letterSpacing:'2px', textAlign:'left',  marginLeft: isMobile ? '10px' : '-70px' }}>
                        <DecoderText text={activeProject.location} start={true} delay={400} />
                        </h3>
                        <p style={{ fontSize: isMobile ? '1rem' : '1rem', lineHeight: 1.6, color: '#000', fontWeight: 200, minHeight:'120px',  width:isMobile? '100%':'110%', textAlign:'justify', marginLeft: isMobile ? '0px' : '-70px' }}>
                            <DecoderText text={activeProject.desc} start={true} delay={400} />
                        </p>

                        <div style={{ marginTop: '30px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                            <motion.button
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                onClick={(e) => { e.stopPropagation(); setShowFullScreen(true); }}
                                style={buttonStyle}
                                whileHover={{ backgroundColor: '#fff', color: '#333' }}
                            >
                                VIEW GALLERY
                            </motion.button>
                  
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
                        </div>
                    </div>

                    <div style={{ 
                        flexShrink: 0, 
                        width: isMobile ? '100%' : '75vh', 
                        height: isMobile ? '40vh' : '75vh', 
                        overflow: 'hidden', 
                        boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
                        cursor: 'pointer',
                        marginBottom: isMobile ? '20px' : '10%'
                    }} onClick={() => setActiveProject(null)}>
                        <ProjectSlideshow slides={activeProject.slides} video={activeProject.video} paused={showFullScreen || isPaused} />
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFullScreen && activeProject && (
            <FullScreenImageViewer 
                images={activeProject.slides} 
                initialIndex={0} 
                onClose={() => setShowFullScreen(false)} 
            />
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// 🔲 GRID ITEM
// ==========================================
function GridItem({ project, onClick, isMobile, isMobileActive, id }) {
    const [isHovered, setIsHovered] = useState(false);
    const isActive = isMobile ? isMobileActive : isHovered;

    return (
        <motion.div
            id={id}
            style={{
                position: 'relative',
                width: '100%',
                paddingBottom: '100%', 
                backgroundColor: '#ffffff',
                cursor: 'pointer',
                overflow: 'hidden'
            }}
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            animate={{ scale: isActive ? (isMobile ? 0.95 : 1.2) : (isMobile ?0.8 : 1.02) }}
            transition={{ duration: 0.4 }}
        >
            <div style={{ 
                position: 'absolute', top: '10%', left:  (isMobile ? '10%' : '15%'), 
                width: '70%', height: '70%' 
            }}>
                <motion.img 
                    src={project.image} 
                    alt="" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    animate={{ 
                        filter: isActive ? 'grayscale(0%)' : 'grayscale(100%)',
                        scale: isActive ? 1 : 0.95,
                    }}
                    transition={{ duration: 0.4 }}
                />
            </div>
            
            <div style={{
                position: 'absolute', bottom: 0, left: (isMobile ? '-3%' : '0%'), 
                width: '100%', height: '20%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundColor: 'transparent'
            }}>
                <AnimatePresence>
                    {isActive && (
                        <div style={{
                            textAlign: 'center',
                            color: '#777', 
                            fontSize: '0.75rem', 
                            fontFamily: '"Courier New", monospace', 
                            letterSpacing: '2px',
                            pointerEvents: 'none'
                        }}>
                            <DecoderText text={project.title} start={true} />
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}

// ==========================================
// 🎬 MAIN COMPONENT
// ==========================================
export default function ARC() {
  const [uiState, setUiState] = useState({
    flatImageOp: 1,
    activeSceneIndex: 0,
    showSidePanel: false,
    scrollFor360: 0,
    showGallery: false
  });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false); 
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
    const timer = setTimeout(() => setIsLoaded(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleMove = (e) => {
      if (!isMobile) {
        setMousePos({
            x: (e.clientX / window.innerWidth) * 2 - 1,
            y: -(e.clientY / window.innerHeight) * 2 + 1
        });
      }
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [isMobile]);

  const showTourButton = uiState.flatImageOp < 0.1 && !uiState.showGallery;

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', position: 'relative', overflow: 'hidden', touchAction: 'pan-y' }}>
      
      {/* LOADING OVERLAY */}
      <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: '#fff', 
          zIndex: 9999,
          opacity: isLoaded ? 0 : 1, 
          pointerEvents: isLoaded ? 'none' : 'all',
          transition: 'opacity 1s ease',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
          <motion.div 
            style={{ width: '150px', height: '2px', background: '#eee', position: 'relative', overflow:'hidden' }}
          >
             <motion.div 
                style={{ width: '100%', height: '100%', background: '#000', position: 'absolute', left: 0 }}
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
             />
          </motion.div>
      </div>

      <Canvas camera={{ position: [0, 0, 0.1], fov: 75 }}>
        {!isMobile && (
            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.05} rotateSpeed={-0.5} />
        )}
        
        <ScrollControls pages={10} damping={0.3}>
          <Scene360 scrollOffset={uiState.scrollFor360} mousePos={mousePos} isMobile={isMobile} />
          <ExperienceManager setUiState={setUiState} />
          
          <Scroll html style={{ width: '100%' }}>
            <div style={{ height: '900vh' }}></div>
            <div style={{ 
              width: '100vw', minHeight: '100vh', 
              position: 'relative',
              background: '#fff'
            }}>
               <FullPageGridGallery isMobile={isMobile} projectId={projectId} isPaused={isPaused} />
            </div>
          </Scroll>
        </ScrollControls>
        <Preload all />
      </Canvas>

      {/* Intro Flat Image */}
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundImage: `url(${IMAGES.flat})`, backgroundSize: 'cover', backgroundPosition: 'center',
        opacity: uiState.flatImageOp, pointerEvents: 'none', zIndex: 10,
        display: uiState.flatImageOp <= 0 ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', color: '#fff', textShadow: '0 5px 15px rgba(0,0,0,0.5)' }}>
          <h1 style={{ fontSize: isMobile ? '10vw' : '6vw', fontWeight: 200, letterSpacing: '8px', margin: 0 }}>
             <DecoderText text="ARCHITECTURAL" start={isLoaded} delay={500} />
          </h1>
          <p style={{ fontSize: isMobile ? '1rem' : '1.5rem', letterSpacing: '4px', marginTop: '10px' }}>
             <DecoderText text="IMMERSIVE EXPERIENCE" start={isLoaded} delay={1500} />
          </p>
        </div>
      </div>

      {/* Side Glass Panels */}
      <AnimatePresence>
        {uiState.showSidePanel && (
          <motion.div
            key={uiState.activeSceneIndex}
            initial={isMobile ? { y: 100, opacity: 0 } : { x: -50, opacity: 0 }}
            animate={isMobile ? { y: 0, opacity: 1 } : { x: 0, opacity: 1 }}
            exit={isMobile ? { y: 100, opacity: 0 } : { x: -50, opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{
              position: 'fixed', 
              top: isMobile ? 'auto' : 0, 
              bottom: isMobile ? '20vh' : 'auto', 
              left: isMobile ? '10%' : 0, 
              right: isMobile ? '10%' : 0, 
              width: isMobile ? '72%' : '30vw', 
              height: isMobile ? 'auto' : '100vh',
              maxHeight: isMobile ? '35vh' : '100vh',
              background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(20px)',
              borderRight: isMobile ? 'none' : '1px solid rgba(255,255,255,0.1)', 
              borderTop: isMobile ? '1px solid rgba(255,255,255,0.1)' : 'none',
              zIndex: 20, pointerEvents: 'none',
              display: 'flex', alignItems: 'center', padding: '4vw', color: '#fff',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)'
            }}
          >
            <div>
              <h2 style={{ fontSize: isMobile ? '2rem' : '2rem', fontWeight: 200, margin: 0, lineHeight: 1 }}>
                  <DecoderText text={SCENE_TEXTS[uiState.activeSceneIndex].title} key={`t-${uiState.activeSceneIndex}`} />
              </h2>
              <div style={{ width: isMobile ? '100%' : '100%', height: '1px', background: '#fff', margin: isMobile ? '15px 0' : '30px 0' }}></div>
              <p style={{ fontSize: isMobile ? '1rem' : '1.2rem', lineHeight: 1.6, fontWeight: 200, textAlign: 'justify'  }}>
                  <DecoderText text={SCENE_TEXTS[uiState.activeSceneIndex].desc} key={`d-${uiState.activeSceneIndex}`} />
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag Icon / Joystick */}
      {!uiState.showGallery && uiState.flatImageOp < 0.1 && (
        <>
            {!isMobile ? (
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                        position: 'fixed', bottom: '100px', 
                        left: '50%', transform: 'translateX(-50%)',
                        zIndex: 30, pointerEvents: 'none', textAlign: 'center', color: 'rgba(255, 255, 255, 0.42)'
                    }}
                >
                    <div style={{ fontSize: '2rem', color: 'rgba(37, 37, 37, 0.57)'}}>↔</div>
                    <div style={{ fontSize: '0.7rem', letterSpacing: '2px', fontWeight: 250, color: 'rgba(43, 43, 43, 0.77)' }}>
                        <DecoderText text="DRAG TO EXPLORE" delay={1000} start={isLoaded} />
                    </div>
                    <div style={{ marginTop: '15px', opacity: 0.6, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '1rem', marginBottom: '2px', color: 'rgba(32, 32, 32, 0.63)' }}>↓</div>
                        <div style={{ fontSize: '0.6rem', letterSpacing: '1px',color: 'rgba(43, 43, 43, 0.6)'}}>SCROLL</div>
                    </div>
                </motion.div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <MobileJoystick setMousePos={setMousePos} />
                </motion.div>
            )}
        </>
      )}

      {/* Virtual Tour Button */}
      <AnimatePresence>
        {showTourButton && (
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                style={{ position: 'fixed', top: '40px', right: '40px', zIndex: 50 }}
            >
                <Link to="/arc/vrtour">
                    <button style={{
                    background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.2)', color: '#fff',
                    padding: isMobile ? '10px 20px' : '12px 25px', 
                    borderRadius: '50px', cursor: 'pointer',
                    fontSize: isMobile ? '0.7rem' : '0.8rem', letterSpacing: '2px', fontWeight: 'bold'
                    }}
                    onMouseEnter={e => {e.target.style.background = '#fff'; e.target.style.color = '#000'}}
                    onMouseLeave={e => {e.target.style.background = 'rgba(255,255,255,0.1)'; e.target.style.color = '#fff'}}
                    >
                    VIRTUAL TOUR
                    </button>
                </Link>
            </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}