import { toy } from './looks.js'
// Runs first: the menu, the screens and how you move between them. It starts the film too, and if this computer can't draw it, plays it as a video.
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches
root.classList.add('js')
const pages = $$('.page'), names = ['film', ...pages.map(p => p.id)], on = $('#on'), bands = $$('.band'), still = new URLSearchParams(location.search).has('still')
let here = 0, busy = false, moved = 0, early = false
const page = n => pages[n - 1], wake = x => { if (window.heist) window.heist.awake = x }

// One wipe for everything: two bands of colour run ahead of the new screen, on a slant.
const slant = x => `polygon(${x + 14}% 0, 240% 0, 240% 100%, ${x}% 100%)`, SHUT = slant(101), OPEN = slant(-16)
const wipe = (e, from, to, wait, time = 620) => e.animate({ clipPath: [from, to] }, { duration: calm ? 1 : time, delay: calm ? 0 : wait, easing: 'cubic-bezier(.7,0,.22,1)', fill: 'both' })
const settle = () => { for (const e of [...bands, ...pages]) { e.getAnimations().forEach(a => { if (a instanceof CSSAnimation || a instanceof CSSTransition) return; a.cancel() }); e.classList.remove('top') } bands.forEach(b => { b.style.visibility = '' }) }
async function show(n, tell = true) {
  if (busy || n === here || n < 0 || n >= names.length) return
  busy = true; shut(); root.classList.remove('menu'); $('#menu').ariaExpanded = 'false'; const from = page(here), to = page(n), ahead = n > here; on.classList.remove('show')
  if (to) { to.scrollTop = 0; to.classList.add('on') } if (!n) wake(true)
  bands.forEach(b => { b.style.visibility = 'visible' }); let last
  if (ahead) { to.classList.add('top'); wipe(bands[0], SHUT, OPEN, 0); wipe(bands[1], SHUT, OPEN, 70); last = wipe(to, SHUT, OPEN, 140) }
  else { from.classList.add('top'); wipe(from, OPEN, SHUT, 0); wipe(bands[1], OPEN, SHUT, 70); last = wipe(bands[0], OPEN, SHUT, 140) }
  root.classList.toggle('paged', n > 0); here = n; mark(); if (tell) history.pushState(null, '', n ? '#' + names[n] : location.pathname + location.search)
  await last.finished; from?.classList.remove('on'); settle(); wake(n === 0); busy = false; moved = performance.now(); if (names[n] !== 'work') plain(); if (to) { to.focus({ preventScroll: true }); if (to.id === 'projects') wire() }
}
// The same wipe over the film: it covers everything, the scene changes, and it opens again.
async function cut(n) { if (busy) return; busy = true; bands.forEach(b => { b.style.visibility = 'visible' }); const close = x => `polygon(-40% 0, ${x + 14}% 0, ${x}% 100%, -40% 100%)`; wipe(bands[1], close(-16), close(101), 0, 420); await wipe(bands[0], close(-16), close(101), 60, 420).finished; await window.heist.cut(n); await new Promise(r => setTimeout(r, 60)); wipe(bands[0], slant(-16), SHUT, 0, 420); await wipe(bands[1], slant(-16), SHUT, 60, 420).finished; settle(); busy = false; moved = performance.now() }
const mark = () => $$('nav a').forEach(a => a.getAttribute('href') === '#' + names[here] && here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))
const next = () => { if (busy) return; if (here) return show(here + 1); if (!window.heist) { early = true; return } if (!window.heist.next()) show(1) }
const back = () => { if (busy) return; if (here) return show(here - 1); const n = window.heist?.back() ?? -1; if (n >= 0) cut(n) }

