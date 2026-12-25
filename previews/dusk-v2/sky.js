// Moves the opening picture: the leaves sway, the cursor stirs them, and
// switching theme spreads daylight out from the sun. If anything here fails,
// or the visitor prefers less motion, the still picture in style.css shows.
const textures = ['art/leaves-night.webp', 'art/leaves-day.webp']

const vertex = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`

const fragment = `
precision highp float;
uniform sampler2D night, day;
uniform vec2 size, wind;
uniform float time, light, focus;
const float shape = 16. / 9.;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 uv = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;

  // Same framing as background-size: cover.
  float aspect = size.x / size.y;
  vec2 cover = aspect > shape ? vec2(1., shape / aspect) : vec2(aspect / shape, 1.);
  vec2 at = uv * cover + (1. - cover) * vec2(focus, .5);

  // Leaves hang from the right, so their tips on the left move the most.
  float leaf = smoothstep(.58, .68, at.x) * (1. - smoothstep(.8, 1., at.x));
  float gust = .55 + .45 * sin(time * .23) * sin(time * .37 + 1.7);
  vec2 sway = vec2(
    sin(time * .8 + at.y * 5.) + .45 * sin(time * 1.9 + at.y * 17. + at.x * 9.),
    .7 * sin(time * .67 + at.x * 7. + 1.) + .4 * sin(time * 2.3 + at.x * 21.)
  ) * .0055 * gust;
  at += (sway + wind * (.6 + .4 * sin(at.y * 11. + time * 2.))) * leaf;

  // Daylight starts at the sun and spreads.
  float reach = distance((at - vec2(.65, .52)) * vec2(shape, 1.), vec2(0.));
  float spread = smoothstep(0., 1., light * 2.3 - reach * .95);
  vec3 dark = texture2D(night, at).rgb;
  float glow = exp(-reach * reach * 9.) * (.5 + .5 * sin(time * .31));
  dark += vec3(.10, .075, .03) * glow;
  vec3 color = mix(dark, texture2D(day, at).rgb, spread);

  color += (hash(gl_FragCoord.xy) - .5) * mix(.045, .02, spread);
  gl_FragColor = vec4(color, 1.);
}`

const load = src => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = reject
  image.src = src
})

async function start(art) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return
  const images = await Promise.all(textures.map(load))

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(program, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
  const uniform = name => gl.getUniformLocation(program, name)

  images.forEach((image, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(uniform(i ? 'day' : 'night'), i)
  })

  const at = { size: uniform('size'), wind: uniform('wind'), time: uniform('time'), light: uniform('light'), focus: uniform('focus') }
  const isDay = () => document.documentElement.dataset.theme === 'light' ? 1 : 0
  let light = isDay()
  let wind = [0, 0]
  let last = 0
  let frame = 0
  let visible = true

  new ResizeObserver(() => {
    canvas.width = art.clientWidth
    canvas.height = art.clientHeight
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at.size, canvas.width, canvas.height)
    gl.uniform1f(at.focus, innerWidth < 736 ? .7 : .5)
    paint()
  }).observe(art)

  function paint() {
    gl.uniform1f(at.time, last / 1000)
    gl.uniform1f(at.light, light)
    gl.uniform2f(at.wind, ...wind)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function draw(now) {
    frame = requestAnimationFrame(draw)
    const step = now - last
    if (step < 30) return
    last = now
    const move = Math.min(step, 60) / 1100
    light += Math.max(-move, Math.min(move, isDay() - light))
    wind = wind.map(w => w * .94)
    paint()
    canvas.classList.add('on')
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(art)
  document.addEventListener('visibilitychange', sync)
  canvas.addEventListener('webglcontextlost', () => canvas.remove())

  const limit = v => Math.max(-.02, Math.min(.02, v))
  art.parentElement.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    wind = [limit(wind[0] - event.movementX * .00012), limit(wind[1] - event.movementY * .00012)]
  })
  art.append(canvas)
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  start(document.querySelector('.sky .art')).catch(() => {})
}
