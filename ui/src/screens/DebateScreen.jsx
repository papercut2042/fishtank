import { useState, useCallback } from 'react'
import Character, { CHARACTERS } from '../components/Character'
import ReportModal from '../components/ReportModal'
import useSSE from '../hooks/useSSE'

const AGENT_KEYS = ['pm', 'cfo', 'cto', 'growth', 'market', 'legal', 'investor']

// Thinking messages shown while each agent is working
const THINKING = {
  pm:       ['Mapping user journeys...', 'Stress-testing the MVP...', 'Checking product-market fit...'],
  cfo:      ['Modelling unit economics...', 'Calculating burn rate...', 'Stress-testing LTV/CAC...'],
  cto:      ['Checking API feasibility...', 'Evaluating architecture risks...', 'Auditing tech stack...'],
  growth:   ['Mapping acquisition channels...', 'Checking viral loops...', 'Estimating D30 retention...'],
  market:   ['Researching competitors...', 'Sizing the market...', 'Checking recent funding rounds...'],
  legal:    ['Reviewing compliance risks...', 'Checking data privacy exposure...', 'Auditing IP risks...'],
  investor: ['Evaluating the moat...', 'Checking exit potential...', 'Stress-testing the thesis...'],
}

export default function DebateScreen({ idea, sessionId, onRestart }) {
  const [activeAgent, setActiveAgent] = useState(null)
  const [round, setRound] = useState(1)
  const [agentStates, setAgentStates] = useState({})
  const [thinkingText, setThinkingText] = useState('')
  const [verdict, setVerdict] = useState(null)
  const [report, setReport] = useState('')
  const [progress, setProgress] = useState(0)
  const [generatingVerdict, setGeneratingVerdict] = useState(false)

  const totalSteps = AGENT_KEYS.length * 2 + 1

  const onEvent = useCallback((event) => {
    switch (event.type) {
      case 'round_start':
        setRound(event.round)
        break

      case 'agent_start': {
        setActiveAgent(event.agent)
        const msgs = THINKING[event.agent] || ['Thinking...']
        setThinkingText(msgs[Math.floor(Math.random() * msgs.length)])
        break
      }

      case 'agent_done': {
        setAgentStates(prev => ({
          ...prev,
          [event.agent]: {
            done: true,
            summary: event.summary,
            riskLevel: event.risk_level,
            round: event.round,
          },
        }))
        setActiveAgent(null)
        setProgress(prev => Math.min(prev + (100 / totalSteps), 95))
        break
      }

      case 'verdict_generating':
        setGeneratingVerdict(true)
        setActiveAgent(null)
        break

      case 'complete':
        setVerdict(event.verdict)
        setReport(event.report)
        setProgress(100)
        setGeneratingVerdict(false)
        break
    }
  }, [totalSteps])

  useSSE(sessionId, onEvent)

  const doneCount = Object.keys(agentStates).filter(k => agentStates[k]?.done).length

  return (
    <div style={{
      height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      background: 'radial-gradient(ellipse at center, #0d0d2b 0%, #0a0a1a 100%)',
    }}>

      {/* Header */}
      <div style={{
        padding: '14px 24px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '2px solid #222',
        background: '#0a0a1a', flexShrink: 0,
      }}>
        <div style={{ fontSize: '10px', color: '#ffcc00' }}>🦈 FISH TANK</div>
        <div style={{ fontSize: '7px', color: '#888', maxWidth: '50%', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {idea}
        </div>
        <div style={{ fontSize: '7px', color: '#888' }}>ROUND {round}/2</div>
      </div>

      {/* Progress bar */}
      <div style={{ height: '6px', background: '#111', flexShrink: 0 }}>
        <div style={{
          height: '100%', width: `${progress}%`,
          background: progress === 100 ? '#00ff88' : '#ffcc00',
          transition: 'width 0.5s ease, background 0.5s',
          boxShadow: `0 0 8px ${progress === 100 ? '#00ff88' : '#ffcc00'}`,
        }} />
      </div>

      {/* Main arena */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 16px 12px',
        overflow: 'hidden',
      }}>

        {/* ── Shark panel ── */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

          {/* Speech bubbles row */}
          <div style={{
            width: '100%', display: 'flex', justifyContent: 'space-around',
            alignItems: 'flex-end', minHeight: '56px', marginBottom: '8px',
          }}>
            {AGENT_KEYS.map(key => {
              const state = agentStates[key]
              const isActive = activeAgent === key
              return (
                <div key={key} style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 2px' }}>
                  {isActive && (
                    <div style={{
                      background: '#fff', color: '#000',
                      padding: '5px 8px',
                      border: '3px solid #000',
                      boxShadow: '2px 2px 0 #000',
                      fontSize: '5px', lineHeight: 1.6,
                      maxWidth: '110px', textAlign: 'center',
                      animation: 'fadeIn 0.2s ease',
                    }}>
                      {thinkingText}
                      <span style={{ animation: 'blink 0.8s step-end infinite' }}>█</span>
                    </div>
                  )}
                  {state?.done && !isActive && (
                    <div style={{
                      background: '#0a1a0a', color: '#00ff88',
                      padding: '4px 6px',
                      border: '2px solid #00ff88',
                      fontSize: '5px', lineHeight: 1.5,
                      maxWidth: '110px', textAlign: 'center',
                      animation: 'fadeIn 0.3s ease',
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                    }}>
                      {state.summary?.slice(0, 80)}...
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Characters row */}
          <div style={{
            width: '100%', display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end',
          }}>
            {AGENT_KEYS.map(key => {
              const state = agentStates[key]
              const isActive = activeAgent === key
              return (
                <div key={key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <Character
                    id={key}
                    scale={0.85}
                    active={isActive}
                    done={state?.done && !isActive}
                    riskLevel={state?.riskLevel}
                  />
                  <div style={{ fontSize: '5px', color: isActive ? '#ffcc00' : '#555', textAlign: 'center' }}>
                    {CHARACTERS[key]?.name}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desk */}
          <div style={{
            width: '96%', height: '20px', marginTop: '6px',
            background: '#3a2010',
            border: '4px solid #5c3a1e',
            boxShadow: '0 6px 0 #1a0a00, 0 0 20px rgba(90,50,10,0.4)',
          }} />
        </div>

        {/* ── Pitcher (you) ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
          <svg width="48" height="72" viewBox="0 0 48 72" style={{ imageRendering: 'pixelated' }}>
            {/* Head */}
            <rect x="16" y="2" width="16" height="16" fill="#f5c89a" />
            {/* Eyes */}
            <rect x="19" y="7" width="3" height="3" fill="#000" />
            <rect x="26" y="7" width="3" height="3" fill="#000" />
            {/* Mouth */}
            <rect x="20" y="13" width="8" height="2" fill="#c0705a" />
            {/* Body */}
            <rect x="10" y="18" width="28" height="24" fill="#ffcc00" />
            {/* Tie */}
            <rect x="22" y="20" width="4" height="14" fill="#ff6600" />
            <rect x="20" y="18" width="8" height="5" fill="#ff6600" />
            {/* Legs */}
            <rect x="12" y="42" width="10" height="22" fill="#333" />
            <rect x="26" y="42" width="10" height="22" fill="#333" />
            {/* Feet */}
            <rect x="10" y="62" width="14" height="6" fill="#222" />
            <rect x="24" y="62" width="14" height="6" fill="#222" />
          </svg>
          <div style={{ fontSize: '6px', color: '#ffcc00', letterSpacing: '2px' }}>YOU</div>
          <div style={{ fontSize: '5px', color: '#555' }}>PITCHER</div>
        </div>
      </div>

      {/* Bottom status bar */}
      <div style={{
        padding: '12px 24px', flexShrink: 0,
        background: '#0a0a1a', borderTop: '2px solid #222',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ fontSize: '7px', color: '#555' }}>
          {doneCount}/{AGENT_KEYS.length} specialists done
        </div>
        <div style={{ fontSize: '7px', color: '#ffcc00' }}>
          {generatingVerdict ? (
            <span style={{ animation: 'blink 0.8s step-end infinite' }}>⚡ GENERATING VERDICT...</span>
          ) : activeAgent ? (
            `${CHARACTERS[activeAgent]?.name} is thinking...`
          ) : progress === 100 ? (
            '✓ DEBATE COMPLETE'
          ) : (
            `ROUND ${round} IN PROGRESS`
          )}
        </div>
        <div style={{ fontSize: '7px', color: '#555' }}>{Math.round(progress)}%</div>
      </div>

      {verdict && (
        <ReportModal verdict={verdict} report={report} onRestart={onRestart} />
      )}
    </div>
  )
}
