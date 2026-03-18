import { useState, useEffect, useRef } from 'react'
import './App.css'
import { YEAR_STORIES, TOTAL } from './data'

const BULB_CLASSES = ['b-r', 'b-g', 'b-c', 'b-gr', 'b-p', 'b-o']
const TAG_CLASSES = ['tag-r', 'tag-g', 'tag-c', 'tag-p', 'tag-gr']

function nearestFib(n) {
  let a = 1, b = 1
  while (b < n) { const t = a + b; a = b; b = t }
  return Math.abs(a - n) < Math.abs(b - n) ? a : b
}

function LightsRow({ count = 12 }) {
  return (
    <div className="lights-row">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`bulb ${BULB_CLASSES[i % 6]} fx`} />
      ))}
    </div>
  )
}

function HeaderLights({ count = 8 }) {
  return (
    <div className="header-lights">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`bulb fx ${BULB_CLASSES[i % 6]}`} />
      ))}
    </div>
  )
}

export default function App() {
  const [step, setStep] = useState(1)
  const [dob, setDob] = useState('')
  const [selectedYear, setSelectedYear] = useState(null)
  const [lifeData, setLifeData] = useState(null)
  const [pbWidth, setPbWidth] = useState(0)
  const [gridCols, setGridCols] = useState(15)
  const gridRef = useRef(null)
  const popupRef = useRef(null)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!gridRef.current) return
    const obs = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width
      setGridCols(w < 360 ? 9 : w < 480 ? 12 : 15)
    })
    obs.observe(gridRef.current)
    return () => obs.disconnect()
  }, [step])

  useEffect(() => {
    if (step === 2 && lifeData) {
      const t = setTimeout(() => setPbWidth(lifeData.pct), 200)
      return () => clearTimeout(t)
    }
  }, [step, lifeData])

  useEffect(() => {
    if (selectedYear !== null && popupRef.current) {
      popupRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [selectedYear])

  function go() {
    if (!dob) { alert('Enter your birthdate.'); return }
    const dobDate = new Date(dob), now = new Date()
    if (dobDate > now) { alert('No time travellers.'); return }
    const ms = now - dobDate
    const days = Math.floor(ms / 86400000)
    const ageY = Math.floor(days / 365.25)
    const pct = Math.min(100, (ageY / TOTAL) * 100)
    setLifeData({ days, ageY, pct })
    setPbWidth(0)
    setSelectedYear(null)
    setStep(2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function reset() {
    setStep(1)
    setDob('')
    setSelectedYear(null)
    setLifeData(null)
    setPbWidth(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (step === 1) {
    return (
      <div id="app">
        <div id="step1">
          <div style={{ padding: '2rem 1.5rem 3rem', textAlign: 'center' }}>
            <LightsRow count={12} />
            <h1>Simple as 23</h1>
            <p className="tagline">Each year is a story.<br />Math. AI. Tokens. Vibes. Chaos.</p>
            <div className="divider" />
            <div className="input-label">When did you arrive?</div>
            <input
              type="date"
              value={dob}
              max={today}
              onChange={e => setDob(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && go()}
            />
            <button className="btn-main" onClick={go}>Open the gate ▶</button>
            <div className="divider" />
            <p className="quote">"Every year is a new token in the context window of your life." — probably someone on X</p>
          </div>
        </div>
      </div>
    )
  }

  const { days, ageY, pct } = lifeData
  const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89]
  const fibs = [1,2,3,5,8,13,21,34,55,89]
  const iP = primes.filter(p => p <= ageY).length
  const iF = fibs.filter(f => f <= ageY).length
  const moonOrbits = Math.round(days / 29.53)
  const sleepY = Math.round(ageY / 3)
  const nearest = nearestFib(ageY)
  const weeks = Math.round(days / 7)
  const hearts = Math.round(days * 100000)

  const popup = selectedYear !== null ? YEAR_STORIES[Math.min(selectedYear, YEAR_STORIES.length - 1)] : null
  const statusLabel = selectedYear !== null
    ? (selectedYear < ageY ? 'lived' : selectedYear === ageY ? 'current year' : 'your future')
    : ''

  const statsItems = [
    { icon: '🔥', label: 'Years lived', val: ageY.toLocaleString(), sub: 'chapters written' },
    { icon: '📖', label: 'Years ahead', val: (TOTAL - ageY).toLocaleString(), sub: 'stories unwritten' },
    { icon: '🗓️', label: 'Weeks survived', val: weeks.toLocaleString(), sub: 'inc. all the Mondays' },
    { icon: '💓', label: 'Heartbeats', val: Math.round(hearts / 1e6) + 'M+', sub: 'and counting' },
  ]

  const timelineItems = [
    { icon: '⚡', dot: 'tl-dot-r', title: `${iP} prime years lived`, desc: `Of your ${ageY} years, ${iP} fall on prime numbers — the atoms of mathematics. Primes are indivisible, unique, irreducible. Those years were yours alone.` },
    { icon: '🌀', dot: 'tl-dot-g', title: `${iF} Fibonacci years crossed`, desc: `You've landed on ${iF} Fibonacci numbers (${fibs.filter(f => f <= ageY).join(', ')}). The universe's favourite growth sequence has marked your journey ${iF} times.` },
    { icon: '🌕', dot: 'tl-dot-c', title: `${moonOrbits.toLocaleString()} full moons witnessed`, desc: `The moon has completed ${moonOrbits} full orbits since you arrived. Each cycle: 29.53 days. Tides, seasons, and your moods have all been tracking this.` },
    { icon: '😴', dot: 'tl-dot-p', title: `~${sleepY} years spent asleep`, desc: `A third of your life has been unconscious computation. Your brain used that time to consolidate memory, run garbage collection, and dream in ~5 languages.` },
    { icon: '🔢', dot: 'tl-dot-gr', title: `Nearest Fibonacci: ${nearest}`, desc: `The Fibonacci number closest to your age is ${nearest}. You're ${Math.abs(ageY - nearest)} step${Math.abs(ageY - nearest) !== 1 ? 's' : ''} away from the sequence. The spiral is always nearby.` },
  ]

  return (
    <div id="app">
      <div id="step2">
        <HeaderLights count={8} />
        <div className="hero-text">{`You have lived ${ageY} year${ageY !== 1 ? 's' : ''} on this planet`}</div>
        <div className="hero-sub">{`${days.toLocaleString()} days · ${Math.round(days * 24 / 8760 * 10) / 10} solar orbits · ${TOTAL - ageY} chapters still unwritten`}</div>

        <div className="pb-wrap">
          <div className="pb-row">
            <span>{Math.round(pct)}% of saga complete</span>
            <span>{TOTAL - ageY} years remaining</span>
          </div>
          <div className="pb-track">
            <div className="pb-bar" style={{ width: `${pbWidth.toFixed(1)}%` }} />
          </div>
        </div>

        {popup && (
          <div className="popup-overlay" ref={popupRef}>
            <button className="pop-close" onClick={() => setSelectedYear(null)}>✕ close</button>
            <div className="pop-head">
              <div className="pop-icon">{popup.icon}</div>
              <div>
                <div className="pop-year">{popup.title}</div>
                <div className="pop-age">{statusLabel} · age {selectedYear}</div>
              </div>
            </div>
            <div className="pop-body">{popup.desc}</div>
            <div>
              {popup.tags.map((t, i) => (
                <span key={t} className={`pop-tag ${TAG_CLASSES[i % TAG_CLASSES.length]}`}>#{t}</span>
              ))}
            </div>
          </div>
        )}

        <div className="section-label">Tap a year to unlock its story</div>
        <div
          ref={gridRef}
          id="year-grid"
          style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
        >
          {Array.from({ length: TOTAL }, (_, i) => {
            const s = YEAR_STORIES[Math.min(i, YEAR_STORIES.length - 1)]
            const cls = i < ageY ? 'lived' : i === ageY ? 'current' : 'future'
            return (
              <div
                key={i}
                className={`yr-cell ${cls}`}
                onClick={() => setSelectedYear(prev => prev === i ? null : i)}
              >
                <div className="yr-icon">{s.icon}</div>
                <div className="yr-num">{i}</div>
              </div>
            )
          })}
        </div>

        <div className="stats-row">
          {statsItems.map(item => (
            <div key={item.label} className="scard">
              <div className="sc-icon">{item.icon}</div>
              <div className="sc-label">{item.label}</div>
              <div className="sc-val">{item.val}</div>
              <div className="sc-sub">{item.sub}</div>
            </div>
          ))}
        </div>

        <div className="section-label">Your saga so far</div>
        <div className="timeline">
          {timelineItems.map(item => (
            <div key={item.title} className="tl-item">
              <div className={`tl-dot ${item.dot}`}>{item.icon}</div>
              <div className="tl-body">
                <div className="tl-title">{item.title}</div>
                <div className="tl-desc">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="reset-row">
          <button className="btn-ghost" onClick={reset}>⟵ close the gate</button>
        </div>
      </div>
    </div>
  )
}