// Wheel, finger and keys all mean the same: one push, one step. A screen that is taller than the window scrolls first.
const edge = d => { const p = page(here); return !p || (d > 0 ? p.scrollTop + p.clientHeight >= p.scrollHeight - 3 : p.scrollTop <= 2) }
let quiet = 0, strong = 0, free = true
addEventListener('wheel', e => { if (e.ctrlKey) return; const now = performance.now(), d = Math.abs(e.deltaY), fresh = now - quiet > 180 || d > strong * 1.6 + 4; quiet = now; strong = d; const way = Math.sign(e.deltaY); if (!way) return
  if (here && !e.target.closest('.page')) page(here).scrollBy(0, e.deltaY * (e.deltaMode ? 32 : 1))   // the pointer is on the menu bar, which has nothing to scroll
  if (fresh) free = edge(way); if (!free || !fresh || busy || now - moved < 260) return; way > 0 ? next() : back() }, { passive: true })
let y0 = 0, x0 = 0, ready = [false, false]; addEventListener('touchstart', e => { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; ready = [edge(1), edge(-1)] }, { passive: true })
addEventListener('touchend', e => { const y = y0 - e.changedTouches[0].clientY, x = x0 - e.changedTouches[0].clientX; if (Math.abs(y) < 46 || Math.abs(y) < Math.abs(x)) return; if (y > 0 && ready[0]) next(); else if (y < 0 && ready[1]) back() }, { passive: true })
addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape') { shut(); root.classList.remove('menu'); return } const down = ['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) || (e.key === ' ' && !e.shiftKey && !e.target.closest('a,button,video')), up = ['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key); if (!down && !up || e.target.closest('video')) return; if (edge(down ? 1 : -1)) { e.preventDefault(); if (!e.repeat) down ? next() : back() } })
on.addEventListener('click', next); $('canvas').addEventListener('click', next)
setInterval(() => { if (here || busy) return; const f = window.heist, w = f?.waiting; on.classList.toggle('show', !!w); on.classList.toggle('quiet', !!f && f.at > 0) }, 150)

// The menu and every other link inside the page.
const go = (hash, tell) => { const id = hash.slice(1) || 'film'; if (id.startsWith('p-')) { const open = () => { const e = document.getElementById(id); if (e) say(e) }; return here === names.indexOf('projects') ? open() : show(names.indexOf('projects'), tell).then(open) } const n = names.indexOf(id); if (n === 0 && here === 0) return window.heist && cut(0); if (n === 0) window.heist?.cut(0); if (n >= 0) return show(n, tell) }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.getAttribute('href'), true) } })
addEventListener('popstate', () => go(location.hash, false)); $('#menu').addEventListener('click', e => { const x = root.classList.toggle('menu'); e.currentTarget.ariaExpanded = String(x) })
pages.forEach(p => { p.tabIndex = -1; p.style.outline = 'none' })

