import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { useGLTF, ScrollControls, useScroll, Text, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import DecoderText from '../DecoderText';

const DEG2RAD = Math.PI / 180;

// ==========================================
// 1️⃣ نقاط دوربین (بدون تغییر)
// ==========================================
const BASE_POINTS = [
  { pos: [7.36, 20.20, 420.60], target: [6.15, 2.65, 39.60], mobileTarget: [6.15, 2.65, 39.60], fov: 45, mobileFov: 75 },
  { pos: [-28.40, -2.09, 27.93], target: [1.49, 4.50, -13.32], mobileTarget: [1.49, 4.50, 0.32], fov: 50, mobileFov: 85 },
  { pos: [-24.32, 7.15, -45.54], target: [14.98, 13.38, 3.38], mobileTarget: [14.98, 13.38, -20.38], fov: 45, mobileFov: 80 },
  { pos: [80.55, 82.7, 25.45], target: [38.52, 82.66, -6.75], mobileTarget: [38.52, 82.66, -6.75], fov: 84, mobileFov: 95 },
  { pos: [25.59, 117.06, 49.42], target: [-24.66, 119.57, -50.4], mobileTarget: [-24.66, 119.57, -50.4], fov: 17, mobileFov: 18 },
  { pos: [-51.46, 141.8, 11.1], target: [5.04, 144.99, 40.39], mobileTarget: [5.04, 144.99, 40.39], fov: 95, mobileFov: 130 },
  { pos: [89.94, 196.05, -63.83], target: [64.06, 199.94, -11.03], mobileTarget: [64.06, 199.94, -11.03], fov: 74, mobileFov: 90 },
  { pos: [28.75, 216.28, 11.59], target: [13.61, 216.58, 4.33], mobileTarget: [13.61, 216.58, 4.33], fov: 64, mobileFov: 85 },
  { pos: [-105.89, 321.4, 100.96], target: [-11.06, 320.61, 100.23], mobileTarget: [-11.06, 320.61, 100.23], fov: 76, mobileFov: 90 },
  { pos: [-4.3, 311.52, -35.79], target: [16.1, 310.98, 35.51], mobileTarget: [16.1, 310.98, 35.51], fov: 19, mobileFov: 20 },
  { pos: [141.75, 389.73, 73.69], target: [16.28, 327.05, -3.44], mobileTarget: [16.28, 327.05, -3.44], fov: 19, mobileFov: 40 },
  { pos: [-84.67, 431.82, 16.46], target: [0.72, 302.95, 57.96], mobileTarget: [0.72, 302.95, 10], fov: 64, mobileFov: 70 },
  { pos: [-66.54, 1.38, 146.93], target: [-32.65, 32.77, 103.24], mobileTarget: [-32.65, 32.77, 103.24], fov: 83, mobileFov: 95 },
  { pos: [-66.54, 1.38, 246.93], target: [-32.65, 32.77, 103.24], mobileTarget: [-32.65, 32.77, 103.24], fov: 83, mobileFov: 95 },
];

const IMG_URL = "/images/int-1.webp"; 

// 🟢 UPDATED: Professional & Darker Text
const TEXT_CONTENT = [
  { 
    title: "CONVERGENCE", 
    body: "Architecture meets Digital Intelligence. I operate at the intersection where spatial design merges with advanced code, creating experiences that redefine how we perceive built environments.", 
    pos: [-17, 0, 20], rot: [0, -70, 0], scale: 3,
    mobilePos:  [-24, 0, 24], mobileRot: [0, -70, 0], mobileScale: 2,
    colorTitle: "rgba(0, 0, 0, 1)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.5, sizeBody: 0.12, maxWidth: 3,
    mobileSizeTitle: 0.28, mobileSizeBody: 0.13, mobileMaxWidth: 2,
    scrollStart: 0.02, scrollEnd: 0.05
  },
  { 
    title: "DESIGN ETHOS", 
    body: "A multidisciplinary approach allows for a seamless transition between scales. From urban planning to intricate details, every project is driven by a rigorous logic that balances aesthetics with function.", 
    pos: [25, 28, -23], rot: [0, 217, 0], scale: 2,
    mobilePos: [5, 28, -25], mobileRot: [0, 250, 0], mobileScale: 2.3,
    colorTitle: "rgb(0, 0, 0)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 1, sizeBody: 0.4, maxWidth: 7,
    mobileSizeTitle: 0.6, mobileSizeBody: 0.4, mobileMaxWidth: 5,
    scrollStart: 0.10, scrollEnd: 0.13
  },
  { 
    title: "VISUALIZATION", 
    body: "Visual fidelity is paramount. Through expert command of 3ds Max, Chaos Corona, and V-Ray, I produce hyper-realistic imagery that captures the nuance of light, material, and atmosphere with photographic precision.", 
    pos: [56, 65, -28], rot: [0, 47, 0], scale: 8, 
    mobilePos: [45, 80, -0], mobileRot: [0, 60, 0], mobileScale: 9,
    colorTitle: "rgb(0, 0, 0)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.8, sizeBody: 0.2, maxWidth: 8,
    mobileSizeTitle: 0.4, mobileSizeBody: 0.15, mobileMaxWidth: 3,
    scrollStart: 0.212, scrollEnd: 0.23,
  //  imagePath: IMG_URL,
    imgPos: [0, 1.5, 0], imgRot: [0, 0, 0], imgScale: 2 
  },
  { 
    title: "IMMERSION", 
    body: "Real-time technologies allow us to step inside the unbuilt. Using Unreal Engine, I create interactive VR and AR environments that transform passive viewing into active exploration.", 
    pos: [10, 119, 17], rot: [0, 4, 0], scale: 2, 
    mobilePos: [10, 119, 17], mobileRot: [0, 0, 0], mobileScale: 1.7,
    colorTitle: "rgb(0, 0, 0)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.4, sizeBody: 0.15, maxWidth: 5,
    mobileSizeTitle: 0.4, mobileSizeBody: 0.12, mobileMaxWidth: 2.5,
    scrollStart: 0.26, scrollEnd: 0.29,
    //imagePath: IMG_URL,
    imgPos: [0, 1.5, 0], imgRot: [0, 0, 0], imgScale: 2
  },
  { 
    title: "WEB ARCHITECTURE", 
    body: "The web is the new public space. Developing with JavaScript, React, and Three.js, I build custom digital platforms that host architectural narratives in a performant, browser-based ecosystem.", 
    pos: [-5, 215, 125], rot: [0, -130, 0], scale: 15, 
    mobilePos: [-20, 190, 30], mobileRot: [0, -110, 0], mobileScale: 16,
    colorTitle: "rgb(0, 0, 0)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.8, sizeBody: 0.3, maxWidth: 8,
    mobileSizeTitle: 0.35, mobileSizeBody: 0.2, mobileMaxWidth: 3.8,
    scrollStart: 0.34, scrollEnd: 0.37,
   // imagePath: IMG_URL,
    imgPos: [0, 2, 0], imgRot: [0, 0, 0], imgScale: 3
  },
  { 
    title: "SUSTAINABILITY", 
    body: "Research-driven design is at the core of my practice. I investigate urban density and zero-energy strategies, utilizing passive ventilation systems to create climate-responsive architectures.", 
    pos: [90, 275, 150], rot: [0, 150, 0], scale: 20, 
    mobilePos: [58, 250, 0], mobileRot: [0, 160, 0], mobileScale: 17,
    colorTitle: "rgb(0, 0, 0)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.8, sizeBody: 0.25, maxWidth: 7.5,
    mobileSizeTitle: 0.38, mobileSizeBody: 0.2, mobileMaxWidth: 3,
    scrollStart: 0.42, scrollEnd: 0.45,
    //*imagePath: IMG_URL,
    imgPos: [0, 1.5, 0], imgRot: [0, 0, 0], imgScale: 2.5
  },
  { 
    title: "BIOPHILIA", 
    body: "Integrating nature with the built environment is a necessity, not a choice. My work emphasizes biophilic principles, ensuring every design contributes positively to both human well-being and ecological health.", 
    pos: [16, 218,8], rot: [0, 90, 0], scale: 2, 
    mobilePos: [20, 218.4, 8], mobileRot: [0, 90, 0], mobileScale: 2.5,
    colorTitle: "rgba(0, 0, 0, 1)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.5, sizeBody: 0.18, maxWidth: 3,
    mobileSizeTitle: 0.4, mobileSizeBody: 0.14, mobileMaxWidth: 2.2,
    scrollStart: 0.50, scrollEnd: 0.52,
   //* imagePath: IMG_URL,
    imgPos: [0, 1.5, 0], imgRot: [0, 0, 0], imgScale: 2
  },
  { 
    title: "CONNECTIVITY", 
    body: "I leverage web-based 3D viewing platforms to facilitate global accessibility. My virtual tours allow designs to be experienced from anywhere, breaking down geographical barriers.", 
    pos: [30, 370, 130], rot: [0, -100, 0], scale: 20, 
    mobilePos: [10, 370, 95], mobileRot: [0, -90, 0], mobileScale: 18,
    colorTitle: "rgba(0, 0, 0, 1)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.8, sizeBody: 0.2, maxWidth: 8,
    mobileSizeTitle: 0.4, mobileSizeBody: 0.18, mobileMaxWidth: 3,
    scrollStart: 0.58, scrollEnd: 0.61,
    //*imagePath: IMG_URL,
    imgPos: [0, 1.5, 0], imgRot: [0, 0, 0], imgScale: 2
  },
  { 
    title: "PRECISION", 
    body: "Clarity in communication is key. Utilizing the full Adobe Creative Suite, I refine every visual and diagram to ensure the design intent is conveyed with absolute sharpness and artistic integrity.", 
    pos: [10, 311, 0], rot: [0, 170, 0], scale: 1, 
    mobilePos: [7, 312, 0], mobileRot: [0, 180, 0], mobileScale: 1.2,
    colorTitle: "rgba(0, 0, 0, 1)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.5, sizeBody: 0.2, maxWidth: 8,
    mobileSizeTitle: 0.4, mobileSizeBody: 0.18, mobileMaxWidth: 3,
    scrollStart: 0.65, scrollEnd: 0.67 
  },
  { 
    title: "INNOVATION", 
    body: "The future is algorithmic. I experiment with AI and generative design to explore new forms and methodologies, pushing the boundaries of what is possible in contemporary architecture.", 
    pos: [80, 370, 40], rot: [0, 50, 0], scale: 5, 
    mobilePos: [70, 370, 40], mobileRot: [0, 50, 0], mobileScale: 3.5,
    colorTitle: "rgba(0, 0, 0, 1)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.5, sizeBody: 0.2, maxWidth: 5,
    mobileSizeTitle: 0.49, mobileSizeBody: 0.21, mobileMaxWidth: 3,
    scrollStart: 0.74, scrollEnd: 0.76, 
    //*imagePath: IMG_URL,//
    //*imgPos: [0, -1.5,5 0], imgRot: [0, 0, 0], imgScale: 2//
  },
  { 
    title: "SYNTHESIS", 
    body: "This portfolio is a synthesis of Art, Engineering, and Technology. It stands as a testament to a career dedicated to mastering the tools that shape our physical and digital future.", 
    pos: [-50, 380, 30], rot: [40, -100, 40], scale: 10, 
    mobilePos: [-30, 380, 20], mobileRot: [30, -90, 30], mobileScale: 10,
    colorTitle: "rgba(0, 0, 0, 1)", colorBody: "rgba(10, 10, 10, 1)", 
    sizeTitle: 0.5, sizeBody: 0.2, maxWidth: 5,
    mobileSizeTitle: 0.45, mobileSizeBody: 0.18, mobileMaxWidth: 3,
    scrollStart: 0.79, scrollEnd: 0.82
  },
];

// ... (توابع درون یابی دوربین، مدل سه بعدی و متون اسکرولی بدون تغییر) ...
const CAMERA_STOPS = [];
const DRIFT_FACTOR = 0.2; 
for (let i = 0; i < BASE_POINTS.length - 1; i++) {
  const current = BASE_POINTS[i];
  const next = BASE_POINTS[i + 1];
  CAMERA_STOPS.push(current);
  const driftPos = [
    current.pos[0] + (next.pos[0] - current.pos[0]) * DRIFT_FACTOR,
    current.pos[1] + (next.pos[1] - current.pos[1]) * DRIFT_FACTOR,
    current.pos[2] + (next.pos[2] - current.pos[2]) * DRIFT_FACTOR,
  ];
  const driftTarget = [
    current.target[0] + (next.target[0] - current.target[0]) * DRIFT_FACTOR,
    current.target[1] + (next.target[1] - current.target[1]) * DRIFT_FACTOR,
    current.target[2] + (next.target[2] - current.target[2]) * DRIFT_FACTOR,
  ];
  const driftMobileTarget = current.mobileTarget && next.mobileTarget ? [
    current.mobileTarget[0] + (next.mobileTarget[0] - current.mobileTarget[0]) * DRIFT_FACTOR,
    current.mobileTarget[1] + (next.mobileTarget[1] - current.mobileTarget[1]) * DRIFT_FACTOR,
    current.mobileTarget[2] + (next.mobileTarget[2] - current.mobileTarget[2]) * DRIFT_FACTOR,
  ] : driftTarget;
  const driftFov = current.fov + (next.fov - current.fov) * DRIFT_FACTOR; // mobileFov will be interpolated in useFrame
  CAMERA_STOPS.push({ pos: driftPos, target: driftTarget, mobileTarget: driftMobileTarget, fov: driftFov });
}
CAMERA_STOPS.push(BASE_POINTS[BASE_POINTS.length - 1]);

const TOTAL_PAGES = CAMERA_STOPS.length + 1; 

function TheTowerModel() {
  const { scene } = useGLTF('/model_WhiteTower.glb'); 
  useMemo(() => {
    const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: '#ffffff', roughness: 0.4, metalness: 0.3, transmission: 0.98, thickness: 2.5, ior: 1.5, transparent: true, opacity: 1, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
    });
    const lineMaterial = new THREE.LineBasicMaterial({ color: '#7a7a7a', transparent: true, opacity: 0.3 });
    const targets = [];
    scene.traverse((child) => { if (child.isMesh && child.name !== 'OutlineEdges') targets.push(child); });
    targets.forEach((child) => {
        child.material = glassMaterial; child.castShadow = true; child.receiveShadow = true;
        if(child.children) child.children = child.children.filter(c => c.name !== 'OutlineEdges');
        const edgesGeometry = new THREE.EdgesGeometry(child.geometry, 30);
        const outline = new THREE.LineSegments(edgesGeometry, lineMaterial);
        outline.name = 'OutlineEdges';
        child.add(outline);
    });
  }, [scene]);
  return <primitive object={scene} scale={1} position={[0, -2, 0]} />;
}

