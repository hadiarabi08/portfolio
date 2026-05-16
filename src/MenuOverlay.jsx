import React, { useState } from 'react';

// آیتم تکی منو
const MenuItem = ({ label, onClick }) => {
  const [hovered, setHover] = useState(false);

  return (
    <div 
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        cursor: 'pointer',
        color: '#ffffff',
        fontSize: '1.5rem',
        fontWeight: '300',
        letterSpacing: '0.2em',
        marginBottom: '40px',
        transition: 'all 0.3s ease',
        textShadow: hovered 
          ? '0 0 10px rgba(255,255,255,1.9), 0 0 20px rgba(255, 255, 255, 0.97), 0 0 30px rgba(255, 255, 255, 0.4)' 
          : 'none',
        opacity: hovered ? 1 : 0.8,
        transform: hovered ? 'scale(1.1)' : 'scale(1)',
      }}
    >
      {label}
    </div>
  );
};

// کانتینر کل منو
export default function MenuOverlay({ onCategorySelect, isMobile }) {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 10,
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: isMobile ? '2rem' : '6rem',
      pointerEvents: 'none',
    }}>
       <div style={{ 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        gap: isMobile ? '30px' : '100px',
        pointerEvents: 'auto'
      }}>
        {isMobile ? (
          <>
            <MenuItem label="LAB" onClick={() => onCategorySelect('LAB')} />
            <MenuItem label="ARCHITECTURE" onClick={() => onCategorySelect('ARC')} />
            <MenuItem label="INTERIOR" onClick={() => onCategorySelect('IND')} />
            <MenuItem label="DIGITAL" onClick={() => onCategorySelect('DGD')} />
          </>
        ) : (
          <>
            <MenuItem label="LAB" onClick={() => onCategorySelect('LAB')} />
            <MenuItem label="ARCHITECTURE" onClick={() => onCategorySelect('ARC')} />
            <MenuItem label="INTERIOR" onClick={() => onCategorySelect('IND')} />
            <MenuItem label="DIGITAL" onClick={() => onCategorySelect('DGD')} />
          </>
        )}
      </div>
    </div>
  );
}