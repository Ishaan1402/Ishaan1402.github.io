const root = document.documentElement
const $ = id => document.getElementById(id)

// Night and day
const themeButton = $('theme')
function labelTheme() {
  themeButton.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} mode`)
}
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
  labelTheme()
})
labelTheme()

// crack-seg: drag to compare
const crack = $('crack')
crack.addEventListener('input', () => crack.parentElement.style.setProperty('--cut', crack.value + '%'))

// BuoyNet: measured variants from the repository's results table.
// The grid illustrates precision and pruning, not real weights.
const variants = [
  { name: 'FP32 baseline', size: 5.98, accuracy: 98.91, bits: 32, pruned: 0 },
  { name: 'QAT INT8', size: 4.24, accuracy: 96.10, bits: 8, pruned: 0 },
  { name: 'INT8 + 30% pruning', size: 3.04, accuracy: 95.10, bits: 8, pruned: 30 },
  { name: 'INT8 + 50% pruning', size: 2.28, accuracy: 93.60, bits: 8, pruned: 50 },
  { name: 'INT8 + 70% pruning', size: 1.52, accuracy: 91.60, bits: 8, pruned: 70 },
]
const compression = $('compression')
const grid = document.querySelector('.weights')
const weights = Array.from({ length: 100 }, (_, i) => {
  const cell = document.createElement('span')
  const rank = (i * 37 + 13) % 100
  cell.style.setProperty('--delay', -(i % 10 * .17 + Math.floor(i / 10) * .11 + rank * .006) + 's')
  grid.append(cell)
  return { cell, rank }
})
function shade(weight, coarse) {
  const round = v => coarse ? Math.round(v * 3) / 3 : v
  const size = weight.rank / 99
  const steps = { rest: .22 + round(size) * .7, low: .12 + round(size) * .4, high: .5 + round(size) * .5 }
  for (const [name, value] of Object.entries(steps)) weight.cell.style.setProperty('--' + name, value.toFixed(3))
}
const dots = variants.map(v => {
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  dot.setAttribute('cx', 40 + v.size * 232 / 6)
  dot.setAttribute('cy', 128 - (v.accuracy - 90) * 11.6)
  document.querySelector('.dots').append(dot)
  return dot
})
document.querySelector('.trend').setAttribute('points', dots.map(d => `${d.getAttribute('cx')},${d.getAttribute('cy')}`).join(' '))
function showVariant() {
  const index = compression.valueAsNumber
  const v = variants[index]
  $('size').textContent = v.size.toFixed(2) + ' MB'
  $('accuracy').textContent = v.accuracy.toFixed(2) + '%'
  $('bits').textContent = v.bits + '-bit'
  $('variant').textContent = v.name
  $('step').textContent = `${index + 1} / ${variants.length}`
  compression.setAttribute('aria-valuetext', `${v.name}, ${v.size.toFixed(2)} MB, ${v.bits}-bit, ${v.accuracy.toFixed(2)}% accuracy`)
  grid.classList.toggle('coarse', v.bits === 8)
  weights.forEach(weight => {
    shade(weight, v.bits === 8)
    weight.cell.classList.toggle('pruned', weight.rank < v.pruned)
  })
  dots.forEach((dot, i) => {
    dot.setAttribute('r', i === index ? 6 : 3.5)
    dot.classList.toggle('now', i === index)
  })
}
compression.addEventListener('input', showVariant)
showVariant()
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  new IntersectionObserver(([entry]) => grid.classList.toggle('moving', entry.isIntersecting)).observe(grid)
}

// Enlarge a screenshot
const viewer = $('viewer')
for (const link of document.querySelectorAll('[data-enlarge]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const image = viewer.querySelector('img')
    image.src = link.href
    image.alt = link.querySelector('img').alt
    viewer.showModal()
  })
}
viewer.addEventListener('click', () => viewer.close())
