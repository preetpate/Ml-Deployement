import { SPECIES_META } from '../data/irisConfig'

export default function FlowerGlyph({ features, species }) {
  const meta = SPECIES_META[species] || SPECIES_META.versicolor

  const sepalLen = Number(features['sepal length (cm)'] || 5.8)
  const sepalWid = Number(features['sepal width (cm)'] || 3.0)
  const petalLen = Number(features['petal length (cm)'] || 4.3)
  const petalWid = Number(features['petal width (cm)'] || 1.3)

  // Map real cm measurements cleanly to SVG petal/sepal radii
  const sRy = 22 + ((sepalLen - 4.0) / 4.0) * 18
  const sRx = 10 + ((sepalWid - 1.8) / 2.8) * 11
  const pRy = 14 + ((petalLen - 0.8) / 6.4) * 24
  const pRx = 6 + ((petalWid - 0.1) / 2.7) * 13

  const angles = [0, 120, 240]

  return (
    <div
      className="flower-stage"
      style={{
        '--species-accent': meta.accent,
        '--species-soft': meta.softBg,
        '--species-border': meta.border,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 160" className="flower-svg">
        <defs>
          <radialGradient id="petalGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={meta.accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={meta.accent} stopOpacity="0.62" />
          </radialGradient>
        </defs>

        <circle
          cx="80"
          cy="80"
          r="62"
          fill="none"
          stroke={meta.border}
          strokeDasharray="2 5"
          strokeWidth="1"
        />

        {/* Three outer sepals */}
        {angles.map((angle) => (
          <g key={`sepal-${angle}`} transform={`translate(80, 80) rotate(${angle + 60})`}>
            <ellipse
              cx="0"
              cy={-sRy * 0.78}
              rx={sRx}
              ry={sRy}
              fill={meta.softBg}
              stroke={meta.accent}
              strokeOpacity="0.45"
              strokeWidth="1.25"
              style={{ transition: 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>
        ))}

        {/* Three inner petals */}
        {angles.map((angle) => (
          <g key={`petal-${angle}`} transform={`translate(80, 80) rotate(${angle})`}>
            <ellipse
              cx="0"
              cy={-pRy * 0.72}
              rx={pRx}
              ry={pRy}
              fill="url(#petalGrad)"
              stroke={meta.accent}
              strokeWidth="1.5"
              style={{ transition: 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>
        ))}

        <circle cx="80" cy="80" r="6" fill={meta.accent} />
        <circle cx="80" cy="80" r="2.5" fill="#ffffff" />
      </svg>
    </div>
  )
}