// Projects: one cable joins them all, and it lights up as far as the one you pick.
const house = $('.house'), spots = [$('.flag'), ...$$('.floor li')], runner = $('.runner'), cable = $$('.cable path'); let reach = [], long = 1
function wire() {
  const h = house.getBoundingClientRect(), box = e => { const r = $('svg', e).getBoundingClientRect(); return [r.left + r.width / 2 - h.left, r.top + r.height * .72 - h.top, r.height * .27] }, f = $$('.floor').map(e => { const r = e.getBoundingClientRect(); return [r.left - h.left, r.right - h.left, r.top - h.top, r.bottom - h.top] })
  if (!h.width) return; const flag = $('.flag svg').getBoundingClientRect(), fx = flag.left - h.left + flag.width * .093; let d = `M${fx} ${f[0][2] - flag.height * .5}V${f[0][2] + 16}`, x = fx, y = f[0][2] + 16; const cuts = [0]; cable[0].setAttribute('d', d)
  f.forEach((r, n) => { const row = $$('.floor')[n]; let first = true, py = 0; for (const li of $$('li', row)) { const [cx, cy, dip] = box(li); if (first) { const side = r[0] + 13, over = r[2] + (n ? 14 : 16); d += `L${side + 22} ${over}Q${side} ${over} ${side} ${over + 22}V${cy + dip - 22}Q${side} ${cy + dip} ${side + 26} ${cy + dip}L${cx - 50} ${cy + dip}Q${cx - 20} ${cy + dip} ${cx} ${cy}` } else { d += Math.abs(cy - py) < 20 ? `Q${(x + cx) / 2} ${Math.max(y, cy) + 46} ${cx} ${cy}` : `L${r[1] - 12} ${y + 20}V${cy - 60}L${r[0] + 14} ${cy - 40}V${cy + 20}L${cx} ${cy}` } first = false; x = cx; y = cy; py = cy; cable[0].setAttribute('d', d); cuts.push(cable[0].getTotalLength()) } if (n < 2) { const side = r[1] - 13; d += `Q${x + 40} ${y + 40} ${side - 20} ${y + 30}Q${side} ${y + 28} ${side} ${y + 50}V${f[n + 1][2] + 14}`; x = side; y = f[n + 1][2] + 14 } })
  cable.forEach(p => p.setAttribute('d', d)); long = cable[0].getTotalLength(); reach = cuts; const c = cable[2]; c.style.strokeDasharray = `${long} ${long}`; light(Math.max(0, spots.findIndex(e => e.classList.contains('open'))), true)
}
let stand = 0
function light(n, now) { const c = cable[2], h = house.getBoundingClientRect(), r = $('svg', spots[n]).getBoundingClientRect(); if (now) c.style.transition = 'none'; c.style.strokeDashoffset = long - (reach[n] || 0); if (now) { c.getBoundingClientRect(); c.style.transition = '' }
  const w = runner.getBoundingClientRect().width || 50, x = (n ? r.left - h.left - w * .55 : r.left - h.left - w * 1.1), y = (n ? r.bottom : $('.floor').getBoundingClientRect().top + 5) - h.top - w * 1.12, was = runner.style.transform || `translate(${x}px, ${y}px)`; runner.style.transform = `translate(${x}px, ${y}px)`; if (now || calm) return; const far = Math.abs(n - stand); stand = n; runner.classList.add('run'); runner.animate({ transform: [was, runner.style.transform] }, { duration: 420 + Math.min(500, far * 90), easing: 'cubic-bezier(.45,0,.3,1)' }).finished.then(() => runner.classList.remove('run'), () => {}) }
const shut = () => $$('.open').forEach(e => { e.classList.remove('open'); $('.spot', e).ariaExpanded = 'false' })
function say(e) { const again = e.classList.contains('open'); shut(); if (again) return; e.scrollIntoView({ block: 'nearest' }); const b = $('.say', e), r = $('.spot', e).getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, x = Math.min(innerWidth - w - 14, Math.max(14, r.left + r.width / 2 - w / 2)), under = r.top - h - 6 < 64, y = under ? Math.min(innerHeight - h - 10, r.bottom + 2) : r.top - h + 4; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--ox', r.left + r.width / 2 - x + 'px'); b.style.setProperty('--oy', under ? '0%' : '100%'); e.classList.add('open'); $('.spot', e).ariaExpanded = 'true'; light(spots.indexOf(e)) }
spots.forEach(e => { const a = $('.spot', e); a.setAttribute('role', 'button'); a.ariaExpanded = 'false'; a.addEventListener('click', v => { if (v.ctrlKey || v.metaKey || v.shiftKey) return; v.preventDefault(); v.stopPropagation(); say(e) }); a.addEventListener('keydown', v => { if (v.key === ' ') { v.preventDefault(); say(e) } }) })
$('#projects').addEventListener('click', e => { if (!e.target.closest('.say')) shut() }); $('#projects').addEventListener('scroll', shut, { passive: true }); addEventListener('resize', () => { shut(); wire() }); document.fonts.ready.then(wire)

// How I work: pick a tool and the iPad shows what it does.
const tools = $$('[data-tool]'), pick = n => { tools.forEach(t => { const x = t.dataset.tool === n; t.classList.toggle('sel', x); $('button', t).setAttribute('aria-expanded', x) }); $$('.demo').forEach(d => { d.classList.remove('on'); if (d.dataset.demo === n) { d.getBoundingClientRect(); d.classList.add('on') } }) }
tools.forEach(t => $('button', t).addEventListener('click', () => pick(t.dataset.tool))); new IntersectionObserver(([e]) => { if (e.isIntersecting) pick(tools.find(t => t.classList.contains('sel'))?.dataset.tool || 'table') }).observe($('.pad')); pick('table')
const plain = toy($('#work'), $('.looks'), calm)

// The thieves on the page watch the pointer.
const pupils = $$('.pupils'); addEventListener('pointermove', e => { if (!here) return; for (const g of pupils) { const r = g.ownerSVGElement.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .42, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 120) * 5; g.setAttribute('transform', `translate(${x / d * k} ${y / d * k})`) } }, { passive: true })

