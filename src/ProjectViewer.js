import React from 'react';

const ProjectViewer = ({ projectFolder }) => {
  // آدرس فایل HTML در پوشه پابلیک
  const tourUrl = `/tours/${projectFolder}/index.html`;

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'fixed', top: 0, left: 0, zIndex: 50, background: '#000' }}>
      
      {/* دکمه بستن (اختیاری) */}
      {/* <button style={{position: 'absolute', top: 20, right: 20, zIndex: 60}}>Close</button> */}

      <iframe 
        src={tourUrl}
        style={{ width: '100%', height: '100%', border: 'none' }}
        title="Virtual Tour"
        allowFullScreen
        loading="lazy"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
      />
    </div>
  );
};

export default ProjectViewer;