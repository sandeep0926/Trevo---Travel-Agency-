/* Skyline loader — use when fetching data, pass show={loading} */
export default function PageLoader({ show = false }) {
  if (!show) return null

  return (
    <>
      <style>{`
        @keyframes skyRise {
          from { transform: translateY(110%); }
          to   { transform: translateY(0); }
        }
        @keyframes barSweep {
          from { width: 0%; }
          to   { width: 85%; }
        }
        @keyframes loaderPulse {
          0%, 100% { opacity: 0.5; }
          50%       { opacity: 1; }
        }
      `}</style>

      <div style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(255,255,255,0.96)',
        backdropFilter: 'blur(6px)',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>

          {/* Compact skyline SVG */}
          <svg width="240" height="70" viewBox="0 0 240 70" fill="none"
            xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>

            <g style={{ overflow: 'hidden' }}>
              {/* Sydney Opera */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0s both' }}>
                <path d="M6 62 Q11 46 16 62" stroke="#351823" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
                <path d="M11 62 Q17 40 23 62" stroke="#351823" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
              </g>

              {/* London Eye */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.08s both' }}>
                <circle cx="38" cy="50" r="12" stroke="#351823" strokeWidth="1.1" fill="none"/>
                <line x1="38" y1="38" x2="38" y2="62" stroke="#351823" strokeWidth="0.7" strokeDasharray="1.5 1.5"/>
                <line x1="26" y1="50" x2="50" y2="50" stroke="#351823" strokeWidth="0.7" strokeDasharray="1.5 1.5"/>
                <circle cx="38" cy="50" r="2.5" stroke="#351823" strokeWidth="1" fill="none"/>
                <line x1="38" y1="62" x2="34" y2="68" stroke="#351823" strokeWidth="1.1" strokeLinecap="round"/>
                <line x1="38" y1="62" x2="42" y2="68" stroke="#351823" strokeWidth="1.1" strokeLinecap="round"/>
              </g>

              {/* Empire State */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.16s both' }}>
                <rect x="60" y="38" width="10" height="30" stroke="#351823" strokeWidth="1.1" fill="none"/>
                <rect x="62" y="30" width="6" height="10" stroke="#351823" strokeWidth="1" fill="none"/>
                <rect x="64" y="24" width="2" height="8" stroke="#351823" strokeWidth="1" fill="none"/>
                <line x1="65" y1="24" x2="65" y2="18" stroke="#351823" strokeWidth="0.9" strokeLinecap="round"/>
              </g>

              {/* Eiffel Tower */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.24s both' }}>
                <path d="M95 18 L87 68 M95 18 L103 68" stroke="#351823" strokeWidth="1.2" strokeLinecap="round"/>
                <path d="M89 42 Q95 38 101 42" stroke="#351823" strokeWidth="1" fill="none" strokeLinecap="round"/>
                <path d="M88 54 Q95 49 102 54" stroke="#351823" strokeWidth="1" fill="none" strokeLinecap="round"/>
                <line x1="95" y1="18" x2="95" y2="11" stroke="#351823" strokeWidth="1" strokeLinecap="round"/>
              </g>

              {/* Burj Khalifa */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.32s both' }}>
                <path d="M122 10 L116 68 M122 10 L128 68" stroke="#351823" strokeWidth="1.2" strokeLinecap="round"/>
                <line x1="117" y1="34" x2="127" y2="34" stroke="#351823" strokeWidth="0.8" strokeLinecap="round"/>
                <line x1="116" y1="48" x2="128" y2="48" stroke="#351823" strokeWidth="0.8" strokeLinecap="round"/>
                <line x1="122" y1="10" x2="122" y2="4" stroke="#351823" strokeWidth="1" strokeLinecap="round"/>
              </g>

              {/* Modern tower */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.40s both' }}>
                <rect x="140" y="30" width="14" height="38" stroke="#351823" strokeWidth="1.1" fill="none"/>
                <path d="M140 30 L147 18 L154 30" stroke="#351823" strokeWidth="1.1" fill="none" strokeLinejoin="round"/>
                <rect x="143" y="38" width="3" height="3" stroke="#351823" strokeWidth="0.7" fill="none"/>
                <rect x="149" y="38" width="3" height="3" stroke="#351823" strokeWidth="0.7" fill="none"/>
                <rect x="143" y="48" width="3" height="3" stroke="#351823" strokeWidth="0.7" fill="none"/>
                <rect x="149" y="48" width="3" height="3" stroke="#351823" strokeWidth="0.7" fill="none"/>
              </g>

              {/* Suspension bridge */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.48s both' }}>
                <line x1="170" y1="68" x2="220" y2="68" stroke="#351823" strokeWidth="1.1" strokeLinecap="round"/>
                <line x1="178" y1="44" x2="178" y2="68" stroke="#351823" strokeWidth="1.1" strokeLinecap="round"/>
                <line x1="212" y1="44" x2="212" y2="68" stroke="#351823" strokeWidth="1.1" strokeLinecap="round"/>
                <path d="M178 44 Q195 56 212 44" stroke="#351823" strokeWidth="1" fill="none" strokeLinecap="round"/>
                <line x1="178" y1="44" x2="184" y2="62" stroke="#351823" strokeWidth="0.7"/>
                <line x1="178" y1="44" x2="191" y2="60" stroke="#351823" strokeWidth="0.7"/>
                <line x1="212" y1="44" x2="206" y2="62" stroke="#351823" strokeWidth="0.7"/>
                <line x1="212" y1="44" x2="199" y2="60" stroke="#351823" strokeWidth="0.7"/>
              </g>

              {/* Small buildings */}
              <g style={{ animation: 'skyRise 0.5s cubic-bezier(0.22,1,0.36,1) 0.56s both' }}>
                <rect x="224" y="48" width="7" height="20" stroke="#351823" strokeWidth="1" fill="none"/>
                <rect x="233" y="42" width="7" height="26" stroke="#351823" strokeWidth="1" fill="none"/>
              </g>
            </g>

            {/* Ground line */}
            <line x1="4" y1="68" x2="236" y2="68" stroke="#351823" strokeWidth="0.8" strokeLinecap="round" opacity="0.2"/>

          </svg>

          {/* LOADING text */}
          <div style={{
            fontFamily: "'Open Sans', sans-serif",
            fontSize: '11px',
            fontWeight: 800,
            color: '#351823',
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            animation: 'loaderPulse 1.4s ease-in-out infinite',
          }}>
            LOADING
          </div>

          {/* Progress bar */}
          <div style={{ width: '100px', height: '2px', background: 'rgba(53,24,35,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{
              height: '100%', background: '#351823', borderRadius: '2px',
              animation: 'barSweep 1.8s cubic-bezier(0.4,0,0.2,1) infinite alternate',
            }} />
          </div>

        </div>
      </div>
    </>
  )
}
