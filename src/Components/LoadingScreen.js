import React from 'react';

const LoadingScreen = () => {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'linear-gradient(135deg, #1a0533 0%, #2d0a5e 50%, #1a0533 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }}>
      <style>{`
        @keyframes spinRing { to { transform: rotate(360deg); } }
        @keyframes spinRingRev { to { transform: rotate(-360deg); } }
        @keyframes loadPulse {
          0%, 100% { opacity: 0.6; transform: scaleX(0.95); }
          50% { opacity: 1; transform: scaleX(1); }
        }
        @keyframes floatLogo {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      {/* Circular Logo with spinning rings */}
      <div style={{ position: 'relative', marginBottom: '28px', width: '90px', height: '90px' }}>

        {/* Outer spinning ring */}
        <div style={{
          position: 'absolute', top: '-14px', left: '-14px', right: '-14px', bottom: '-14px',
          border: '3px solid rgba(255,255,255,0.25)',
          borderTopColor: '#d946ef',
          borderRadius: '50%',
          animation: 'spinRing 1.8s linear infinite',
        }} />

        {/* Inner spinning ring */}
        <div style={{
          position: 'absolute', top: '-7px', left: '-7px', right: '-7px', bottom: '-7px',
          border: '2px solid rgba(255,255,255,0.1)',
          borderBottomColor: '#8224bf',
          borderRadius: '50%',
          animation: 'spinRingRev 1.2s linear infinite',
        }} />

        {/* White circle background + logo */}
        <div style={{
          width: '90px', height: '90px', borderRadius: '50%',
          background: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 40px rgba(217,70,239,0.4)',
          animation: 'floatLogo 3s ease-in-out infinite',
          overflow: 'hidden',
        }}>
          <img
            src="/keep-logo.png"
            alt="KEEP"
            style={{ width: '80px', height: '80px', objectFit: 'contain', borderRadius: '50%' }}
            onError={e => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          {/* Fallback "K" if logo fails to load */}
          <div style={{
            display: 'none', width: '80px', height: '80px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #8224bf, #d946ef)',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', fontWeight: '900', color: 'white',
          }}>K</div>
        </div>
      </div>

      {/* Title */}
      <h1 style={{
        color: 'white', fontSize: '1.5rem', fontWeight: '800',
        marginBottom: '4px', letterSpacing: '-0.5px'
      }}>
        $KEEP <span style={{ fontWeight: 300, color: 'rgba(255,255,255,0.6)' }}>NETWORK</span>
      </h1>

      {/* Loading bar */}
      <div style={{
        width: '200px', height: '4px', background: 'rgba(255,255,255,0.1)',
        borderRadius: '2px', overflow: 'hidden', marginTop: '24px'
      }}>
        <div style={{
          height: '100%', width: '60%',
          background: 'linear-gradient(90deg, #8224bf, #d946ef)',
          borderRadius: '2px',
          animation: 'loadPulse 1.5s ease-in-out infinite',
          transformOrigin: 'left',
        }} />
      </div>

      <p style={{
        color: 'rgba(255,255,255,0.4)', marginTop: '12px',
        fontSize: '0.8rem', letterSpacing: '0.05em'
      }}>
        Loading...
      </p>
    </div>
  );
};

export default LoadingScreen;