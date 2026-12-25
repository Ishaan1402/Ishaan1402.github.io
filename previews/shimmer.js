const sky = document.querySelector('.sky')
const motion = document.querySelector('#motion')
const preference = matchMedia('(prefers-reduced-motion: reduce)')
function setMotion() {
  motion.hidden = preference.matches
  sky.classList.toggle('moving', !preference.matches)
}
motion.addEventListener('click', () => {
  const paused = sky.classList.toggle('still')
  motion.title = paused ? 'Play shimmer' : 'Pause shimmer'
  motion.setAttribute('aria-label', motion.title)
})
preference.addEventListener('change', setMotion)
setMotion()
