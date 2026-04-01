/**
 * South Park-style pixel characters, one per specialist role.
 * Each is a simple SVG with distinctive outfit per role.
 */

const CHARACTERS = {
  pm: {
    name: 'Kyle',
    label: 'Product Manager',
    hatColor: '#2d7a2d',
    jacketColor: '#e05c00',
    skinColor: '#f5c89a',
    extra: 'clipboard',
  },
  cfo: {
    name: 'Mr. Garrison',
    label: 'CFO',
    hatColor: '#1a3a6e',
    jacketColor: '#1a3a6e',
    skinColor: '#f5c89a',
    extra: 'tie',
  },
  cto: {
    name: 'Stan',
    label: 'CTO',
    hatColor: '#cc2200',
    jacketColor: '#444',
    skinColor: '#f5c89a',
    extra: 'hoodie',
  },
  growth: {
    name: 'Cartman',
    label: 'Growth Lead',
    hatColor: '#cc2200',
    jacketColor: '#cc2200',
    skinColor: '#f5c89a',
    extra: 'smug',
  },
  market: {
    name: 'Butters',
    label: 'Market Research',
    hatColor: '#f5e642',
    jacketColor: '#4488cc',
    skinColor: '#f5c89a',
    extra: 'notepad',
  },
  legal: {
    name: 'Randy',
    label: 'Legal',
    hatColor: '#555',
    jacketColor: '#8B4513',
    skinColor: '#f5c89a',
    extra: 'glasses',
  },
  investor: {
    name: 'Mr. Mackey',
    label: 'Investor Critic',
    hatColor: '#222',
    jacketColor: '#2a2a5e',
    skinColor: '#f5c89a',
    extra: 'bighead',
  },
}

export default function Character({ id, scale = 1, active = false, done = false, riskLevel = '' }) {
  const char = CHARACTERS[id]
  if (!char) return null

  const s = scale
  const w = 60 * s
  const h = 90 * s

  const headSize = char.extra === 'bighead' ? 36 * s : 28 * s
  const headY = char.extra === 'bighead' ? 2 * s : 6 * s

  const riskColor = {
    LOW: '#00ff88',
    MEDIUM: '#ffcc00',
    HIGH: '#ff6600',
    CRITICAL: '#ff0033',
  }[riskLevel] || 'transparent'

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 * s,
      animation: active ? 'bounce 0.6s ease-in-out infinite' : 'none',
      filter: done && !active ? 'brightness(0.6)' : 'brightness(1)',
      transition: 'filter 0.3s',
    }}>
      <svg width={w} height={h} viewBox={`0 0 60 90`} style={{ imageRendering: 'pixelated' }}>
        {/* Hat */}
        <rect x={char.extra === 'bighead' ? 12 : 16} y={0} width={char.extra === 'bighead' ? 36 : 28} height={14} fill={char.hatColor} />
        <rect x={char.extra === 'bighead' ? 10 : 14} y={10} width={char.extra === 'bighead' ? 40 : 32} height={4} fill={char.hatColor} />

        {/* Head */}
        <rect
          x={char.extra === 'bighead' ? 10 : 16}
          y={headY + 10}
          width={char.extra === 'bighead' ? 40 : 28}
          height={char.extra === 'bighead' ? 30 : 22}
          fill={char.skinColor}
        />

        {/* Eyes */}
        <rect x={char.extra === 'bighead' ? 18 : 20} y={headY + 16} width={4} height={4} fill="#000" />
        <rect x={char.extra === 'bighead' ? 34 : 32} y={headY + 16} width={4} height={4} fill="#000" />

        {/* Mouth */}
        <rect x={char.extra === 'bighead' ? 22 : 23} y={headY + 26} width={char.extra === 'bighead' ? 16 : 14} height={3} fill="#c0705a" />

        {/* Glasses for Randy */}
        {char.extra === 'glasses' && <>
          <rect x={18} y={15} width={8} height={6} fill="none" stroke="#333" strokeWidth="2" />
          <rect x={30} y={15} width={8} height={6} fill="none" stroke="#333" strokeWidth="2" />
          <rect x={26} y={17} width={4} height={2} fill="#333" />
        </>}

        {/* Tie for CFO */}
        {char.extra === 'tie' && <>
          <rect x={27} y={42} width={6} height={14} fill="#cc2200" />
          <rect x={25} y={40} width={10} height={6} fill="#cc2200" />
        </>}

        {/* Body / Jacket */}
        <rect x={12} y={headY + 32} width={36} height={30} fill={char.jacketColor} />

        {/* Hoodie pocket for CTO */}
        {char.extra === 'hoodie' && (
          <rect x={20} y={50} width={20} height={10} fill="#333" />
        )}

        {/* Clipboard for PM */}
        {char.extra === 'clipboard' && <>
          <rect x={44} y={36} width={12} height={16} fill="#deb887" />
          <rect x={46} y={38} width={8} height={1} fill="#888" />
          <rect x={46} y={41} width={8} height={1} fill="#888" />
          <rect x={46} y={44} width={6} height={1} fill="#888" />
        </>}

        {/* Notepad for Butters */}
        {char.extra === 'notepad' && <>
          <rect x={44} y={38} width={10} height={14} fill="#fff" stroke="#888" strokeWidth="1" />
          <rect x={46} y={41} width={6} height={1} fill="#aaa" />
          <rect x={46} y={44} width={6} height={1} fill="#aaa" />
          <rect x={46} y={47} width={4} height={1} fill="#aaa" />
        </>}

        {/* Legs */}
        <rect x={16} y={headY + 60} width={12} height={20} fill="#333" />
        <rect x={32} y={headY + 60} width={12} height={20} fill="#333" />

        {/* Feet */}
        <rect x={14} y={headY + 78} width={16} height={6} fill="#222" />
        <rect x={30} y={headY + 78} width={16} height={6} fill="#222" />
      </svg>

      {/* Risk level dot */}
      {riskLevel && (
        <div style={{
          width: 8 * s, height: 8 * s,
          background: riskColor,
          boxShadow: `0 0 6px ${riskColor}`,
        }} />
      )}
    </div>
  )
}

export { CHARACTERS }
