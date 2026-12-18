import { chromium } from 'playwright'

const VIEWPORTS = [
  { width: 360, height: 740, label: '360x740' },
  { width: 390, height: 844, label: '390x844' },
  { width: 393, height: 760, label: '393x760' },
]

const STOPS = ['title', 'basecamp', 'hackathon', 'paper', 'atlas', 'rejections', 'conflux', 'closing']
const SCREENSHOT_STOPS = ['hackathon', 'paper', 'rejections'] // April, June, October

async function run() {
  const browser = await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})

  for (const vp of VIEWPORTS) {
    console.log(`\n━━━ ${vp.label} ━━━`)
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
    if (process.env.DIST) {
      await page.route('http://localhost:5173/**', request => {
        const path = new URL(request.request().url()).pathname
        return request.fulfill({ path: 'dist' + (path === '/' ? '/index.html' : path) })
      })
    }
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)

    // Get section offsets
    const offsets = await page.evaluate(() => {
      const sections = document.querySelectorAll('section')
      return Array.from(sections).map(s => ({ id: s.id, top: s.offsetTop }))
    })

    const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
    const stepSize = vp.height * 0.125

    console.log(`  Total scroll: ${totalHeight}px, step: ${stepSize}px`)
    console.log(`  Section offsets: ${offsets.map(o => `${o.id}:${o.top}`).join(', ')}`)

    // Scroll in 0.125-screen steps and check alignment
    let errors = 0
    const steps = Math.ceil(totalHeight / stepSize)

    for (let i = 0; i <= steps; i++) {
      const scrollY = Math.min(i * stepSize, totalHeight)
      await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), scrollY)
      await page.waitForTimeout(80)

      const state = await page.evaluate(() => {
        const current = document.querySelector('[aria-current="step"]')
        const visibleArticle = Array.from(document.querySelectorAll('section')).find(s => !s.hasAttribute('inert'))
        const portrait = document.querySelector('.route-portrait')
        const rect = portrait?.getBoundingClientRect()
        return {
          highlightedPin: current?.querySelector('span')?.textContent || 'none',
          visibleSection: visibleArticle?.id || 'none',
          portraitCenter: rect ? { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) } : null,
          portraitSize: rect ? { w: Math.round(rect.width), h: Math.round(rect.height) } : null,
        }
      })

      // Read the actual red circles, unaffected by text width or button padding.
      const distances = await page.evaluate(() => {
        const center = element => {
          const rect = element.getBoundingClientRect()
          return [rect.x + rect.width / 2, rect.y + rect.height / 2]
        }
        const [x, y] = center(document.querySelector('.route-portrait'))
        return [...document.querySelectorAll('.landscape .pin')].map(dot => {
          const [cx, cy] = center(dot)
          return { label: dot.nextElementSibling.textContent, distance: Math.hypot(x - cx, y - cy) }
        })
      })
      const nearestPin = distances.reduce((a, b) => a.distance < b.distance ? a : b).label

      // At exact halfway, either neighbor is fine — skip strict check
      const segIdx = offsets.findLastIndex(o => o.top <= scrollY)
      const segDist = (offsets[segIdx + 1]?.top || totalHeight) - offsets[segIdx].top
      const frac = segDist > 0 ? (scrollY - offsets[segIdx].top) / segDist : 0
      const isHalfway = Math.abs(frac - 0.5) < 0.02

      if (segIdx > 0 && frac === 0) {
        const own = distances[segIdx - 1]
        console.log(`  ${own.label}: ${own.distance.toFixed(3)} px`)
        if (own.distance > 2) errors++
      }
      if (isHalfway && segIdx > 0) {
        const old = distances[segIdx - 1]
        const next = distances[segIdx]
        console.log(`  ${old.label} → ${next.label}: ${old.distance.toFixed(2)} / ${next.distance.toFixed(2)} px`)
        if (Math.abs(old.distance - next.distance) > 2) errors++
      }
      const aligned = isHalfway || (nearestPin === state.highlightedPin || state.highlightedPin === 'none')

      if (!aligned) {
        errors++
        console.log(`  ✗ scroll=${Math.round(scrollY)} frac=${frac.toFixed(3)} nearest=${nearestPin} highlighted=${state.highlightedPin} visible=${state.visibleSection}`)
      }
    }

    if (errors) process.exitCode = 1
    if (errors === 0) console.log(`  ✓ All ${steps + 1} steps aligned`)
    else console.log(`  ✗ ${errors} misaligned steps`)

    // Check portrait size
    const pSize = await page.evaluate(() => {
      const r = document.querySelector('.route-portrait')?.getBoundingClientRect()
      return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null
    })
    console.log(`  Portrait size: ${pSize?.w}x${pSize?.h}px ${pSize?.w === 28 ? '✓' : '✗ expected 28px'}`)

    // Screenshots for April, June, August
    for (const stopId of SCREENSHOT_STOPS) {
      const stopIdx = STOPS.indexOf(stopId)
      const scrollTarget = offsets[stopIdx]?.top || 0
      await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), scrollTarget)
      await page.waitForTimeout(400)
      await page.screenshot({ path: `screenshots/test-${vp.label}-${stopId}.png`, fullPage: false })
      console.log(`  📸 test-${vp.label}-${stopId}.png`)
    }

    await page.close()
  }

  await browser.close()
  console.log('\nDone.')
}

run().catch(e => { console.error(e); process.exit(1) })
