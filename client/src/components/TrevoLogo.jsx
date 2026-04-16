export default function TrevoLogo({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>

      {/* ── Luxury logomark: thin-stroke mountain peaks ── */}
      <svg
        width="40"
        height="34"
        viewBox="0 0 40 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
      >
        {/* Back-left peak — thin stroke, shorter */}
        <polyline
          points="2,30 12,10 19,22"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />

        {/* Back-right peak — thin stroke, shorter */}
        <polyline
          points="21,22 28,10 38,30"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />

        {/* Center peak — bold, tallest, forms the T */}
        <polyline
          points="8,30 20,4 32,30"
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />

        {/* Snow cap — small horizontal line at peak tip (crossbar of T) */}
        <line
          x1="17" y1="9.5"
          x2="23" y2="9.5"
          stroke="white"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Ground baseline */}
        <line
          x1="2" y1="30"
          x2="38" y2="30"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Tiny plane — top right, minimal */}
        <g transform="translate(34,5) rotate(40)">
          <line x1="0" y1="-3" x2="0" y2="3" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
          <line x1="-3" y1="0.5" x2="3" y2="0.5" stroke="white" strokeWidth="1" strokeLinecap="round"/>
          <line x1="-1.5" y1="2.2" x2="1.5" y2="2.2" stroke="white" strokeWidth="0.9" strokeLinecap="round"/>
        </g>
      </svg>

      {/* ── Luxury wordmark ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{
          fontFamily: "'Open Sans', sans-serif",
          fontSize: '22px',
          fontWeight: 600,
          color: '#ffffff',
          letterSpacing: '0.25em',
          lineHeight: 1,
          textTransform: 'uppercase',
        }}>
          Trevos
        </span>
        {/* Thin centered rule — luxury signature */}
        <div style={{
          height: '1px',
          width: '100%',
          background: 'rgba(255,255,255,0.45)',
        }} />
      </div>

    </div>
  )
}
