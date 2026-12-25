// matte, small: six looks on the iPad. Tap one and the page around it puts it on, and the six turn into new ones around that look.
// A colour is [lightness, strength, hue] in oklch. out: titles keep their thick outline. shade: 0 none, 1 soft, 2 hard.
const START = [
  { b: [.93, .035, 85], main: [.55, .16, 40], round: 6, line: 2, shade: 0, out: false, plain: true },
  { b: [.27, .012, 300], main: [.78, .11, 70], round: 12, line: 2, shade: 0, out: false, plain: true },
  { b: [.87, .03, 265], main: [.52, .19, 275], round: 44, line: 0, shade: 1, out: false, plain: true },
  { b: [.87, .17, 90], main: [.62, .23, 28], round: 0, line: 9, shade: 2, out: true, plain: false },
  { b: [.80, .12, 5], main: [.40, .19, 285], round: 30, line: 5, shade: 2, out: true, plain: false },
  { b: [.38, .15, 262], main: [.87, .17, 92], round: 4, line: 3, shade: 0, out: false, plain: false }
]
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), css = c => `oklch(${c[0].toFixed(3)} ${c[1].toFixed(3)} ${((c[2] % 360 + 360) % 360).toFixed(1)})`, some = (a, b) => a + Math.random() * (b - a), sign = () => Math.random() < .5 ? -1 : 1
// Green is left out on purpose.
const hue = h => { h = (h % 360 + 360) % 360; return h > 104 && h < 192 ? (h < 148 ? 104 - (h - 104) * .6 : 192 + (192 - h) * .6) : h }
// Keeps the words readable: the background stays off the middle, and the accent goes to the other side of it.
const tidy = l => { let [x, c, h] = l.b; x = x > .57 ? clamp(x, .74, .96) : clamp(x, .2, .42); const m = l.main; return { ...l, b: [x, clamp(c, 0, .17), hue(h)], main: [x > .57 ? clamp(m[0], .34, x - .36) : clamp(m[0], x + .42, .92), clamp(m[1], .04, .23), hue(m[2])], round: clamp(Math.round(l.round), 0, 48), line: clamp(Math.round(l.line), 0, 10) } }
const turn = (c, d) => [c[0], Math.max(c[1], .05), c[2] + d], lighter = (c, d) => [c[0] + d, c[1], c[2]]
// Six that differ from the picked one in six different ways, so no two cards are the same idea.
const around = l => [
  { ...l, b: lighter(l.b, l.b[0] > .57 ? some(-.12, -.07) : some(.06, .12)), line: l.line + 1 },
  { ...l, b: turn(l.b, some(28, 60)), main: turn(l.main, some(10, 40)) },
  { ...l, b: turn(l.b, some(-60, -28)), round: l.round + some(6, 16) },
  { ...l, round: l.round > 20 ? some(0, 6) : some(26, 46), shade: (l.shade + 1) % 3, line: l.line + sign() * 3 },
  { ...l, main: turn(l.main, sign() * some(70, 150)), out: !l.out, plain: !l.plain, line: Math.max(3, l.line) },
  { ...l, b: [l.b[0] > .57 ? .3 : .88, l.b[1] * .8, l.b[2]], shade: (l.shade + 2) % 3 }
].map(tidy).sort(() => Math.random() - .5)
const vars = l => { const light = l.b[0] > .57, ink = [light ? .2 : .96, .03, l.b[2]], dark = [.17, .05, l.b[2]]; return { '--b': css(l.b), '--in': css(ink), '--ti': l.out ? css([.97, .03, 85]) : css(ink), '--ol': css(dark), '--ow': l.out ? '.1em' : '0em', '--mn': l.out ? css([Math.max(l.main[0], .7), l.main[1], l.main[2]]) : css(l.main), '--rd': l.round + 'px', '--bw': l.line + 'px', '--ff': l.plain ? '"Gabarito Variable",system-ui,sans-serif' : 'var(--big)', '--sh': ['0 0 0 transparent', '0 22px 50px oklch(.2 .05 280 / .38)', `12px 12px 0 ${css(dark)}`][l.shade], '--ss': ['0 0 0 transparent', '0 5px 12px oklch(.2 .05 280 / .38)', `4px 4px 0 ${css(dark)}`][l.shade] } }

export function toy(page, box, calm) {
  const cards = [...box.querySelectorAll('.lk')], line = box.querySelector('p'), undo = box.querySelector('.undo'), spill = page.querySelector('.spill'), first = line.textContent; let six
  const put = (e, l) => { for (const [k, v] of Object.entries(vars(l))) e.style.setProperty(k, v) }, bare = () => { for (const k in vars(START[0])) page.style.removeProperty(k); page.classList.remove('worn') }
  const deal = (looks, flip) => { six = looks; cards.forEach((e, i) => { if (!flip || calm) return put(e, looks[i]); e.animate({ transform: ['none', 'rotateY(90deg)'] }, { duration: 130, delay: i * 45, easing: 'ease-in', fill: 'both' }).finished.then(a => { put(e, looks[i]); a.cancel(); e.animate({ transform: ['rotateY(-90deg)', 'none'] }, { duration: 240, easing: 'cubic-bezier(.3,1.5,.5,1)' }) }, () => {}) }) }
  // the new colour runs out from where you tapped, over the old one
  const flood = (from, change) => { const r = from.getBoundingClientRect(), at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`; spill.getAnimations().forEach(a => a.cancel()); spill.style.background = getComputedStyle(page).backgroundColor; spill.style.setProperty('--at', at); change(); if (calm) { spill.style.background = 'none'; return }
    const old = spill.style.background; page.style.setProperty('--was', old); spill.style.background = 'var(--b)'; page.classList.add('spilling'); const a = spill.animate({ clipPath: [`circle(0 at ${at})`, `circle(150vmax at ${at})`] }, { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' }); a.finished.then(() => { page.classList.remove('spilling'); spill.style.background = 'none' }, () => {}) }
  cards.forEach((e, i) => e.addEventListener('click', () => { const l = six[i]; flood(e, () => { put(page, l); page.classList.add('worn') }); deal(around(l), true); line.textContent = 'Six more around that one.'; undo.hidden = false }))
  const reset = () => { bare(); page.classList.remove('spilling'); deal(START, false); line.textContent = first; undo.hidden = true }
  undo.addEventListener('click', () => { flood(undo, bare); deal(START, true); line.textContent = first; cards[0].focus({ preventScroll: true }); undo.hidden = true }); deal(START, false); return reset
}