function ImagePlane({ url, opacity, pos, rot, scale }) {
    const texture = useLoader(THREE.TextureLoader, url);
    const uniformScale = typeof scale === 'number' ? [scale, scale, 1] : scale || [1, 1, 1];
    return (
        <mesh position={pos || [0, 1.5, 0]} rotation={rot ? [rot[0] * DEG2RAD, rot[1] * DEG2RAD, rot[2] * DEG2RAD] : [0,0,0]} scale={uniformScale}>
            <planeGeometry />
            <meshBasicMaterial map={texture} transparent opacity={opacity} side={THREE.DoubleSide} />
        </mesh>
    );
}

function ScrollTypewriterText({ 
  title, body, pos, rot, scale, startScroll, endScroll, imagePath, imgPos, imgRot, imgScale, 
  colorTitle, colorBody, sizeTitle, sizeBody, maxWidth, textAlign,
  isMobile, mobilePos, mobileRot, mobileScale, mobileSizeTitle, mobileSizeBody, mobileMaxWidth
}) {
  const scroll = useScroll();
  const [displayText, setDisplayText] = useState("");
  const [opacity, setOpacity] = useState(0);

  const currentPos = isMobile && mobilePos ? mobilePos : pos;
  const currentRot = isMobile && mobileRot ? mobileRot : rot;
  const currentScale = isMobile && mobileScale ? mobileScale : scale;
  const currentSizeTitle = isMobile && mobileSizeTitle ? mobileSizeTitle : sizeTitle;
  const currentSizeBody = isMobile && mobileSizeBody ? mobileSizeBody : sizeBody;
  const currentMaxWidth = isMobile && mobileMaxWidth ? mobileMaxWidth : maxWidth;

  const extractColorAndAlpha = (rgbaString) => {
    const defaultRes = { color: new THREE.Color("black"), alpha: 1 };
    if (!rgbaString) return defaultRes;
    const match = rgbaString.match(/[\d\.]+/g);
    if (!match || match.length < 3) return defaultRes;
    const r = parseFloat(match[0]) / 255; const g = parseFloat(match[1]) / 255; const b = parseFloat(match[2]) / 255; const a = match.length > 3 ? parseFloat(match[3]) : 1;
    return { color: new THREE.Color(r, g, b), alpha: a };
  };
  const { color: tColor, alpha: tAlpha } = useMemo(() => extractColorAndAlpha(colorTitle), [colorTitle]);
  const { color: bColor, alpha: bAlpha } = useMemo(() => extractColorAndAlpha(colorBody), [colorBody]);
  useFrame(() => {
    if (!scroll) return;
    const r = scroll.offset;
    if (r > GALLERY_START_OFFSET) { setOpacity(0); return; }
    const typeStart = startScroll; const typeEnd = endScroll; const holdEnd = typeEnd + 0.03; const untypeEnd = holdEnd + 0.02;
    if (r < typeStart) { setOpacity(0); setDisplayText(""); } 
    else if (r >= typeStart && r <= typeEnd) { setOpacity(1); let progress = (r - typeStart) / (typeEnd - typeStart); progress = THREE.MathUtils.clamp(progress, 0, 1); const charIndex = Math.floor(progress * body.length); setDisplayText(body.substring(0, charIndex)); } 
    else if (r > typeEnd && r <= holdEnd) { setOpacity(1); setDisplayText(body); } 
    else if (r > holdEnd && r <= untypeEnd) { setOpacity(1); let reverseProgress = 1 - (r - holdEnd) / (untypeEnd - holdEnd); reverseProgress = THREE.MathUtils.clamp(reverseProgress, 0, 1); const charIndex = Math.floor(reverseProgress * body.length); setDisplayText(body.substring(0, charIndex)); } 
    else { setOpacity(0); setDisplayText(""); }
  });
  return (
    <group position={currentPos} rotation={[currentRot[0] * DEG2RAD, currentRot[1] * DEG2RAD, currentRot[2] * DEG2RAD]} scale={currentScale}>
      {imagePath && <ImagePlane url={imagePath} opacity={opacity} pos={imgPos} rot={imgRot} scale={imgScale} />}
      <Text position={[0, 0, 0]} color={tColor} fontSize={currentSizeTitle || 0.5} anchorX="center" anchorY="bottom" font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hjp-Ek-_EeA.woff" fillOpacity={opacity * tAlpha} outlineWidth={0.02} outlineColor="#aaaaaa" depthOffset={-10}>{title}</Text>
      <Text position={[0, -0.15, 0]} color={bColor} fontSize={currentSizeBody || 0.2} maxWidth={currentMaxWidth || 5} textAlign={textAlign || "justify"} lineHeight={1.5} anchorX="center" anchorY="top" font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hjp-Ek-_EeA.woff" fillOpacity={opacity * bAlpha} depthOffset={-10}>{displayText}</Text>
    </group>
  );
}

