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
const variants = [
  { name: 'FP32 baseline', size: 5.98, accuracy: 98.91, bits: 32, pruned: 0 },
  { name: 'QAT INT8', size: 4.24, accuracy: 96.10, bits: 8, pruned: 0 },
  { name: 'INT8 + 30% pruning', size: 3.04, accuracy: 95.10, bits: 8, pruned: .3 },
  { name: 'INT8 + 50% pruning', size: 2.28, accuracy: 93.60, bits: 8, pruned: .5 },
  { name: 'INT8 + 70% pruning', size: 1.52, accuracy: 91.60, bits: 8, pruned: .7 },
]
const compression = $('compression')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// A field of made-up weights with waves drifting through it. At 32 bits colour
// and size run as one continuous gradient; at 8 bits the same field snaps to a
// few levels; pruned weights shrink to specks.
const field = $('weights')
const pen = field.getContext('2d')
const across = 32
const down = 24
const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v) }
const weights = Array.from({ length: across * down }, (_, i) => {
  const x = i % across
  const y = Math.floor(i / across)
  return { x, y, order: hash(x, y) }
})
function drawWeights(time) {
  const { bits, pruned } = variants[compression.valueAsNumber]
  const theme = getComputedStyle(field)
  const [speck, plus, minus] = ['--soft', '--accent', '--sea'].map(name => theme.getPropertyValue(name).match(/[\d.]+/g).map(Number))
  const cell = field.width / across
  const t = time / 1000
  const [faintest, smallest] = bits === 8 ? [.5, .3] : [.82, .43]
  pen.clearRect(0, 0, field.width, field.height)
  for (const { x, y, order } of weights) {
    const kept = order >= pruned
    let value = Math.sin(x * .25 - t * 1.3) * Math.cos(y * .35 + t * .5) * .75 + Math.sin(x * .1 + y * .15 + t * .85) * .45
    value = Math.sin(value * 1.4) // fuller peaks, still smooth
    if (bits === 8) value = Math.round(value * 2) / 2
    const mix = (value + 1) / 2
    const [r, g, b] = kept ? minus.map((from, i) => from + (plus[i] - from) * mix) : speck
    const strength = value * value
    pen.fillStyle = `rgb(${r} ${g} ${b} / ${kept ? faintest + (1 - faintest) * strength : .2})`
    pen.beginPath()
    pen.arc((x + .5) * cell, (y + .5) * cell, cell * (kept ? smallest + (.49 - smallest) * strength : .12), 0, Math.PI * 2)
    pen.fill()
  }
}
let fieldFrame = 0
function animateWeights(time) {
  fieldFrame = requestAnimationFrame(animateWeights)
  drawWeights(time)
}
new ResizeObserver(() => {
  field.width = Math.round(field.clientWidth * devicePixelRatio)
  field.height = Math.round(field.width * down / across)
  drawWeights(performance.now())
}).observe(field)
if (!still) {
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(fieldFrame)
    if (entry.isIntersecting) fieldFrame = requestAnimationFrame(animateWeights)
  }).observe(field)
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
  drawWeights(performance.now())
  dots.forEach((dot, i) => {
    dot.setAttribute('r', i === index ? 6 : 3.5)
    dot.classList.toggle('now', i === index)
  })
}
compression.addEventListener('input', showVariant)
showVariant()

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
    // On a phone, start at the side of the picture that matters
    image.decode().then(() => { viewer.scrollLeft = link.dataset.enlarge === 'end' ? viewer.scrollWidth : 0 }, () => {})
  })
}
viewer.addEventListener('click', () => viewer.close())
