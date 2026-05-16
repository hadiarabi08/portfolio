import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Howl, Howler } from 'howler';
import DecoderText from './DecoderText';

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // --- STATE ---
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isOpen, setIsOpen] = useState(false); 
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hoveredProject, setHoveredProject] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);

  // --- CURSOR REFS ---
  const cursorDot = useRef(null);
  const cursorRing = useRef(null);
  const cursorRequestRef = useRef(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });

  // --- CONTACT INFO ---
  const CONTACT_INFO = {
    call: "+971525533718",
    displayCall: "+971 52 55 33 718",
    social: "989352536915",
    email: "hadiarabi35@gmail.com"
  };

  // --- 🟢 ROUTE LOGIC 🟢 ---
  const currentPath = location.pathname;
  const isHomePage = currentPath === '/';
  const isWorksPage = currentPath === '/works';
  const isIdentityPage = currentPath === '/identity';
  const isVRTourPage = currentPath === '/int/vrtour';


  const PROJECTS = [
    { path: '/lab', title: 'LAB' },
    { path: '/arc', title: 'ARCHITECTURE' },
    { path: '/int', title: 'INTERIOR' },
    { path: '/dgd', title: 'DIGITAL' }
  ];

  // 🟢 MENU DATA
  const MENU_PROJECTS = {
    LAB: [
      { id: 1, title: "WHITE TOWER", image: "/images/LAB/LAB_T4.webp" },
      { id: 2, title: "WINDCATCHERS", image: "/images/LAB/LAB_W1.webp" },
      { id: 3, title: "NATURE-ART CENTER", image: "/images/LAB/LAB_N03.webp" },
      { id: 4, title: "VAHDAT HALL", image: "/images/LAB/LAB_V00.webp" },
      { id: 5, title: "HOTEL", image: "/images/LAB/LAB_HK_01.webp" },
      { id: 6, title: "AI FUTURE", image: "/images/LAB/LAB_AI00.webp" },
      { id: 7, title: "VR FUTURE", image: "/images/LAB/LAB_VR00.webp" },
      { id: 8, title: "AR FUTURE", image: "/images/LAB/LAB_AR00.webp" },
    ],
    ARCHITECTURE: [
      { id: 1, title: "TAJVAND VILLA", image: "/images/ARC/TJ/TJ_01.webp" },
      { id: 2, title: "FANIRAN FACTORY", image: "/images/ARC/FN/FN_22.webp" },
      { id: 3, title: "YOUSEF ABAD", image: "/images/ARC/YA/YA_04.webp" },
      { id: 4, title: "SIAHKAL VILLA", image: "/images/ARC/SK/SK_01.webp" },
      { id: 5, title: "MOTELQU VILLA", image: "/images/ARC/MQ/MQ_08.webp" },
      { id: 6, title: "OTHER PROJECTS", image: "/images/ARC/OT/OT_01.webp" },
    ],
    INTERIOR: [
      { id: 1, title: "EVE NAIL SALON", image: "/images/INT/EV/EV_12.webp" },
      { id: 2, title: "SABETI VILLA", image: "/images/INT/SB/SB_01.webp" },
      { id: 3, title: "MOROCCO RESTAURANT", image: "/images/INT/MR/MR_01.webp" },
      { id: 4, title: "PRIVATE OFFICE", image: "/images/INT/PO/PO_01.webp" },
      { id: 5, title: "ATLAS MALL", image: "/images/INT/AM/AM_01.webp" },
      { id: 6, title: "OTHER PROJECTS", image: "/images/INT/OP/OP_01.webp" },
    ],
    DIGITAL: [
      { id: 1, title: "WEB DESIGN", image: "/images/DGD/DGD_WEB.jpg"},
      { id: 2, title: "VR/AR EXPERIENCE", image: "/images/LAB/LAB_AR00.webp"},
      { id: 3, title: "ARCH VISUALIZATION", image: "/images/LAB/LAB_T1.webp" },
    
    ],
  };

  const projectIndex = PROJECTS.findIndex(p => p.path === currentPath);
  const isProjectPage = projectIndex !== -1;
  
  let nextProject = null;
  let prevProject = null;

  if (isProjectPage) {
    const nextIndex = (projectIndex + 1) % PROJECTS.length;
    const prevIndex = (projectIndex - 1 + PROJECTS.length) % PROJECTS.length;
    nextProject = PROJECTS[nextIndex];
    prevProject = PROJECTS[prevIndex];
  }

  // --- HANDLERS ---
  const showToastMessage = (msg) => { setToastMsg(msg); setShowToast(true); setTimeout(() => setShowToast(false), 3000); };
  
  const handleCall = (e) => { 
      if(window.innerWidth > 768){ 
          e.preventDefault(); 
          navigator.clipboard.writeText(CONTACT_INFO.call); 
          showToastMessage(`Copied: ${CONTACT_INFO.displayCall}`); 
      } 
  };
  
  const handleEmail = (e) => { e.preventDefault(); e.stopPropagation(); navigator.clipboard.writeText(CONTACT_INFO.email); showToastMessage("Email copied!"); window.open(`mailto:${CONTACT_INFO.email}`, '_blank'); };

  const handleBack = () => {
    if (isVRTourPage) {
      navigate(-1);
    } else if (isProjectPage) {
      const event = new CustomEvent('app:navigate-back', { cancelable: true });
      const handled = !window.dispatchEvent(event);
      if (!handled) {
        navigate('/works');
      }
    } else if (isWorksPage || isIdentityPage) {
      navigate('/');
    } else {
      navigate(-1);
    }
  };

  const toggleSound = (e) => {
      e.stopPropagation();
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
          Howler.ctx.resume();
      }
      const newMutedState = !isMuted;
      setIsMuted(newMutedState);
      Howler.mute(newMutedState); 
  };

  useEffect(() => {
    const closeMenu = (e) => { if (isOpen && !e.target.closest('.contact-container')) setIsOpen(false); };
    const preventRightClick = (e) => { e.preventDefault(); return false; };
    document.addEventListener('click', closeMenu);
    document.addEventListener('contextmenu', preventRightClick);
    return () => { document.removeEventListener('click', closeMenu); document.removeEventListener('contextmenu', preventRightClick); };
  }, [isOpen]);

  useEffect(() => {
    const onMouseMove = (e) => { mousePos.current = { x: e.clientX, y: e.clientY }; if (cursorDot.current) cursorDot.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
    const onMouseDown = () => { if (cursorRing.current) cursorRing.current.style.transform += ` scale(0.8)`; };
    const onMouseUp = () => { if (cursorRing.current) cursorRing.current.style.transform = cursorRing.current.style.transform.replace(' scale(0.8)', ''); };
    const hoverStart = () => { if (cursorRing.current) cursorRing.current.classList.add('hovered'); };
    const hoverEnd = () => { if (cursorRing.current) cursorRing.current.classList.remove('hovered'); };
    const animateRing = () => {
        const delay = 0.15;
        ringPos.current.x += (mousePos.current.x - ringPos.current.x) * delay;
        ringPos.current.y += (mousePos.current.y - ringPos.current.y) * delay;
        if (cursorRing.current) cursorRing.current.style.transform = `translate(${ringPos.current.x}px, ${ringPos.current.y}px)`;
        cursorRequestRef.current = requestAnimationFrame(animateRing);
    };
    window.addEventListener('mousemove', onMouseMove); window.addEventListener('mousedown', onMouseDown); window.addEventListener('mouseup', onMouseUp);
    cursorRequestRef.current = requestAnimationFrame(animateRing);
    const addListeners = () => {
        const hoverables = document.querySelectorAll('a, button, .sidebar-btn, .contact-container, .menu-item, .menu-close-btn, .icon-btn, .sound-btn');
        hoverables.forEach(el => { el.addEventListener('mouseenter', hoverStart); el.addEventListener('mouseleave', hoverEnd); });
    };
    addListeners();
    const observer = new MutationObserver(addListeners);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
        window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mousedown', onMouseDown); window.removeEventListener('mouseup', onMouseUp);
        cancelAnimationFrame(cursorRequestRef.current); observer.disconnect();
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(isMenuOpen ? 'menupause' : 'menuresume'));
  }, [isMenuOpen]);

  return (
    <>
      <div className={`toast-notification ${showToast ? 'show' : ''}`}>{toastMsg}</div>
      <div ref={cursorDot} className="cursor-dot"></div>
      <div ref={cursorRing} className="cursor-ring"></div>

      <div className={`menu-backdrop ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}></div>
      <div className={`side-menu-panel ${isMenuOpen ? 'active' : ''}`}>
         <div className="menu-header">
    <div style={{ display: 'flex', gap: '30px', flexGrow: 1 }}>
        <span className="menu-header-title" onClick={() => { setIsMenuOpen(false); navigate('/works'); }}>WORKS</span>
        <span className="menu-header-title" onClick={() => { setIsMenuOpen(false); navigate('/identity'); }}>IDENTITY</span>
    </div>
    <div className="menu-close-btn" onClick={() => setIsMenuOpen(false)}>✕</div>
</div>
         <div className="menu-content">
            <div className="menu-categories">
                {PROJECTS.map(proj => (
                    <div className="menu-category" key={proj.path}>
                        <h3 
                            onClick={() => { setIsMenuOpen(false); navigate(proj.path); }}
                            onMouseEnter={() => setHoveredCategory(proj.title)}
                            onMouseLeave={() => setHoveredCategory(null)}
                            className={hoveredCategory === proj.title ? 'simple-hover-effect' : ''}
                        >
                            <DecoderText text={proj.title} start={isMenuOpen} />
                        </h3>
                        <div className="menu-project-grid">
                            {MENU_PROJECTS[proj.title].map(p => (
                                <div 
                                    key={p.id} 
                                    className={`menu-project-item ${hoveredProject === p.id ? 'simple-hover-effect' : ''}`}
                                    onClick={() => { setIsMenuOpen(false); navigate(proj.path, { state: { projectId: p.id } }); }}
                                    onMouseEnter={() => setHoveredProject(p.id)}
                                    onMouseLeave={() => setHoveredProject(null)}
                                >
                                    <img src={p.image} alt={p.title} className="menu-project-image" />
                                    <span className="menu-project-title">
                                        <DecoderText text={p.title} start={isMenuOpen} />
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
         </div>
      </div>
      <div className={`contact-backdrop ${isOpen ? 'active' : ''}`} onClick={() => setIsOpen(false)}></div>

      <div className="sidebar-container left-container">
        {!isHomePage && (
            <>
                <div className="sidebar-btn btn-top" onClick={handleBack} title="Go Back">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="nav-icon"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                </div>
                {isProjectPage && prevProject ? (
                    <>
                        <div className="sidebar-btn btn-middle" onClick={() => navigate(prevProject.path)}>
                            <span className="side-text nav-text">PREV : {prevProject.title}</span>
                        </div>
                        <div className="sidebar-btn btn-bottom" onClick={() => navigate('/works')}>
                            <span className="side-text main-text" style={{ fontSize: '0.8rem' }}>WORKS</span>
                        </div>
                    </>
                ) : isWorksPage ? (
                    <div className="sidebar-btn btn-stretch" onClick={() => navigate('/identity')}>
                        <span className="side-text main-text">IDENTITY</span>
                    </div>
                ) : isIdentityPage ? (
                    <div className="sidebar-btn btn-stretch" onClick={() => navigate('/works')}>
                        <span className="side-text main-text">WORKS</span>
                    </div>
                ) : (
                    <div className="sidebar-btn btn-stretch" style={{pointerEvents: 'none', borderRight: 'none'}}></div>
                )}
            </>
        )}
      </div>

      <div className="sidebar-container right-container">
        {!isHomePage && (
            <>
                <div className="sidebar-btn btn-top" onClick={() => setIsMenuOpen(true)} title="Menu">
                     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="nav-icon"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                </div>
                {isProjectPage && nextProject ? (
                  <>
                      <div className="sidebar-btn btn-middle" onClick={() => navigate(nextProject.path)}>
                        <span className="side-text nav-text">NEXT : {nextProject.title}</span>
                      </div>
                      <div className="sidebar-btn btn-bottom" onClick={() => navigate('/identity')}>
                        <span className="side-text main-text">IDENTITY</span>
                      </div>
                  </>
                ) : isWorksPage ? (
                  <div className="sidebar-btn btn-stretch" onClick={() => navigate('/')}>
                    <span className="side-text main-text">HOME</span>
                  </div>
                ) : isIdentityPage ? (
                  <div className="sidebar-btn btn-stretch" onClick={() => navigate('/')}>
                    <span className="side-text main-text">HOME</span>
                  </div>
                ) : (
                    <div className="sidebar-btn btn-stretch" style={{pointerEvents: 'none', borderLeft: 'none'}}></div>
                )}
            </>
        )}
      </div>

      <><div className={`sound-btn ${isOpen ? 'move-right' : ''}`} onClick={toggleSound}>
    <div className="glass-reflection"></div>
    {isMuted ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>}
  </div><div className={`contact-container ${isOpen ? 'open' : 'closed'}`} onMouseEnter={() => { if (window.innerWidth > 768) setIsOpen(true); } } onMouseLeave={() => { if (window.innerWidth > 768) setIsOpen(false); } } onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); } }>
      <div className="glass-reflection"></div>
      <div className="contact-label"><div className="desktop-only-content"><span className="pulse-dot"></span> CONTACT</div><div className="mobile-only-icon"><span className="pulse-dot" style={{ position: 'absolute', top: '8px', right: '8px' }}></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg></div></div>
      <div className="icons-wrapper">
        <a href={`https://t.me/+${CONTACT_INFO.social}`} className="icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></a>
        <a href={`https://wa.me/${CONTACT_INFO.social}`} className="icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg></a>
        <a href={`tel:${CONTACT_INFO.call}`} onClick={handleCall} className="icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg></a>
        <a href="#" onClick={handleEmail} className="icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg></a>
        <a href="https://www.instagram.com/hadiarabi_/" className="icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
      </div>
    </div><style>{`
        @media (hover: hover) { * { cursor: none !important; } }
        @media (pointer: coarse) { .cursor-dot, .cursor-ring { display: none !important; } }
        .cursor-dot { position: fixed; top: 0; left: 0; width: 10px; height: 10px; background-color:  rgba(105, 105, 105, 0.7); border-radius: 50%; pointer-events: none; z-index: 100000; transform: translate(-50%, -50%); mix-blend-mode: difference; }
        .cursor-ring { position: fixed; top: 0; left: 0; width: 20px; height: 20px; border: 2px solid rgba(95, 95, 95, 0.61); border-radius: 50%; pointer-events: none; z-index: 99999; transform: translate(-50%, -50%); transition: width 0.3s, height 0.3s, background-color 0.3s, border-color 0.3s; mix-blend-mode: difference; }
        .cursor-ring.hovered { width: 30px; height: 30px; background-color: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.8); }
        html, body, #root { user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; cursor: none !important; }
        .sidebar-container, .contact-container, .side-menu-panel, .toast-notification, .menu-backdrop, .sound-btn { user-select: none; -webkit-user-select: none; }
        .sidebar-container { position: fixed; top: 0; height: 100vh; width: 40px; z-index: 9990; display: flex; flex-direction: column; pointer-events: none; }
        .left-container { left: 0; }
        .right-container { right: 0; align-items: flex-end; }
        .sidebar-btn { width: 40px; background-color: rgba(0, 0, 0, 0.03); backdrop-filter: blur(2px); box-shadow: inset 0 0 15px rgba(0, 0, 0, 0.05); display: flex; justify-content: center; align-items: center; cursor: pointer; transition: all 0.3s ease; pointer-events: auto; border-bottom: 2px solid ${isIdentityPage ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'}; }
        @media (hover: hover) { .sidebar-btn:hover { background-color: rgba(0, 0, 0, 0.08); width: 60px; } .sidebar-btn:hover .side-text { letter-spacing: 8px; } }
        .sidebar-btn:active { background-color: rgba(0, 0, 0, 0.15); }
        .left-container .sidebar-btn { border-right: 2px solid ${isIdentityPage ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'}; }
        .right-container .sidebar-btn { border-left: 2px solid ${isIdentityPage ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'}; }
        .btn-top { height: 10vh; flex-shrink: 0; }
        .btn-middle { height: 45vh; flex-shrink: 0; }
        .btn-bottom { flex-grow: 1; border-bottom: none; }
        .btn-stretch { flex-grow: 1; border-bottom: none; }
        .nav-icon { width: 18px; height: 18px; color: ${isIdentityPage ? '#fff' : '#000'}; }
        .side-text { font-family: 'Inter', sans-serif; font-size: 0.8rem; color: ${isIdentityPage ? '#fff' : '#000'}; font-weight: 600; letter-spacing: 6px; text-transform: uppercase; writing-mode: vertical-rl; text-orientation: mixed; transform: rotate(180deg); transition: all 0.3s ease; white-space: nowrap; }
        .nav-text { font-size: 0.75rem; letter-spacing: 4px; opacity: 0.8; }
        .menu-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(3px); z-index: 9998; opacity: 0; visibility: hidden; transition: 0.4s; pointer-events: none; }
        .menu-backdrop.active { opacity: 1; visibility: visible; pointer-events: auto; }
        .side-menu-panel { position: fixed; top: 0; right: 0; width: 80vw; height: 100%; background: rgba(20, 20, 20, 0.4); backdrop-filter: blur(20px); border-left: 1px solid rgba(255, 255, 255, 0.1); box-shadow: -10px 0 30px rgba(0,0,0,0.5); z-index: 9999; transform: translateX(100%); transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1); display: flex; flex-direction: column; }
        .side-menu-panel.active { transform: translateX(0); }
        .menu-header { padding: 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .menu-header-title { color: #fff; font-size: 0.8rem; letter-spacing: 4px; opacity: 0.7; cursor: pointer; font-weight: 300;}
        .menu-header-title:hover { opacity: 1; }
        .menu-close-btn { color: #fff; cursor: pointer; font-size: 1.2rem; transition: 0.3s; }
        .menu-close-btn:hover { color: #00ffcc; transform: rotate(90deg); }
        .menu-content { padding: 30px; overflow-y: auto; flex-grow: 1; display: flex; flex-direction: column; gap: 40px; scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.3) transparent; }
        .menu-categories { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px; }
        .menu-category h3 { color: #fff; font-size: 1rem; font-weight: 300; letter-spacing: 4px; margin-bottom: 20px; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; display: inline-block; transition: 0.3s; }
        .menu-project-grid { display: flex; flex-direction: column; gap: 15px; }
        .menu-project-item { display: flex; align-items: center; gap: 15px; cursor: pointer; color: #aaa; transition: 0.2s; }
        .menu-project-item:hover { color: #fff; }
        .menu-project-image { width: 60px; height: 40px; object-fit: cover; border-radius: 4px; opacity: 0.7; transition: 0.3s; }
        .menu-project-item:hover .menu-project-image { opacity: 1; transform: scale(1.05); }
        .menu-project-title { font-size: 0.9rem; }
        .menu-content::-webkit-scrollbar { width: 4px; }
        .menu-content::-webkit-scrollbar-track { background: transparent; }
        .menu-content::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.3); border-radius: 4px; }
        .menu-content::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.5); }
        .contact-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(3px); z-index: 9994; opacity: 0; visibility: hidden; pointer-events: none; transition: all 0.4s ease; }
        .contact-backdrop.active { opacity: 1; visibility: visible; pointer-events: auto; }
        .contact-container { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 9995; cursor: pointer; width: 130px; height: 30px; background-color: rgba(77, 77, 77, 0.12); backdrop-filter: blur(1px); border: 2px solid rgba(255, 255, 255, 0.23); border-radius: 40px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.23); display: flex; align-items: center; justify-content: center; overflow: hidden; transition: all 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
        .glass-reflection { position: absolute; top: 0; left: 0; right: 0; height: 70%; background: linear-gradient(to bottom, rgba(255, 255, 255, 0.47) 0%, rgba(255, 255, 255, 0.07) 100%); pointer-events: none; z-index: 0; }
        .icon-btn { color: rgba(255, 255, 255, 0.7); width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; }
        .icon-btn svg { width: 20px; height: 20px; display: block; }
        .icon-btn:hover { color: #fff; transform: scale(1.2); filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.6)); }
        .icons-wrapper { display: flex; justify-content: space-evenly; align-items: center; width: 100%; height: 100%; opacity: 0; transform: scale(0.9); transition: all 0.4s ease; pointer-events: none; z-index: 2; }
        .contact-container.open .icons-wrapper { opacity: 1; transform: scale(1); pointer-events: auto; transition-delay: 0.15s; }
        .sound-btn { position: fixed; bottom: 20px; left: calc(50% + 90px); z-index: 9996; cursor: pointer; width: 30px; height: 30px; background-color: rgba(77, 77, 77, 0.12); backdrop-filter: blur(1px); border: 2px solid rgba(255, 255, 255, 0.23); border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; color: rgba(255, 255, 255, 0.7); transition: all 0.6s cubic-bezier(0.22, 1, 0.36, 1); box-shadow: 0 5px 15px rgba(0,0,0,0.2); }
        .sound-btn:hover { transform: scale(1.1); color: #fff; border-color: rgba(255, 255, 255, 0.5); }
        .sound-btn.move-right { left: calc(50% + 205px); } 
        @media (min-width: 769px) { .contact-container.open { width: 360px; height: 30px; bottom: 20px; background-color: rgba(173, 173, 173, 0.23); backdrop-filter: blur(1px); border-color: rgba(218, 218, 218, 0.33); } .icons-wrapper { flex-direction: row; } .mobile-only-icon { display: none !important; } .desktop-only-content { display: flex !important; } }
        @media (max-width: 768px) { 
            .side-menu-panel { width: 90vw; }
            .contact-container { left: 5rem; border-radius: 50px; } 
            .contact-container.closed { width: 50px; height: 50px; background-color: rgba(87, 87, 87, 0.27); backdrop-filter: blur(1px); } 
            .contact-container.open { width: 40px; height: 260px; bottom: 20px; background-color: rgba(90, 90, 90, 0.29); backdrop-filter: blur(1px); flex-direction: column; } 
            .icons-wrapper { flex-direction: column-reverse; gap: 15px; padding-bottom: 10px; } 
            .desktop-only-content { display: none !important; } 
            .mobile-only-icon { display: flex !important; } 
            .sound-btn { left: 8.5rem; bottom: 20px; }
            .sound-btn.move-right { left: 8.5rem; } 
        }
        .contact-label { position: absolute; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; transition: all 0.4s ease; opacity: 1; z-index: 2; } 
        .contact-container.open .contact-label { opacity: 0; pointer-events: none; transform: scale(0.8); } 
        .desktop-only-content { align-items: center; gap: 8px; color: #ffffff; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.81); font-family: 'Inter', sans-serif; font-weight: 400; letter-spacing: 2px; font-size: 0.65rem; } 
        .mobile-only-icon { align-items: center; justify-content: center; color: #ffffff; width: 100%; height: 100%; } 
        .pulse-dot { width: 3px; height: 3px; background-color: #00ffcc; border-radius: 50%; box-shadow: 0 0 5px #00ffcc; animation: pulse 3s infinite; } 
        @keyframes pulse { 0% { opacity: 0.4; } 50% { opacity: 1; } 100% { opacity: 0.4; } } 
        .toast-notification { position: fixed; top: 30px; left: 50%; transform: translateX(-50%) translateY(-100px); background-color: rgba(236, 223, 204, 0.95); color: #111; padding: 8px 20px; border-radius: 20px; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 0.85rem; z-index: 1000; opacity: 0; transition: all 0.5s cubic-bezier(0.25, 1, 0.5, 1); box-shadow: 0 5px 15px rgba(0,0,0,0.3); } 
        .toast-notification.show { transform: translateX(-50%) translateY(0); opacity: 1; text-shadow: 0 0 3px rgba(0, 0, 0, 0.9); } 
      `}</style></>
    </>
  );
}