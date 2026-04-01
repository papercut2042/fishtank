import { useState, useEffect, useRef } from 'react'
import Character from '../components/Character'

const WELCOME_TEXT = "Welcome to Fish Tank! What startup idea do you have for us today?"

export default function IntroScreen({ onSubmit }) {
  const [displayed, setDisplayed] = useState('')
  const [inputVisible, setInputVisible] = useState(false)
  const [idea, setIdea] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)

  // Typewriter effect for welcome text
  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      setDisplayed(WELCOME_TEXT.slice(0, i + 1))
      i++
      if (i >= WELCOME_TEXT.length) {
        clearInterval(interval)
        setTimeout(() => setInputVisible(true), 400)
      }
    }, 40)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (inputVisible && inputRef.current) inputRef.current.focus()
  }, [inputVisible])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!idea.trim() || loading) return
    setLoading(true)
    onSubmit(idea.trim())
  }

  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a1a 100%)',
      gap: '40px', padding: '40px',
      animation: 'fadeIn 0.5s ease forwards',
    }}>
      {/* Title bar */}
      <div style={{ fontSize: '14px', color: '#ffcc00', letterSpacing: '4px' }}>
        🦈 FISH TANK
      </div>

      {/* Investor Critic character — Mr. Mackey */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '30px', maxWidth: '700px', width: '100%' }}>
        <div style={{ flexShrink: 0 }}>
          <Character id="investor" scale={2} active />
          <div style={{ fontSize: '7px', color: '#888', textAlign: 'center', marginTop: '8px' }}>
            MR. MACKEY
          </div>
          <div style={{ fontSize: '6px', color: '#ffcc00', textAlign: 'center' }}>
            INVESTOR
          </div>
        </div>

        {/* Speech bubble */}
        <div style={{
          flex: 1,
          background: '#fff',
          color: '#000',
          padding: '20px',
          border: '4px solid #000',
          boxShadow: '4px 4px 0 #000',
          position: 'relative',
          minHeight: '80px',
        }}>
          {/* Bubble tail pointing left */}
          <div style={{
            position: 'absolute', left: '-20px', top: '20px',
            width: 0, height: 0,
            borderTop: '10px solid transparent',
            borderBottom: '10px solid transparent',
            borderRight: '20px solid #000',
          }} />
          <div style={{
            position: 'absolute', left: '-14px', top: '22px',
            width: 0, height: 0,
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
            borderRight: '16px solid #fff',
          }} />

          <p style={{ fontSize: '10px', lineHeight: '1.8', letterSpacing: '1px' }}>
            {displayed}
            {displayed.length < WELCOME_TEXT.length && (
              <span style={{ animation: 'blink 0.8s step-end infinite' }}>█</span>
            )}
          </p>
        </div>
      </div>

      {/* Idea input */}
      {inputVisible && (
        <form onSubmit={handleSubmit} style={{
          width: '100%', maxWidth: '700px',
          animation: 'fadeIn 0.4s ease forwards',
        }}>
          <div style={{ fontSize: '8px', color: '#888', marginBottom: '10px' }}>
            YOUR IDEA:
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              ref={inputRef}
              value={idea}
              onChange={e => setIdea(e.target.value)}
              disabled={loading}
              placeholder="describe your startup..."
              style={{
                flex: 1,
                background: '#000',
                color: '#ffcc00',
                border: '4px solid #ffcc00',
                padding: '14px',
                fontFamily: "'Press Start 2P', monospace",
                fontSize: '9px',
                outline: 'none',
                boxShadow: '4px 4px 0 #aa8800',
              }}
            />
            <button
              type="submit"
              disabled={!idea.trim() || loading}
              style={{
                background: loading ? '#333' : '#ffcc00',
                color: '#000',
                border: '4px solid #aa8800',
                padding: '14px 20px',
                fontFamily: "'Press Start 2P', monospace",
                fontSize: '9px',
                cursor: loading ? 'default' : 'pointer',
                boxShadow: '4px 4px 0 #000',
                whiteSpace: 'nowrap',
              }}
            >
              {loading ? 'LOADING...' : '▶ ENTER'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