// ==========================================
// 🧩 GRID GALLERY COMPONENTS
// ==========================================
const natureSlides = Array.from({ length: 45 }, (_, i) => {
  const num = String(i).padStart(2, '0'); // تبدیل اعداد به فرمت دو رقمی: 00, 01, 02 ...
  return `/images/LAB/LAB_N${num}.webp`;
  // افزودن ویدیو به انتهای لیست

});
natureSlides.push("/Videos/VID_N.webm");
const PROJECTS_DATA = [
  { 
    id: 1, 
    title: "WHITE TOWER", 
    location: "Tehran, Iran", 
    image: "/images/LAB/LAB_T4.webp", 
    // 🟢 CHANGED: Added video field
    video: "/Videos/VID_WhiteTower.webm",
    desc: "By rethinking the concept of urban land ownership, this project seeks to redefine architecture not as a private barrier, but as a public platform dedicated to the people. Through the liberation of the ground plane and its integration with the urban fabric, the design responds to the post-pandemic lifestyle where the boundaries between work and living have blurred, extending social interactions vertically through green terraces and public spaces. This social approach is complemented by advanced sustainability strategies, such as a double-skin facade and natural ventilation (Stack Effect), creating a climate-responsive, zero-energy building that simultaneously enhances the quality of life for citizens and environmental health.", 
    // 🟢 CHANGED: Added video to the END of slides array
    slides: ["/images/LAB/LAB_T1.webp", "/images/LAB/LAB_T2.webp", "/images/LAB/LAB_T3.webp", "/images/LAB/LAB_T4.webp", "/images/LAB/LAB_T5.webp", "/images/LAB/LAB_T6.webp", "/images/LAB/LAB_T7.webp", "/images/LAB/LAB_T8.webp", "/images/LAB/LAB_T9.webp", "/images/LAB/LAB_T10.webp", "/images/LAB/LAB_T11.webp", "/images/LAB/LAB_T12.webp", "/images/LAB/LAB_T13.webp", "/Videos/VID_WhiteTower.webm"],
    customStyle: { locSize: '1rem', descSize: '1rem', descWidth: '150%' }
  },
  { 
    id: 2, 
    title: "WINDCATCHERS", 
    link: "https://www.taylorfrancis.com/chapters/edit/10.1201/9781003132868-6/wind-catchers-earth-building-hamed-niroumand-charles-kibert-somayeh-asadi-fatemeh-mahdavi-hadi-arabi",
    location: "Niroumand, H., Kibert, C. J., Asadi, S., Mahdavi, F., & Arabi, H. (2021). Wind catchers as earth building: Digital twins vs green sustainable architecture. In Digital twin technology (pp. 105-133). CRC Press.", 
    image: "/images/LAB/LAB_W1.webp", 
    desc: "ABSTRACT: Ventilation and cooling systems are one of the most important components of buildings that are accountable for significant amount of energy in buildings which result in environmental pollution, greenhouse gas emission, and rising global temperature. Throughout the year, noise pollution caused by these facilities cannot be ignored. Mentioned demerits of ventilation and cooling systems are against the principles of sustainable development and green design. In the modern world, people spend a lot of time indoors, so indoor air quality is very important. It should be borne in mind that in natural air conditioning, the quality of ventilated air, the amount of noise and environmental pollution, and the amount of energy consumed are greatly reduced. One way of natural ventilation is to use wind catchers that can use artificial intelligence (AI) and the Internet of Things (IoT) to enhance the performance of the ventilation system. In fact, by using technology to increase the efficiency of natural ventilation, the use of energy can also be minimized. Natural ventilation by wind catcher and solar chimneys is an environmentally friendly solution that can minimize the need for cooling equipment with energy use and high costs. This chapter is focused on natural ventilation in buildings and also considers the performance of smart buildings, along with presenting a comprehensive research in this field. Furthermore, evaluation of different natural ventilation and comparing the results with the goals of sustainable development and green design in architecture have been reviewed. Additionally, the traditional and historical elements of natural ventilation and their sustainability aspects have also been considered.", 
    slides: ["/images/LAB/LAB_W1.webp","/images/LAB/LAB_W2.webp","/images/LAB/LAB_W3.webp","/images/LAB/LAB_W4.webp","/images/LAB/LAB_W5.webp","/images/LAB/LAB_W6.webp","/images/LAB/LAB_W7.webp","/images/LAB/LAB_W8.webp"],
    customStyle: { locSize: '0.9rem', descSize: '0.8rem', descWidth: '130%' }
  },
  { 
    id: 3, 
    title: "NATURE-ART CULTURAL CENTER", 
    location: "Kashan, Iran", 
    image: "/images/LAB/LAB_N03.webp", 
    // 🟢 CHANGED: Added video field
    video: "/Videos/VID_N.webm",
    desc: "How can art and nature change human life? What is the role of architecture in explaining this relationship? How has contemporary modern man reached his current position and what is his roadmap for future? What is the current position of Iranian society compared to advanced societies and what will it be in the future? Art and new perspective of nature have played a very important role in the formation of modern human culture after the Renaissance. Much research has been done on the effects of art and communication with nature on human mental health in recent decades. Increasing the ability to concentrate, improve memory, the ability to be creative and curious, as well as collective participation and improving social skills have been the effects of communication with art and nature. On the other hand, architecture as a mediator can strengthen this relationship. In the first part, this thesis studies the relationship between man, art and nature, and in the second part, it studies natural and earthen materials with a nano-architectural approach and introduces natural materials as sustainable materials. Finally, it presents a design of complex in connection with nature and artwork that the main purpose of which is to improve the contemporary Iranian human understanding of the cosmos which he lives in, a human who can be creative and have a better understanding of beauty, know himself better, do his duty and know his true place in the universe.",
    // 🟢 CHANGED: Added video to the END of slides array
    slides: natureSlides, 
    customStyle: { locSize: '1.2rem', descSize: '0.9rem', descWidth: '105%' }
  },
  {
    id: 4,
    title: "VAHDAT HALL EXTENSION",
    location: "Tehran, Iran", 
    image: "/images/LAB/LAB_V00.webp",
    desc: "This project is an architectural research study and design exercise focused on the extension of Tehran’s Vahdat Hall, reimagining the intersection between art, urbanity, and civic engagement. Utilizing a design language of interlocking layers and ascending planes, the study proposes a fluid environment that hosts a grand theater, specialized cinema halls, black boxes, and art galleries. By integrating open-air concert spaces and dedicated zones for street performances, the design seeks to breathe collective life into the urban fabric. The core strategy employs multiple urban viewpoints and seamless vertical accessibility, transforming the architecture into a platform for exploration. Ultimately, this academic exploration aims to sustain architectural vitality and foster deep human interaction within the context of one of Tehran’s most iconic cultural landmarks.",
    slides: ["/images/LAB/LAB_V00.webp"],
    customStyle: { locSize: '1.2rem', descSize: '1.1rem', descWidth: '100%' }
  },
  { 
    id: 5, 
    title: "HOTEL", 
    location: "Kashan, Iran", 
    image: "/images/LAB/LAB_HK_01.webp", 
    desc: "This project, developed as an architectural exercise, aims for a critical reinterpretation of Kashan’s historical fabric by aligning it with modern sustainability standards to create a balance between the climatic context and contemporary environmental concepts. In this regard, a significant portion of the building mass is situated below ground level, drawing inspiration from the traditional  (sunken courtyard) typology to utilize the earth’s natural insulation and thermal mass for regulating the extreme temperature fluctuations of Kashan’s hot and dry climate. While the spatial organization around the central courtyard and expansive openings provide optimal natural lighting and visual connectivity—effectively mitigating the subterranean sensation—the structural integration of modern Rammed Earth techniques and materials with high thermal inertia, alongside passive ventilation strategies driven by pressure differentials, establishes an efficient system that minimizes heat exchange with the environment and offers a sustainable model rooted in the region's geotechnical potential and vernacular identity.", 
    slides: ["/images/LAB/LAB_HK_01.webp"],
    customStyle: { locSize: '1.2rem', descSize: '1.1rem', descWidth: '100%' }
  },
  { 
    id: 6, 
    title: "AI FUTURE", 
    location: "", 
    image: "/images/LAB/LAB_AI00.webp",
    video: " /Videos/VID_LAB_AI.webm", 
    desc: "The rise of Artificial Intelligence is fundamentally challenging traditional paradigms of employment; while the displacement of many jobs seems inevitable, this transformation simultaneously opens a gateway toward redefining the very concept of (work). In a world where working hours are reduced and the massive value-added generated by tech giants must be redistributed to sustain the economic cycle and consumer demand, humanity will seek a new meaning for existence. In this landscape, industries rooted in direct human spirit and creativity—such as art, handicrafts, and entertainment—will gain unprecedented value, and complex specialties born from the tight synergy between humans and machines will become the primary drivers of the future. However, the core challenge lies not in a lack of opportunity, but in the breakneck speed of change, making the processes of learning and adaptation harder for the human mind than ever before. While nature and society will ultimately find their own equilibrium and carve out new paths, only those who operate with heightened intelligence, rapid agility, and distinct creativity will truly secure their place in this brave new world.", 
    slides: ["/images/LAB/LAB_AI00.webp"],
    customStyle: { locSize: '1.2rem', descSize: '1.1rem', descWidth: '100%' }
  },
  { 
    id: 7, 
    title: "VR FUTURE", 
    location: "", 
    image: "/images/LAB/LAB_VR00.webp",
    video: " /Videos/VID_LAB_VR.webm",
 
    desc: "Virtual Reality (VR) eradicates physical boundaries by immersing users in fully simulated environments, engaging sight, sound, and soon touch and smell to create a profound (Sense of Presence) that makes the impossible feel tangible. Beyond entertainment, future VR will integrate high-fidelity full-body tracking and AI-driven lifelike avatars to revolutionize remote collaboration and complex training. A strategic breakthrough of this technology lies in the architecture and real-estate sectors; by providing photorealistic simulations of under-construction projects, VR enables potential buyers to virtually walk through their future homes before completion. This immersive experience eliminates ambiguity and builds immense buyer confidence, fundamentally accelerating the off-plan sales process and the way visionary designs are marketed.", 
    slides: ["/images/LAB/LAB_VR00.webp"],
    customStyle: { locSize: '1.2rem', descSize: '1.1rem', descWidth: '100%' }
  },
  { 
    id: 8, 
    title: "AR FUTURE", 
    location: "", 
    image: "/images/LAB/LAB_AR00.webp", 
    video: " /Videos/VID_LAB_AR.webm",
    slides: ["/images/LAB/LAB_AR00.webp"],
    desc: "The future of Augmented Reality (AR) is evolving beyond simple digital overlays toward a seamless fusion of the physical and virtual worlds, where Spatial Computing becomes an inherent part of daily life. In this paradigm shift, lightweight smart glasses and bionic lenses will replace traditional screens, mapping intelligent data directly onto real-world objects through real-time environment processing. Imagine navigation paths appearing as glowing trails on city pavements, or restaurant menus springing to life with steaming 3D models right on your table. By merging the ambient environment with sophisticated visual effects, this technology will not only transform workplace productivity through holographic telepresence but also empower specialists—such as surgeons and structural engineers—with critical, real-time data visualized directly within their field of view. Ultimately, AR will redefine human perception by linking physical entities to limitless digital capabilities, turning the world into an infinite, interactive canvas that transcends the boundaries of reality.", 
    customStyle: { locSize: '1.2rem', descSize: '1.1rem', descWidth: '100%' }
  }
];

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

