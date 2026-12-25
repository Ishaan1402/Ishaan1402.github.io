const pager = document.querySelector('.pager')
if (pager) {
  const slides = [...document.querySelectorAll('.slide')]
  const output = pager.querySelector('output')
  let active = 0
  function show(index) {
    active = (index + slides.length) % slides.length
    slides.forEach((slide, i) => { slide.hidden = i !== active })
    output.textContent = (active + 1) + ' / ' + slides.length
    output.setAttribute('aria-label', slides[active].querySelector('h2').textContent)
  }
  pager.hidden = false
  pager.querySelectorAll('button').forEach((button, i) => {
    button.addEventListener('click', () => show(active + (i ? 1 : -1)))
  })
  show(0)
}

const anchors = [...document.querySelectorAll('.pane nav a')]
if (anchors.length) {
  const sections = anchors.map(a => document.querySelector(a.hash))
  function markCurrent() {
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    const current = bottom ? sections.at(-1) : sections.findLast(s => s.getBoundingClientRect().top < innerHeight * .4)
    anchors.forEach((link, i) => {
      if (sections[i] === current) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll', markCurrent, {passive:true})
  addEventListener('resize', markCurrent)
  markCurrent()
}

// Keep off-site links and documents out of the comparison frame.
if (self !== top) {
  for (const link of document.querySelectorAll('a:not([href^="#"]):not([href^="mailto:"])')) {
    link.target = '_blank'
    link.rel = 'noopener'
  }
}
