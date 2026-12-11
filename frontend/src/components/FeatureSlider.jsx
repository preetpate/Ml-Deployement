export default function FeatureSlider({
  feature,
  value,
  importance,
  accentColor,
  onChange,
}) {
  const percent = ((value - feature.min) / (feature.max - feature.min)) * 100

  const handleNumberChange = (e) => {
    const parsed = parseFloat(e.target.value)
    if (Number.isNaN(parsed)) return
    const clamped = Math.min(feature.max, Math.max(feature.min, parsed))
    onChange(feature.key, Number(clamped.toFixed(1)))
  }

  return (
    <div className="slider-row">
      <div className="slider-header">
        <div className="slider-label-group">
          <label htmlFor={feature.key} className="slider-label">
            {feature.label}
          </label>
          {typeof importance === 'number' && (
            <span className="importance-tag" title="Random Forest feature weight">
              {importance.toFixed(1)}% weight
            </span>
          )}
        </div>

        <div className="number-input-wrap">
          <input
            type="number"
            aria-label={`${feature.label} value in cm`}
            min={feature.min}
            max={feature.max}
            step={feature.step}
            value={value}
            onChange={handleNumberChange}
            className="number-input"
          />
          <span className="unit-label">cm</span>
        </div>
      </div>

      <div className="range-wrap">
        <input
          id={feature.key}
          type="range"
          min={feature.min}
          max={feature.max}
          step={feature.step}
          value={value}
          onChange={(e) => onChange(feature.key, parseFloat(e.target.value))}
          className="range-input"
          style={{
            '--track-fill': `${percent}%`,
            '--slider-accent': accentColor,
          }}
        />
      </div>

      <div className="slider-foot">
        <span>{feature.min.toFixed(1)} cm</span>
        <span className="dataset-range">Dataset: {feature.datasetRange}</span>
        <span>{feature.max.toFixed(1)} cm</span>
      </div>
    </div>
  )
}