// 🟢 MODIFIED: ProjectSlideshow now supports video playback for card preview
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
                autoPlay 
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

    return (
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
                    background: 'rgba(100, 100, 100, 0.63)',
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
        </motion.div>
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

function FullPageGridGallery({ isMobile, r3fScrollDomRef, scrollOffset, onModalStateChange, projectId }) { 
  const [activeProject, setActiveProject] = useState(null);
  const [mobileCenteredId, setMobileCenteredId] = useState(null);
  const containerRef = useRef(null);
  const [isInternalActive, setIsInternalActive] = useState(false); 
  const [showFullScreen, setShowFullScreen] = useState(false);
  
  // 🟢 NEW: State for preloader
  const [isProjectLoading, setIsProjectLoading] = useState(false);

  useEffect(() => {
    if (projectId) {
      const projectToOpen = PROJECTS_DATA.find(p => p.id === projectId);
      if (projectToOpen) {
        handleOpenProject(projectToOpen);
      }
    }
  }, [projectId]);

  // 🟢 OPTIMIZED: Preloader Logic
  const handleOpenProject = async (project) => {
    // 1. Start Loading UI & Pause 3D
    setIsProjectLoading(true);
    onModalStateChange(true);
    
    // 2. Preload only first 2 images (Exclude video)
    if (project.slides && project.slides.length > 0) {
        const imagesToLoad = project.slides.filter(src => !src.endsWith('.webm')).slice(0, 2);
        
        if (imagesToLoad.length > 0) {
            const promises = imagesToLoad.map(src => {
                return new Promise((resolve) => {
                    const img = new Image();
                    img.src = src;
                    img.onload = resolve;
                    img.onerror = resolve; 
                });
            });
            await Promise.all(promises);
        }

        // Continue loading the rest in background
        if (project.slides.length > 2) {
             project.slides.filter(src => !src.endsWith('.webm')).slice(2).forEach(src => {
                 const img = new Image();
                 img.src = src;
             });
        }
    }

    // 3. Open Modal & Hide Loader
    setIsProjectLoading(false);
    setActiveProject(project);
  };

  const handleCloseProject = () => {
    setActiveProject(null);
    onModalStateChange(false); // Resume Background
  };

  useEffect(() => {
    const atBottom = scrollOffset > 0.99;
    if (atBottom && !isInternalActive) {
        setIsInternalActive(true);
    }
    if (scrollOffset < 0.98 && isInternalActive) {
        setIsInternalActive(false);
    }
  }, [scrollOffset, isInternalActive]);

  const handleScrollInteraction = (e) => {
    if (activeProject) return; 

    if (!containerRef.current || !r3fScrollDomRef?.current) return;
    if (containerRef.current.scrollTop <= 0) {
        let isGoingUp = false;
        if (e.type === 'wheel' && e.deltaY < 0) isGoingUp = true;
        if (e.type === 'touchmove') isGoingUp = true; 
        if (isGoingUp) {
            r3fScrollDomRef.current.scrollTop -= 50; 
            setIsInternalActive(false); 
        }
    }
  };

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
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#fff', padding: isMobile ? '0' : '5vh 5vw', boxSizing: 'border-box', overflow: 'hidden' }}>
      
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents:'none' }}>
         <AnimatePresence>
            {activeProject && (
                <motion.div key={activeProject.image} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: `transparent`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(50px) brightness(0) saturate(1)' }} />
            )}
         </AnimatePresence>
      </div>

      {/* 🟢 NEW: Simple Preloader Overlay */}
      <AnimatePresence>
          {isProjectLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(255,255,255,0.7)',
                    backdropFilter: 'blur(5px)',
                    zIndex: 200,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                  <div style={{ width: '40px', height: '40px', border: '3px solid #eee', borderTop: '3px solid #333', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                  <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
              </motion.div>
          )}
      </AnimatePresence>

      <motion.div 
        ref={containerRef}
        className="hide-scrollbar"
        onWheel={handleScrollInteraction}
        onTouchMove={handleScrollInteraction}
        style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', 
            gap: isMobile ? '60px' : '4vw', 
            width: '100%',
            height: '100%', 
            overflowY: isInternalActive ? 'auto' : 'hidden', 
            position: 'relative',
            zIndex: 5,
            opacity: activeProject ? 0.1 : 1, 
            transition: 'opacity 0.4s ease',
            pointerEvents: activeProject ? 'none' : 'auto',
            padding: isMobile ? '0vh 20px 40vh 0' : '5vh 0 10vh 0',
            maxWidth: '1800px',
            margin: '0 auto',
            touchAction: 'pan-y', 
            overscrollBehavior: 'contain' 
        }}
      >
        {PROJECTS_DATA.map((project, idx) => (
            <GridItem key={`${project.id}-${idx}`} id={project.id} project={project} isMobile={isMobile} isMobileActive={isMobile && mobileCenteredId === project.id} onClick={() => handleOpenProject(project)} />
        ))}
      </motion.div>

      <AnimatePresence>
        {activeProject && !isProjectLoading && (
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'center', paddingTop: isMobile ? '4%' : 0 }}>
                <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.3 }} style={{ display: 'flex', flexDirection: isMobile ? 'column-reverse' : 'row', width: isMobile ? '96%' : '95%', maxWidth: '1600px', height: isMobile ? 'auto' : '80vh', maxHeight: isMobile ? '85vh' : 'unset', overflowY: isMobile ? 'auto' : 'visible', alignItems: 'center', gap: '5vw', background: 'transparent', padding: isMobile ? '20px' : '0 40px', paddingBottom: isMobile ? '100px' : '0' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ flex: 1, paddingRight: isMobile ? 0 : '20px', paddingLeft: isMobile ? '0' : '30px', textAlign: 'justify', color: '#111', textShadow: '0 2px 20px rgba(255,255,255,0.8)' }}>
                        <h1 style={{ fontSize: isMobile ? '2.5rem' : '4rem', margin: 0, fontWeight: 300, letterSpacing: '-2px', textTransform:'uppercase', textAlign:'left', marginLeft: isMobile ? '7.5%' : '0px'}}><DecoderText text={activeProject.title} start={true} delay={0} /></h1>
                        
                        <h3 style={{ fontSize: activeProject.customStyle?.locSize || '1.2rem', fontWeight: 600, color: '#333', margin: '15px 0', letterSpacing:'2px', textAlign:'left', lineHeight: '1.5', marginLeft: isMobile ? '7.5%' : '0px' }}>
                           {activeProject.id === 2 ? (
                             <a 
                               href={activeProject.link} 
                               target="_blank" 
                               rel="noopener noreferrer"
                               style={{ textDecoration: 'none', color: '#333', borderBottom: '1px solid #555', transition: 'color 0.3s' }}
                               onMouseEnter={(e) => e.target.style.color = '#777'}
                               onMouseLeave={(e) => e.target.style.color = '#333'}
                             >
                               Niroumand, H., Kibert, C. J., Asadi, S., Mahdavi, F., & <strong style={{color: '#000', fontWeight: 900, textDecoration: 'underline'}}>Arabi, H.</strong> (2021). Wind catchers as earth building: Digital twins vs green sustainable architecture. In Digital twin technology (pp. 105-133). CRC Press. ↗
                             </a>
                           ) : (
                             <DecoderText text={activeProject.location} start={true} delay={200} />
                           )}
                        </h3>

                        <p style={{ fontSize: isMobile ? '1rem' : (activeProject.customStyle?.descSize || '1.1rem'), lineHeight: 1.6, color: '#000', fontWeight: 500, minHeight:'120px', maxWidth: isMobile ? '85%' : (activeProject.customStyle?.descWidth || '100%'), marginLeft: isMobile ? '7.5%' : '0px', textAlign: 'justify' }}>
                            <DecoderText text={activeProject.desc} start={true} delay={400} />
                        </p>
                        
                        <div style={{ marginTop: '30px', display: 'flex', gap: '15px', flexWrap: 'wrap',marginLeft: isMobile ? '7.5%' : '0px' }}>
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
                                onClick={(e) => { e.stopPropagation(); handleCloseProject(); }}
                                style={buttonStyle}
                                whileHover={{ backgroundColor: '#fff', color: '#333' }}
                            >
                                CLOSE
                            </motion.button>
                        </div>
                    </div>
                    <div style={{ flexShrink: 0, width: isMobile ? '100%' : '75vh', height: isMobile ? '40vh' : '75vh', overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.3)', cursor: 'pointer', marginBottom: isMobile ? '20px' : '0' }} onClick={() => handleCloseProject()}>
                        {/* 🟢 PASSING VIDEO PROP */}
                        <ProjectSlideshow slides={activeProject.slides} video={activeProject.video} paused={showFullScreen} />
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

function TransitionWhitePage({ scrollOffset, isMobile, r3fScrollDomRef, onModalStateChange, projectId }) { 
  const start = GALLERY_START_OFFSET - 0.05; 
  const end = GALLERY_START_OFFSET;
  const visible = scrollOffset >= start;
  const opacity = visible ? Math.min(1, (scrollOffset - start) / (end - start)) : 0;
  const isFullyVisible = opacity >= 0.99;

  return (
    <motion.div
      style={{ 
          position: 'fixed', inset: 0, 
          // 🟢 Z-index = 45 (Under hypothetical footer 50+)
          zIndex: 45, 
          background: '#ffffff', 
          pointerEvents: isFullyVisible ? 'auto' : 'none', 
          display: 'flex', alignItems: 'center', justifyContent: 'center' 
      }}
      initial={false}
      animate={{ opacity }}
      transition={{ duration: 0.5, ease: "linear" }}
    >
        {isFullyVisible && <FullPageGridGallery isMobile={isMobile} r3fScrollDomRef={r3fScrollDomRef} scrollOffset={scrollOffset} onModalStateChange={onModalStateChange} projectId={projectId} />}
    </motion.div>
  );
}

const GALLERY_START_OFFSET = (CAMERA_STOPS.length) / TOTAL_PAGES; 

function SceneController({ scrollOffsetRef, r3fScrollDomRef, isMobile }) {
  return (
    <ScrollControls pages={TOTAL_PAGES} damping={0.5}>
      <ScrollManager scrollOffsetRef={scrollOffsetRef} r3fScrollDomRef={r3fScrollDomRef} isMobile={isMobile} />
      <TextManager isMobile={isMobile} />
    </ScrollControls>
  );
}

function ScrollManager({ scrollOffsetRef, r3fScrollDomRef, isMobile }) {
  const scroll = useScroll();
  const { camera } = useThree();
  const currentTarget = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
      if (scroll.el && r3fScrollDomRef) {
          r3fScrollDomRef.current = scroll.el;
      }
  }, [scroll.el, r3fScrollDomRef]);

  useFrame(() => {
    const r = scroll.offset;
    if (scrollOffsetRef) scrollOffsetRef.current = r;

    if (r >= 0.99) return;

    const progress3D = r / GALLERY_START_OFFSET;
    const totalSegments = CAMERA_STOPS.length - 1;
    const progress = progress3D * totalSegments;
    const idx = Math.floor(progress);
    const segmentProgress = progress - idx;
    const smoothProgress = THREE.MathUtils.smoothstep(segmentProgress, 0, 1);

    const p1 = CAMERA_STOPS[idx];
    const p2 = CAMERA_STOPS[Math.min(idx + 1, totalSegments)];

    if (p1 && p2) {
        camera.position.lerpVectors(new THREE.Vector3(...p1.pos), new THREE.Vector3(...p2.pos), smoothProgress);
        const targetProp = isMobile && p1.mobileTarget ? 'mobileTarget' : 'target';
        const target2Prop = isMobile && p2.mobileTarget ? 'mobileTarget' : 'target';
        const t1 = new THREE.Vector3(...p1[targetProp]);
        const t2 = new THREE.Vector3(...p2[target2Prop]);
        currentTarget.lerpVectors(t1, t2, smoothProgress);
        camera.lookAt(currentTarget);
        const fov1 = isMobile && p1.mobileFov !== undefined ? p1.mobileFov : p1.fov;
        const fov2 = isMobile && p2.mobileFov !== undefined ? p2.mobileFov : p2.fov;
        camera.fov = THREE.MathUtils.lerp(fov1, fov2, smoothProgress);
        camera.updateProjectionMatrix();
    }
  });

  return null;
}

