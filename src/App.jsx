import { useState, useEffect, useLayoutEffect, useRef } from 'react'

import mountain from './assets/ridge.webp'
import climberPortrait from './assets/portrait.webp'
import './App.css'

// ── Stop data ──
const STOPS = [
  {
    id: 'title',
    month: null,
    title: 'The Tallest Mountain in Louisiana',
    subtitle: 'My 2026 in review',
    text: "I'm Suman Yadav, a computer science student from Nepal. I moved to Louisiana, where the highest point is 535 feet. So in 2026, I climbed my own mountain.",
  },
  {
    id: 'basecamp',
    month: 'January to March',
    title: 'Base camp, Monroe, Louisiana',
    text: 'I learned FastAPI and RAG, which lets an AI look things up in real documents before it answers.',
  },
  {
    id: 'hackathon',
    month: 'April',
    title: 'Hackathon finalist',
    text: 'We built {Litmus}. It scores a résumé against a job, then writes a technical test for that role. The same month, I earned AWS AI Practitioner and EC-Council DevSecOps Essentials.',
    links: { Litmus: 'https://github.com/Ydv-Suman/Litmus' },
  },
  {
    id: 'paper',
    month: 'June',
    title: "My paper went to Hawaii. I didn't.",
    text: 'I co-authored it with the head of my CS department and sent my talk by video. It was in print by September.',
    standaloneLinks: { 'Lernix, the project behind the paper': 'https://github.com/Ydv-Suman/Lernix' },
    interactive: 'plane',
  },
  {
    id: 'atlas',
    month: 'June to August',
    title: 'Code from a phone',
    text: 'I learned Spring Boot in May and June, then worked on Atlas, a coding workspace for iOS and Android.',
    standaloneLinks: {
      'Atlas app': 'https://github.com/Ydv-Suman/Atlas-Mobile',
      'Atlas backend': 'https://github.com/Ydv-Suman/Atlas-backend',
    },
  },
  {
    id: 'rejections',
    month: 'Throughout 2026',
    title: 'Then came the rejections',
    text: 'I applied for roughly 300–400 internships. A lot said no. I kept climbing.',
  },
  {
    id: 'conflux',
    month: 'September to December',
    title: 'One workspace for the team',
    text: 'I built {Conflux}, a desktop code editor with team chat. In November I also started exploring Unity.',
    links: { Conflux: 'https://github.com/Ydv-Suman/Conflux' },
  },
  {
    id: 'closing',
    month: 'December',
    title: 'The summit is not here yet',
    text: "It's May 2027, when I graduate from the University of Louisiana at Monroe.",
    thanks: 'Thanks for climbing with me.',
    closingLinks: {
      GitHub: 'https://github.com/Ydv-Suman',
      LinkedIn: 'https://www.linkedin.com/in/suman-ydv',
    },
  },
]

// ── Render links from {text} template ──
function renderText(text, links) {
  if (!links) return text
  const parts = []
  let remaining = text
  for (const [label, url] of Object.entries(links)) {
    const placeholder = `{${label}}`
    const idx = remaining.indexOf(placeholder)
    if (idx === -1) continue
    parts.push(remaining.slice(0, idx))
    parts.push(
      <a key={label} href={url} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    )
    remaining = remaining.slice(idx + placeholder.length)
  }
  parts.push(remaining)
  return parts
}

// Each segment ends at a chapter on the 1672 × 941 landscape.
const route = [
  [902, 785, 'Jan', 'C870 830 855 786 902 785'],
  [1050, 680, 'Apr', 'C1070 759 928 700 1050 680'],
  [1150, 571, 'Jun', 'C1230 647 1040 602 1150 571'],
  [1220, 466, 'Jul', 'C1300 530 1100 501 1220 466'],
  [1320, 354, 'Aug', 'C1490 406 1210 389 1320 354'],
  [1390, 270, 'Oct', 'C1460 310 1280 302 1390 270'],
  [1440, 185, 'Dec', 'C1510 243 1390 220 1440 185'],
]

// Find where the rendered curve crosses the perpendicular bisector of its pins.
// The SVG scales independently in each axis, so compare distances in screen pixels.
function halfwayLength(path, length) {
  const matrix = path.getScreenCTM()
  const at = distance => path.getPointAtLength(distance).matrixTransform(matrix)
  const start = at(0)
  const end = at(length)
  let low = 0
  let high = length
  for (let i = 0; i < 14; i++) {
    const mid = (low + high) / 2
    const point = at(mid)
    const distance = pin => Math.hypot(point.x - pin.x, point.y - pin.y)
    if (distance(start) < distance(end)) low = mid
    else high = mid
  }
  return (low + high) / 2
}

