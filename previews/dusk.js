const root = document.documentElement
const params = new URLSearchParams(location.search)
const scenes = ['leaves', 'ridge', 'portal', 'haze']
const scene = params.get('scene')
root.dataset.scene = scenes.includes(scene) ? scene : 'leaves'

const storageKey = 'ishaan-dusk-theme'
let theme = params.get('theme')
if (!theme) {
  try { theme = localStorage.getItem(storageKey) } catch {}
}
root.dataset.theme = theme === 'light' ? 'light' : 'dark'

document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('theme')
  function update() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    button.title = 'Switch to ' + next + ' mode'
    button.setAttribute('aria-label', button.title)
    if (parent !== self) parent.postMessage({duskTheme:root.dataset.theme}, '*')
  }
  button.hidden = false
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(storageKey, root.dataset.theme) } catch {}
    update()
  })
  update()
})