function TextManager({ isMobile }) {
  return (
    <group>
      {TEXT_CONTENT.map((textData, i) => {
        if (!textData.body) return null;
        const startScroll = textData.scrollStart;
        const endScroll = textData.scrollEnd;
        return <ScrollTypewriterText key={i} {...textData} startScroll={startScroll} endScroll={endScroll} isMobile={isMobile} />;
      })}
    </group>
  );
}

function LabIntroOverlay({ scrollOffset, isLoaded }) {
  const dismiss = scrollOffset > 0.012;
  const chars = useMemo(() => [..."Academic Experiments and Practice in Design"], []);
  const scatteredPositions = useMemo(() => chars.map(() => ({ x: (Math.random() - 0.5) * 420, y: (Math.random() - 0.5) * 240, scale: 0.25 + Math.random() * 0.35, rotation: (Math.random() - 0.5) * 50 })), []);

  if (!isLoaded) return null;

  return (
    <motion.div style={{ position: 'fixed', inset: 0, zIndex: 25, background: 'rgba(255, 255, 255, 0)', backdropFilter: 'blur(0px)', WebkitBackdropFilter: 'blur(24px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, pointerEvents: 'none' }} initial={{ opacity: 1 }} animate={{ opacity: dismiss ? 0 : 1 }} transition={{ duration: 1 }}>
      <motion.h1 style={{ fontFamily: 'system-ui, sans-serif', fontSize: 'clamp(4rem, 15vw, 10rem)', fontWeight: 200, letterSpacing: '0.35em', color: '#0a0a0a', marginBottom: 'clamp(32px, 6vw, 64px)' }} initial={{ opacity: 0, y: 21 }} animate={{ opacity: 1, y: 1 }} transition={{ duration: 1 }}>LAB</motion.h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 560, gap: '0.1em 0.15em', lineHeight: 1.6 }}>
        {chars.map((char, i) => (
          <motion.span key={i} style={{ display: 'inline-block', fontSize: 'clamp(0.95rem, 2vw, 1.15rem)', color: 'rgba(0,0,0,0.75)', fontWeight: 500 }} initial={{ x: scatteredPositions[i].x, y: scatteredPositions[i].y, scale: scatteredPositions[i].scale, rotate: scatteredPositions[i].rotation, opacity: 0 }} animate={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'tween', duration: 2.4, delay: 0.5 + i * 0.045 }}>{char === ' ' ? '\u00A0' : char}</motion.span>
        ))}
      </div>
    </motion.div>
  );
}

