import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

const VERDICT_COLORS = {
  'GO':             '#00ff88',
  'NO-GO':          '#ff0033',
  'CONDITIONAL GO': '#ffcc00',
}

export default function ReportModal({ verdict, report, onRestart }) {
  const [tab, setTab] = useState('verdict')

  const color = VERDICT_COLORS[verdict.decision] || '#fff'

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.92)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.4s ease',
      padding: '20px',
    }}>
      <div style={{
        width: '100%', maxWidth: '800px',
        background: '#0d0d1a',
        border: `4px solid ${color}`,
        boxShadow: `0 0 40px ${color}44, 6px 6px 0 #000`,
        display: 'flex', flexDirection: 'column',
        maxHeight: '90vh',
      }}>

        {/* Verdict banner */}
        <div style={{
          padding: '24px',
          borderBottom: `4px solid ${color}`,
          textAlign: 'center',
          background: `${color}11`,
        }}>
          <div style={{ fontSize: '8px', color: '#888', marginBottom: '12px', letterSpacing: '3px' }}>
            FISH TANK — FINAL VERDICT
          </div>
          <div style={{
            fontSize: '28px', color, letterSpacing: '4px',
            textShadow: `0 0 30px ${color}`,
          }}>
            {verdict.decision}
          </div>
          <div style={{ fontSize: '8px', color: '#888', marginTop: '12px' }}>
            CONFIDENCE: <span style={{ color }}>{verdict.confidence}%</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '2px solid #222' }}>
          {['verdict', 'full report'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: '12px',
                background: tab === t ? '#1a1a2e' : 'transparent',
                color: tab === t ? color : '#555',
                border: 'none', borderBottom: tab === t ? `3px solid ${color}` : '3px solid transparent',
                fontFamily: "'Press Start 2P', monospace",
                fontSize: '7px', cursor: 'pointer',
                textTransform: 'uppercase', letterSpacing: '2px',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
          {tab === 'verdict' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Top strengths */}
              <Section title="✅ TOP STRENGTHS" color="#00ff88">
                {verdict.top_strengths?.map((s, i) => (
                  <Item key={i} color="#00ff88">{s}</Item>
                ))}
              </Section>

              {/* Top risks */}
              <Section title="⚠ TOP RISKS" color="#ff6600">
                {verdict.top_risks?.map((r, i) => (
                  <Item key={i} color="#ff6600">{r}</Item>
                ))}
              </Section>

              {/* Conditions */}
              {verdict.conditions?.length > 0 && (
                <Section title="📋 CONDITIONS" color="#ffcc00">
                  {verdict.conditions.map((c, i) => (
                    <Item key={i} color="#ffcc00">{c}</Item>
                  ))}
                </Section>
              )}

              {/* Reasoning */}
              <Section title="💬 REASONING" color="#888">
                <p style={{ fontSize: '8px', color: '#aaa', lineHeight: '2', letterSpacing: '0.5px' }}>
                  {verdict.reasoning}
                </p>
              </Section>
            </div>
          ) : (
            <div style={{
              fontSize: '8px', color: '#aaa', lineHeight: '2.2',
              fontFamily: "'Press Start 2P', monospace",
            }}>
              <ReactMarkdown
                components={{
                  h1: ({children}) => <h1 style={{ color: '#ffcc00', fontSize: '11px', marginBottom: '16px' }}>{children}</h1>,
                  h2: ({children}) => <h2 style={{ color: '#ffcc00', fontSize: '9px', marginTop: '24px', marginBottom: '12px' }}>{children}</h2>,
                  h3: ({children}) => <h3 style={{ color: '#fff', fontSize: '8px', marginTop: '16px', marginBottom: '8px' }}>{children}</h3>,
                  p:  ({children}) => <p style={{ marginBottom: '12px', lineHeight: 2 }}>{children}</p>,
                  li: ({children}) => <li style={{ marginBottom: '8px', marginLeft: '16px' }}>{children}</li>,
                  strong: ({children}) => <strong style={{ color: '#ffcc00' }}>{children}</strong>,
                }}
              >
                {report}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '2px solid #222',
          display: 'flex', justifyContent: 'flex-end',
        }}>
          <button
            onClick={onRestart}
            style={{
              background: '#ffcc00', color: '#000',
              border: '4px solid #aa8800',
              padding: '12px 24px',
              fontFamily: "'Press Start 2P', monospace",
              fontSize: '8px', cursor: 'pointer',
              boxShadow: '4px 4px 0 #000',
              letterSpacing: '2px',
            }}
          >
            ↩ TEST ANOTHER IDEA
          </button>
        </div>
      </div>
    </div>
  )
}

function Section({ title, color, children }) {
  return (
    <div>
      <div style={{ fontSize: '7px', color, marginBottom: '12px', letterSpacing: '2px' }}>
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {children}
      </div>
    </div>
  )
}

function Item({ color, children }) {
  return (
    <div style={{
      display: 'flex', gap: '10px', alignItems: 'flex-start',
      padding: '10px 12px',
      background: '#0a0a1a',
      border: `2px solid ${color}33`,
      fontSize: '7px', color: '#ccc', lineHeight: 1.8,
    }}>
      <span style={{ color, flexShrink: 0 }}>▸</span>
      {children}
    </div>
  )
}
