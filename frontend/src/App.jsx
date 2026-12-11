import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react'
import FeatureSlider from './components/FeatureSlider'
import FlowerGlyph from './components/FlowerGlyph'
import {
  DEFAULT_VALUES,
  FALLBACK_IMPORTANCES,
  FEATURES,
  PRESETS,
  SPECIES_META,
} from './data/irisConfig'

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://127.0.0.1:5000')

export default function App() {
  const [features, setFeatures] = useState(DEFAULT_VALUES)
  const [prediction, setPrediction] = useState(null)
  const [importances, setImportances] = useState(FALLBACK_IMPORTANCES)
  const [modelType, setModelType] = useState('RandomForestClassifier')
  const [apiStatus, setApiStatus] = useState('checking') // checking | online | offline
  const [isPredicting, setIsPredicting] = useState(false)
  const [autoPredict, setAutoPredict] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [history, setHistory] = useState([])

  const abortRef = useRef(null)

  const checkApiHealth = useCallback(async () => {
    setApiStatus('checking')
    try {
      const [healthRes, metaRes] = await Promise.all([
        fetch(`${API_BASE}/`),
        fetch(`${API_BASE}/metadata`),
      ])
      if (!healthRes.ok) throw new Error('API unreachable')
      if (metaRes.ok) {
        const meta = await metaRes.json()
        if (meta.feature_importances && Object.keys(meta.feature_importances).length > 0) {
          setImportances(meta.feature_importances)
        }
        if (meta.model_type) {
          setModelType(meta.model_type)
        }
      }
      setApiStatus('online')
      setErrorMsg('')
      return true
    } catch {
      setApiStatus('offline')
      return false
    }
  }, [])

  const runPrediction = useCallback(
    async (payload, saveToHistory = false) => {
      if (abortRef.current) {
        abortRef.current.abort()
      }
      const controller = new AbortController()
      abortRef.current = controller

      setIsPredicting(true)
      setErrorMsg('')

      try {
        const res = await fetch(`${API_BASE}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        })

        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || 'Prediction request failed')
        }

        setPrediction(data)
        setApiStatus('online')

        if (saveToHistory) {
          setHistory((prev) => {
            const entry = {
              id: Date.now(),
              species: data.predicted_species,
              confidence: data.confidence,
              features: { ...payload },
            }
            return [entry, ...prev].slice(0, 4)
          })
        }
      } catch (err) {
        if (err.name === 'AbortError') return
        setApiStatus('offline')
        setErrorMsg('Cannot reach the Flask API on port 5000.')
      } finally {
        setIsPredicting(false)
      }
    },
    [],
  )

  useEffect(() => {
    checkApiHealth().then((ok) => {
      if (ok) runPrediction(DEFAULT_VALUES, false)
    })
  }, [checkApiHealth, runPrediction])

  useEffect(() => {
    if (!autoPredict) return
    const timer = setTimeout(() => {
      runPrediction(features, false)
    }, 150)
    return () => clearTimeout(timer)
  }, [features, autoPredict, runPrediction])

  const handleFeatureChange = (key, val) => {
    setFeatures((prev) => ({ ...prev, [key]: val }))
  }

  const handlePreset = (presetValues) => {
    setFeatures(presetValues)
    if (!autoPredict) {
      runPrediction(presetValues, true)
    }
  }

  const handleRandomize = () => {
    const next = {}
    for (const f of FEATURES) {
      const rand = f.min + Math.random() * (f.max - f.min)
      next[f.key] = Number(rand.toFixed(1))
    }
    setFeatures(next)
    if (!autoPredict) {
      runPrediction(next, true)
    }
  }

  const handleReset = () => {
    setFeatures(DEFAULT_VALUES)
    if (!autoPredict) {
      runPrediction(DEFAULT_VALUES, false)
    }
  }

  const activeSpecies = prediction?.predicted_species || 'versicolor'
  const speciesInfo = SPECIES_META[activeSpecies] || SPECIES_META.versicolor

  const probabilities = prediction?.probabilities || {
    setosa: activeSpecies === 'setosa' ? prediction?.confidence || 0 : 0,
    versicolor: activeSpecies === 'versicolor' ? prediction?.confidence || 0 : 0,
    virginica: activeSpecies === 'virginica' ? prediction?.confidence || 0 : 0,
  }

  const sortedProbabilities = Object.entries(probabilities).sort(
    ([, a], [, b]) => b - a,
  )

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand">
          <div
            className="brand-mark"
            style={{ backgroundColor: speciesInfo.accent }}
            aria-hidden="true"
          >
            <Sparkles size={15} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="brand-title">Iris Specimen Classifier</h1>
            <p className="brand-subtitle">
              scikit-learn · {modelType} · 4-feature inference
            </p>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className={`status-pill status-${apiStatus}`}
            onClick={() => {
              checkApiHealth().then((ok) => {
                if (ok) runPrediction(features, false)
              })
            }}
            title="Click to re-check Flask API connection"
          >
            <span className="status-dot" />
            <span>
              {apiStatus === 'online'
                ? 'API Connected'
                : apiStatus === 'checking'
                  ? 'Connecting…'
                  : 'API Offline'}
            </span>
          </button>
        </div>
      </header>

      {apiStatus === 'offline' && (
        <div className="offline-banner" role="alert">
          <div className="offline-text">
            <AlertCircle size={18} />
            <div>
              <strong>Flask backend is not reachable.</strong> Start the API in
              your project root with <code>python app.py</code> and retry.
              {errorMsg ? ` (${errorMsg})` : ''}
            </div>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              checkApiHealth().then((ok) => {
                if (ok) runPrediction(features, false)
              })
            }}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      <main className="bento-grid">
        {/* Left Panel: Feature Controls */}
        <section className="card input-card" aria-label="Specimen measurements">
          <div className="card-head">
            <div>
              <h2 className="card-title">Measurements</h2>
              <p className="card-caption">
                Adjust sepal and petal dimensions in centimeters
              </p>
            </div>

            <label className="auto-toggle" title="Predict automatically while dragging">
              <input
                type="checkbox"
                checked={autoPredict}
                onChange={(e) => setAutoPredict(e.target.checked)}
              />
              <span className="toggle-track" />
              <span className="toggle-text">Live</span>
            </label>
          </div>

          <div className="presets-bar">
            <span className="presets-label">Samples</span>
            <div className="presets-chips">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="chip-btn"
                  onClick={() => handlePreset(preset.values)}
                >
                  <span
                    className="chip-dot"
                    style={{
                      backgroundColor: SPECIES_META[preset.id].accent,
                    }}
                  />
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                className="chip-btn"
                onClick={handleRandomize}
                title="Generate random measurements"
              >
                <Shuffle size={12} />
                Random
              </button>
            </div>
          </div>

          <div className="sliders-stack">
            {FEATURES.map((feature) => (
              <FeatureSlider
                key={feature.key}
                feature={feature}
                value={features[feature.key]}
                importance={importances[feature.key]}
                accentColor={speciesInfo.accent}
                onChange={handleFeatureChange}
              />
            ))}
          </div>

          <div className="card-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
            >
              <RotateCcw size={15} />
              Reset
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ '--btn-accent': speciesInfo.accent }}
              onClick={() => runPrediction(features, true)}
              disabled={isPredicting}
            >
              <Activity size={15} />
              {isPredicting ? 'Classifying…' : 'Classify & Save'}
            </button>
          </div>
        </section>

        {/* Right Panel: Prediction Output */}
        <section className="card result-card" aria-label="Classification result">
          <div className="result-hero">
            <FlowerGlyph features={features} species={activeSpecies} />

            <div className="result-summary">
              <span className="eyebrow">Predicted Species</span>
              <div className="species-heading-row">
                <h2 className="species-name">
                  {prediction ? speciesInfo.displayName : 'Awaiting input'}
                </h2>
                {prediction && (
                  <span
                    className="confidence-badge"
                    style={{
                      color: speciesInfo.accent,
                      backgroundColor: speciesInfo.softBg,
                      borderColor: speciesInfo.border,
                    }}
                  >
                    {prediction.confidence.toFixed(1)}% match
                  </span>
                )}
              </div>
              <p className="species-common">
                {prediction
                  ? `${speciesInfo.commonName} — ${speciesInfo.description}`
                  : 'Adjust measurements or select a sample preset to run inference.'}
              </p>
            </div>
          </div>

          <div className="divider" />

          <div className="prob-section">
            <div className="section-head">
              <h3 className="section-title">Class Probabilities</h3>
              <span className="section-meta">Softmax tree votes</span>
            </div>

            <div className="prob-list">
              {sortedProbabilities.map(([name, score]) => {
                const meta = SPECIES_META[name] || SPECIES_META.versicolor
                const isWinner = prediction?.predicted_species === name
                return (
                  <div key={name} className="prob-item">
                    <div className="prob-label-row">
                      <span className={`prob-name ${isWinner ? 'is-winner' : ''}`}>
                        <span
                          className="prob-dot"
                          style={{ backgroundColor: meta.accent }}
                        />
                        {meta.displayName}
                      </span>
                      <span className="prob-value">{score.toFixed(1)}%</span>
                    </div>
                    <div className="prob-track">
                      <div
                        className="prob-fill"
                        style={{
                          width: `${Math.max(0, Math.min(100, score))}%`,
                          backgroundColor: meta.accent,
                          opacity: isWinner ? 1 : 0.45,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="divider" />

          <div className="importance-section">
            <div className="section-head">
              <h3 className="section-title">Model Feature Importance</h3>
              <span className="section-meta">Trained Gini weights</span>
            </div>
            <div className="importance-grid">
              {FEATURES.map((f) => {
                const weight = importances[f.key] ?? 0
                return (
                  <div key={f.key} className="importance-cell">
                    <div className="importance-top">
                      <span>{f.shortLabel}</span>
                      <strong>{weight.toFixed(1)}%</strong>
                    </div>
                    <div className="importance-track">
                      <div
                        className="importance-fill"
                        style={{
                          width: `${Math.min(100, weight * 1.8)}%`,
                          backgroundColor: speciesInfo.accent,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      {history.length > 0 && (
        <section className="history-strip" aria-label="Saved predictions">
          <div className="history-head">
            <span className="presets-label">Recent Saved Runs</span>
            <button
              type="button"
              className="clear-link"
              onClick={() => setHistory([])}
            >
              Clear
            </button>
          </div>
          <div className="history-cards">
            {history.map((item) => {
              const meta = SPECIES_META[item.species] || SPECIES_META.versicolor
              return (
                <button
                  key={item.id}
                  type="button"
                  className="history-pill"
                  onClick={() => setFeatures(item.features)}
                  title="Click to restore these measurements"
                >
                  <span
                    className="chip-dot"
                    style={{ backgroundColor: meta.accent }}
                  />
                  <span className="history-species">{meta.displayName}</span>
                  <span className="history-conf">
                    {item.confidence.toFixed(0)}%
                  </span>
                  <span className="history-dims">
                    {FEATURES.map((f) => item.features[f.key]).join(' / ')} cm
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