// 🟢 NEW: Minimal Scroll Indicator Component
function ScrollPrompt({ scrollOffset, isLoaded }) {
    const dismiss = scrollOffset > 0.02; // ناپدید شدن سریعتر از تایتل اصلی
    
    if (!isLoaded) return null;

    return (
        <motion.div 
            style={{ 
                position: 'fixed', 
                bottom: '30px', 
                left: '50%', 
                transform: 'translateX(-50%)', 
                zIndex: 30, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                gap: '8px',
                pointerEvents: 'none'
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: dismiss ? 0 : 0.6 }} // کمی شفاف و مینیمال
            transition={{ duration: 0.5 }}
        >
            <span style={{ 
                fontFamily: '"Courier New", monospace', 
                fontSize: '10px', 
                letterSpacing: '3px', 
                color: '#000',
                textTransform: 'uppercase'
            }}>
                Rotate & Scroll
            </span>
            <div style={{ 
                width: '1px', 
                height: '40px', 
                background: 'linear-gradient(to bottom, #000 0%, rgba(0,0,0,0) 100%)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <motion.div 
                    style={{ 
                        width: '100%', 
                        height: '30%', 
                        background: '#000', 
                        position: 'absolute', 
                        top: 0 
                    }}
                    animate={{ top: ['0%', '100%'], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                />
            </div>
        </motion.div>
    );
}

function LoadingOverlay({ isLoaded }) {
    const [visible, setVisible] = useState(true);
    useEffect(() => {
        if (isLoaded) {
            const timer = setTimeout(() => setVisible(false), 1000);
            return () => clearTimeout(timer);
        }
    }, [isLoaded]);

    if (!visible) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: '#fff', 
            zIndex: 9999,
            opacity: isLoaded ? 0 : 1, 
            pointerEvents: 'none', 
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
    );
}

// ==========================================
// 🎬 MAIN COMPONENT
// ==========================================
export default function LAB() {
  const scrollOffsetRef = useRef(0);
  const r3fScrollDomRef = useRef(null); 
  const [scrollOffset, setScrollOffset] = useState(0);
  const isMobile = useIsMobile();
  const [isLoaded, setIsLoaded] = useState(false); 
  const location = useLocation();
  const projectId = location.state?.projectId;

  // 🟢 OPTIMIZATION: State to pause 3D rendering when modal is open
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
    if (projectId && r3fScrollDomRef.current) {
      const scrollEl = r3fScrollDomRef.current;
      scrollEl.scrollTop = scrollEl.scrollHeight;
    }
  }, [projectId, r3fScrollDomRef.current]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let raf;
    const tick = () => {
      if (scrollOffsetRef.current !== scrollOffset) {
        setScrollOffset(scrollOffsetRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    if (!isPaused) { // Only loop if not paused
        raf = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(raf);
  }, [scrollOffset, isPaused]);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#ffffff', position: 'relative', overflow: 'hidden' }}>
      
      <LoadingOverlay isLoaded={isLoaded} />
      <LabIntroOverlay scrollOffset={scrollOffset} isLoaded={isLoaded} />
      
      {/* 🟢 NEW: Scroll Indicator Added */}
      <ScrollPrompt scrollOffset={scrollOffset} isLoaded={isLoaded} />

      {/* 🟢 OPTIMIZED: frameloop pauses rendering when isPaused is true */}
      <Canvas shadows camera={{ position: [5, 5, 5], fov: 45 }} frameloop={isPaused ? "never" : "always"}>
        <ambientLight intensity={2000.5} />
        <directionalLight position={[10, 20, 10]} intensity={1000.5} castShadow />
        <directionalLight position={[-10, 5, -5]} intensity={100.8} />
        
        {isLoaded && <TheTowerModel />}
        
        <SceneController scrollOffsetRef={scrollOffsetRef} r3fScrollDomRef={r3fScrollDomRef} isMobile={isMobile} />

        <fog attach="fog" args={['#f5f5f5', 10, 300]} />
        <color attach="background" args={['#f5f5f5']} />
        
        <Preload all />
      </Canvas>

      <TransitionWhitePage 
        scrollOffset={scrollOffset} 
        isMobile={isMobile} 
        r3fScrollDomRef={r3fScrollDomRef}
        onModalStateChange={setIsPaused}
        projectId={projectId}
      />
      
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}

useGLTF.preload('/model_WhiteTower.glb');