import React, { useState, useEffect } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; 

export default function DecoderText({ text, start = true, delay = 0, className = '', style = {} }) {
  const [output, setOutput] = useState('');
  
  useEffect(() => {
    if (!start || !text) { 
        setOutput(text || ''); 
        return; 
    }

    let animationFrameId;
    const duration = 1000; 
    const startTime = Date.now() + delay;

    const animate = () => {
      const now = Date.now();
      if (now < startTime) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const revealedCount = Math.floor(progress * text.length);
      const scrambled = text.split('').map((char, i) => {
        if (char === ' ') return ' ';
        if (i < revealedCount) return char;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join('');
      setOutput(scrambled);
      if (progress < 1) animationFrameId = requestAnimationFrame(animate);
    };
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [text, start, delay]);

  return <span className={className} style={style}>{output}</span>;
}
