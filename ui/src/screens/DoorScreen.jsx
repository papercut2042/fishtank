import { useState } from 'react'

export default function DoorScreen({ onEnter }) {
  const [opening, setOpening] = useState(false)

  const handleClick = () => {
    setOpening(true)
    setTimeout(onEnter, 800)
  }

  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a1a 100%)',
      gap: '40px',
    }}>
      {/* Title */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '28px', color: '#ffcc00', marginBottom: '12px', letterSpacing: '4px' }}>
          🦈 FISH TANK
        </div>
        <div style={{ fontSize: '10px', color: '#888', letterSpacing: '2px' }}>
          STARTUP PRESSURE TESTER
        </div>
      </div>

      {/* Pixel Door */}
      <div
        onClick={handleClick}
        style={{
          cursor: opening ? 'default' : 'pointer',
          position: 'relative',
          width: '140px',
          height: '200px',
        }}
      >
        {/* Door frame */}
        <div style={{
          position: 'absolute', inset: 0,
          border: '6px solid #888',
          background: '#1a1a1a',
          boxShadow: '6px 6px 0 #000',
        }} />

        {/* Door panel */}
        <div style={{
          position: 'absolute', inset: '10px',
          background: opening ? 'transparent' : '#5c3a1e',
          border: opening ? 'none' : '4px solid #3a2010',
          transition: 'all 0.8s ease',
          transformOrigin: 'left center',
          transform: opening ? 'perspective(400px) rotateY(-85deg)' : 'none',
          boxShadow: opening ? 'none' : 'inset 2px 2px 0 #7a5030',
        }}>
          {/* Door knob */}
          {!opening && (
            <div style={{
              position: 'absolute', right: '12px', top: '50%',
              width: '10px', height: '10px',
              background: '#ffcc00',
              border: '2px solid #aa8800',
              borderRadius: '50%',
            }} />
          )}
          {/* Door panels decoration */}
          {!opening && <>
            <div style={{ position: 'absolute', top: '12px', left: '10px', right: '10px', height: '50px', border: '3px solid #3a2010' }} />
            <div style={{ position: 'absolute', bottom: '12px', left: '10px', right: '10px', height: '50px', border: '3px solid #3a2010' }} />
          </>}
        </div>

        {/* Light from inside when opening */}
        {opening && (
          <div style={{
            position: 'absolute', inset: '10px',
            background: 'radial-gradient(ellipse, rgba(255,200,50,0.4), transparent)',
            animation: 'fadeIn 0.3s ease forwards',
          }} />
        )}
      </div>

      {/* Click prompt */}
      {!opening && (
        <div style={{
          fontSize: '10px', color: '#ffcc00',
          animation: 'blink 1.2s step-end infinite',
          letterSpacing: '2px',
        }}>
          ▶ CLICK TO ENTER
        </div>
      )}
    </div>
  )
}
