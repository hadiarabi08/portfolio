import React from 'react';

export default function VRTour({ tourUrl = "/tours/SBTour/index.html" }) {
  return (
    <div style={{ position: 'absolute', inset: 0, width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <iframe
        src={tourUrl}
        style={{ width: '100%', height: '100%', border: 'none' }}
        allow="xr-spatial-tracking; fullscreen"
        title="Virtual Tour"
      />
    </div>
  );
}
