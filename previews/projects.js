// Measurements from the portfolio's BuoyNet study. The grid illustrates sparsity.
const variants = [
  ['FP32 baseline', 5.98, 98.91, 0],
  ['QAT INT8', 4.24, 96.10, 0],
  ['INT8 + 30% pruning', 3.04, 95.10, 30],
  ['INT8 + 50% pruning', 2.28, 93.60, 50],
  ['INT8 + 70% pruning', 1.52, 91.60, 70],
]
const byId = id => document.getElementById(id)
const cells = document.querySelector('.weights')
const chart = document.querySelector('.measurements')
const slider = byId('compression')
for (let i = 0; i < 100; i++) {
  const cell = document.createElement('span')
  cell.dataset.rank = (i * 37 + 13) % 100
  cell.style.opacity = .25 + Number(cell.dataset.rank) / 145
  cells.append(cell)
}
const points = variants.map(([,size,score]) => {
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  const x = 44 + size * 225 / 6
  const y = 128 - (score - 90) * 11.6
  dot.setAttribute('cx', x)
  dot.setAttribute('cy', y)
  chart.append(dot)
  return [x,y].join(',')
})
document.querySelector('.trend').setAttribute('points', points.join(' '))
function renderVariant() {
  const index = slider.valueAsNumber
  const [name, size, score, pruning] = variants[index]
  byId('variant').textContent = name
  byId('step').textContent = (index + 1) + ' / ' + variants.length
  byId('payload').textContent = size.toFixed(2) + ' MB'
  byId('accuracy').textContent = score.toFixed(2) + '%'
  slider.setAttribute('aria-valuetext', name + ', ' + size + ' MB, ' + score + '% accuracy')
  Array.from(cells.children).forEach(cell => {
    cell.classList.toggle('pruned', Number(cell.dataset.rank) < pruning)
  })
  Array.from(chart.children).forEach((dot,i) => {
    dot.setAttribute('r', i === index ? 6 : 3.5)
    dot.classList.toggle('selected', i === index)
  })
}
slider.addEventListener('input', renderVariant)
renderVariant()

const viewer = byId('viewer')
const viewport = viewer.querySelector('.viewport')
const image = new Image()
image.draggable = false
viewport.append(image)
let zoom = 1
let focusPoint
new ResizeObserver(() => {
  if (!focusPoint || !viewer.open) return
  const {anchorX,anchorY,x,y} = focusPoint
  viewport.scrollLeft = anchorX * image.offsetWidth - x
  viewport.scrollTop = anchorY * image.offsetHeight - y
  focusPoint = null
}).observe(image)
function resize(next, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
  const width = viewport.clientWidth
  const height = viewport.clientHeight
  if (!viewer.open || !image.naturalWidth || !width || !height) return
  const anchorX = (viewport.scrollLeft + x - image.offsetLeft) / (image.offsetWidth || 1)
  const anchorY = (viewport.scrollTop + y - image.offsetTop) / (image.offsetHeight || 1)
  zoom = Math.min(5, Math.max(1, next))
  const fitWidth = Math.min(width, height * image.naturalWidth / image.naturalHeight)
  const scaledWidth = Math.floor(fitWidth * zoom)
  const scaledHeight = Math.floor(fitWidth * zoom * image.naturalHeight / image.naturalWidth)
  image.style.width = scaledWidth + 'px'
  image.style.height = scaledHeight + 'px'
  focusPoint = {anchorX,anchorY,x,y}
  byId('less').disabled = zoom === 1
  byId('more').disabled = zoom === 5
  byId('fit').textContent = Math.round(zoom * 100) + '%'
  viewport.classList.toggle('zoomed', zoom > 1)
}
image.onload = () => resize(1)
new ResizeObserver(() => resize(zoom)).observe(viewport)
for (const link of document.querySelectorAll('.shot')) {
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !viewer.showModal) return
    event.preventDefault()
    byId('viewer-title').textContent = link.closest('article').querySelector('h3').textContent
    image.alt = link.querySelector('img').alt
    image.src = link.href
    viewer.showModal()
    resize(1)
  })
}
byId('more').onclick = () => resize(zoom * 1.5)
byId('less').onclick = () => resize(zoom / 1.5)
byId('fit').onclick = () => resize(1)
byId('dismiss').onclick = () => viewer.close()
viewer.onclick = event => {
  if (event.target === viewer || event.target === viewport) viewer.close()
}
viewer.onkeydown = event => {
  if (['+', '=', '-', '0'].includes(event.key) && !event.metaKey && !event.ctrlKey) {
    event.preventDefault()
    resize(event.key === '0' ? 1 : zoom * (event.key === '-' ? 1 / 1.5 : 1.5))
  }
}
let drag
image.onpointerdown = event => {
  if (event.button || !event.isPrimary) return
  image.setPointerCapture(event.pointerId)
  drag = {x:event.clientX, y:event.clientY, left:viewport.scrollLeft, top:viewport.scrollTop, moved:false}
}
image.onpointermove = event => {
  if (!drag || !event.isPrimary) return
  const dx = event.clientX - drag.x
  const dy = event.clientY - drag.y
  if (Math.hypot(dx,dy) > 4) drag.moved = true
  if (drag.moved && event.pointerType === 'mouse') {
    viewport.scrollLeft = drag.left - dx
    viewport.scrollTop = drag.top - dy
  }
}
image.onpointerup = event => {
  if (!event.isPrimary || !drag) return
  const rect = viewport.getBoundingClientRect()
  if (!drag.moved) resize(zoom > 1 ? 1 : 2, event.clientX - rect.left, event.clientY - rect.top)
  drag = null
}
image.onpointercancel = () => {drag = null}