function MountainScene({ current, flying, paths, portrait, go }) {
  return (
    <div className="scene">
      <div className="landscape">
        <img className="mountain-background" src={mountain} alt="A Himalayan peak lit by sunrise above a rocky ridge" />
        <svg viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true">
          {route.map(([, , label, curve], i) => {
            const [startX, startY] = route[i - 1] || [814, 830]
            return <path key={label} ref={el => { paths.current[i] = el }} d={`M${startX} ${startY} ${curve}`}
              stroke={i < current ? '#ffb46c' : 'white'} strokeWidth="4"
              strokeDasharray={i < current ? undefined : '4 11'} strokeLinecap="round" fill="none" />
          })}
          <path d="M1440 185 C1370 143 1510 130 1440 88" fill="none"
            stroke="#fff6d7" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 12" />
        </svg>
        <img ref={portrait} className="route-portrait" width="52" height="52" src={climberPortrait} alt="Suman Yadav" />
        <div className="summit">
          <strong>May 2027</strong>
          <small>Graduation</small>
        </div>
        {route.map(([x, y, label], i) => (
          <button key={label} onClick={() => go(i + 1)}
            aria-label={STOPS[i + 1].title}
            aria-current={current === i + 1 ? 'step' : undefined}
            style={{ left: `${100 * x / 1672}%`, top: `${100 * y / 941}%` }}>
            <i className="pin" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
      {flying && (
        <svg className="plane" viewBox="0 0 64 64" aria-hidden="true">
          <path fill="white" d="M2 22 62 5 38 59 27 39 14 48 17 33Z" />
          <path fill="#a2bbd0" d="M17 33 62 5 24 37 14 48Z" />
          <path fill="#638298" d="M14 48 24 37 27 39Z" />
        </svg>
      )}
    </div>
  )
}

const profileIcons = {
  GitHub: 'M12 .297a12 12 0 0 0-3.79 23.39c.6.113.82-.258.82-.577v-2.234c-3.338.725-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.776.418-1.305.762-1.605-2.665-.303-5.467-1.332-5.467-5.93 0-1.31.468-2.382 1.235-3.222-.124-.303-.535-1.524.117-3.176 0 0 1.008-.323 3.301 1.23a11.5 11.5 0 0 1 6.01 0c2.291-1.553 3.297-1.23 3.297-1.23.654 1.652.243 2.873.119 3.176.769.84 1.233 1.912 1.233 3.222 0 4.61-2.807 5.624-5.479 5.921.43.371.814 1.103.814 2.222v3.293c0 .322.216.694.825.576A12 12 0 0 0 12 .297Z',
  LinkedIn: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.478-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.063 2.063 0 1 1 0-4.126 2.063 2.063 0 0 1 0 4.126Zm1.782 13.019H3.555V9h3.564ZM22.225 0H1.77C.792 0 0 .774 0 1.729V22.27C0 23.225.792 24 1.77 24h20.455C23.205 24 24 23.225 24 22.27V1.729C24 .774 23.205 0 22.225 0Z',
}

function Chapter({ stop, sent, onSend, go }) {
  const intro = stop.id === 'title'
  return (
    <article>
      {intro && <div className="byline">
        <img src={climberPortrait} alt="" width="52" height="52" />
        <div><strong>Suman Yadav</strong><small>Computer Science · University of Louisiana at Monroe</small></div>
      </div>}
      <p className="date">{stop.month || stop.subtitle}</p>
      {intro ? <h1>The Tallest Mountain<br />in <em>Louisiana</em></h1> : <h2>{stop.title}</h2>}
      <p>{renderText(stop.text, stop.links)}</p>
      {intro && <button className="action" onClick={() => go(1)}>Start the climb <span>↓</span></button>}
      {stop.interactive === 'plane' && (
        <button className="action" onClick={onSend} aria-live="polite">
          {sent ? 'Talk landed in Hawaii. I earned zero miles.' : 'Tap to send my talk'}
        </button>
      )}
      {stop.standaloneLinks && <div className="links">
        {Object.entries(stop.standaloneLinks).map(([label, url]) =>
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
        )}
      </div>}
      {stop.closingLinks && <footer>
        <div className="thanks">
          <blockquote>{stop.thanks}</blockquote>
          <strong>Suman Yadav</strong>
          <div className="links">
            {Object.entries(stop.closingLinks).map(([label, url]) =>
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d={profileIcons[label]} />
                </svg>
                {label}
              </a>
            )}
          </div>
        </div>
        <button className="action" onClick={() => go(0)}><span aria-hidden="true">↺</span> Climb again</button>
      </footer>}
    </article>
  )
}

export default function App() {
  const [pinned, setPinned] = useState(false)
  const [current, setCurrent] = useState(0)
  const [sent, setSent] = useState(false)
  const sections = useRef([])
  const paths = useRef([])
  const portrait = useRef(null)

  function go(index) {
    sections.current[index]?.scrollIntoView()
  }

  useLayoutEffect(() => {
    const linkedStop = STOPS.findIndex(stop => '#' + stop.id === window.location.hash)
    if (linkedStop >= 0) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
      sections.current[linkedStop].scrollIntoView({ behavior: 'instant' })
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const lengths = paths.current.map(path => path.getTotalLength())

    let offsets
    let active = -1
    const phone = window.matchMedia('(width < 900px)')
    let pinnedLayout
    let midpoints

    function resize() {
      offsets = sections.current.map(section => section.offsetTop)
      pinnedLayout = getComputedStyle(sections.current[0].firstElementChild).position === 'fixed'
      setPinned(pinnedLayout)
      midpoints = phone.matches
        ? paths.current.map((path, i) => halfwayLength(path, lengths[i]))
        : null
      update()
    }

    function update() {
      const scroll = Math.max(0, window.scrollY)
      const segment = Math.max(0, Math.min(route.length - 1,
        offsets.findLastIndex(top => top <= scroll)))
      const distance = offsets[segment + 1] - offsets[segment]
      const fraction = Math.min(1, (scroll - offsets[segment]) / distance)
      const next = segment + Math.round(fraction)
      if (active !== next) {
        active = next
        setCurrent(next)
      }

      // Dead zone: avatar stays on pin for 0.25 screens on each side.
      // Moves only during the middle 0.5 of each segment.
      let avatarFraction
      if (reduced.matches) {
        avatarFraction = Math.round(fraction)
      } else if (fraction <= 0.25) {
        avatarFraction = 0
      } else if (fraction >= 0.75) {
        avatarFraction = 1
      } else {
        avatarFraction = (fraction - 0.25) / 0.5
      }

      const length = lengths[segment]
      let travel = length * avatarFraction
      if (midpoints) {
        const middle = midpoints[segment]
        travel = avatarFraction <= 0.5
          ? middle * (2 * avatarFraction)
          : middle + (length - middle) * (2 * avatarFraction - 1)
      }
      const point = paths.current[segment].getPointAtLength(travel)

      if (midpoints) {
        portrait.current.style.transform = `translate3d(
          calc(${100 * point.x / 1672}cqw - 50%),
          calc(${100 * point.y / 941}cqh - 50%), 0)`
      } else if (pinnedLayout) {
        portrait.current.style.transform = `translate3d(
          calc(${100 * point.x / 1672}cqw - 42px),
          calc(${100 * point.y / 941}cqh - 14px), 0)`
      } else {
        const shift = Math.min(1, segment + avatarFraction)
        portrait.current.style.transform = `translate3d(
          calc(${100 * point.x / 1672}cqw - ${50 + shift * 50}% - ${18 * shift}px),
          calc(${100 * point.y / 941}cqh - 50%), 0)`
      }
    }
    reduced.addEventListener('change', update)
    resize()
    window.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(resize)
    sections.current.forEach(section => observer.observe(section))
    return () => {
      reduced.removeEventListener('change', update)
      window.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    function handleKey(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]
      if (direction) {
        event.preventDefault()
        go(current + direction)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [current])

  return (
    <main>
      <MountainScene go={go} paths={paths} portrait={portrait} current={current} flying={sent && STOPS[current].interactive === 'plane'} />
      {STOPS.map((stop, i) => (
        <section key={stop.id} id={stop.id} inert={pinned && current !== i} ref={el => { sections.current[i] = el }}>
          <Chapter go={go} stop={stop} sent={sent} onSend={() => setSent(value => !value)} />
        </section>
      ))}
    </main>
  )
}