// No 3D here, or far too slow: the same film as a video, behind the same controls. It waits at the same places, and if it can't play, a push goes on to the next screen.
function video() {
  if (root.classList.contains('flat')) return
  let i = window.heist?.at || 0, awake = here === 0, refused = false; root.classList.add('flat'); const tall = innerWidth / innerHeight < (innerWidth < 600 ? 1 : .62); root.classList.toggle('tall', tall); $('#film').insertAdjacentHTML('beforebegin', $('#asvideo').textContent + '<button type="button" id="play" aria-label="Play the film" hidden></button>')
  const v = $('.film'), play = $('#play'), words = $$('#film section'), AT = v.dataset.stops.split(' ').map(Number), there = () => v.currentTime >= AT[i] - .05, lost = () => refused || v.error || v.readyState < (calm ? 1 : 3)
  if (tall) { v.src = './heist-tall.mp4'; v.poster = './heist-tall.jpg' }   // a phone gets its own film, and the words go on top as real text
  v.controls = false; v.muted = true; v.preload = 'auto'
  const tell = () => { play.hidden = !refused; words.forEach(e => e.classList.toggle('now', +e.dataset.stop === i && there())) }
  const roll = () => { if (awake && !calm && !there()) v.play().then(() => { refused = false; tell() }, e => { refused = e.name === 'NotAllowedError'; tell() }) }
  const jump = n => new Promise(done => { i = n; v.playbackRate = 1; v.pause(); v.addEventListener('seeked', done, { once: true }); setTimeout(done, 900); v.currentTime = AT[n] + .04 }).then(tell)
  v.addEventListener('timeupdate', () => { if (there()) { v.playbackRate = 1; if (v.currentTime > AT[i] + .45) v.pause() } tell() }); v.addEventListener('click', next); play.addEventListener('click', roll)
  v.addEventListener('loadeddata', async () => { if (calm || i) await jump(i); else roll(); if (early && !here) { early = false; next() } }, { once: true })
  window.heist = {
    next() { if (lost()) return false; if (i && !there()) { v.playbackRate = 1.9; return true } if (i === AT.length - 1) return false; i++; calm ? jump(i) : roll(); tell(); return true },
    back: () => i - 1, cut: n => jump(n < 0 ? AT.length - 1 : n), get waiting() { return there() || !!lost() }, get at() { return i }, set awake(x) { awake = x; x ? roll() : v.pause() }
  }
}
// A computer that draws 3D without a graphics card needs a second for each picture, so don't even start.
const soft = () => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return true; const x = g.getExtension('WEBGL_debug_renderer_info'), n = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|softpipe|basic render/i.test(n) }
addEventListener('tooslow', video); if (!still && location.hash.length > 1) go(location.hash, false)
if (!still && soft()) video()
else import('./main.js').then(() => { wake(here === 0); if (early && !here) next() }, e => { console.warn('The film plays as a video here:', e.message); video() })
