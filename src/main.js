import { world, CENTRE, BOX } from './world.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (t, a, b) => clamp((t - a) / (b - a)), ease = t => t * t * t * (t * (t * 6 - 15) + 10), out3 = t => 1 - Math.pow(1 - t, 3), mix = (a, b, k) => a + (b - a) * k
await Promise.all(['900 100px "Londrina Solid"', '600 20px "Gabarito Variable"', '650 20px "Gabarito Variable"'].map(f => document.fonts.load(f)))
const W = await world(document.querySelector('canvas')), { T } = W, V = (x, y, z) => new T.Vector3(x, y, z), ball = (az, el, r) => V(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r).add(CENTRE)
const face = '900 $px "Londrina Solid"', left = W.word('SO', 17, 15, face, 19, 0), right = W.word('RAJ', 24, 15, face, 19, 0); left.position.set(-20.4, 0, -9); right.position.set(22.2, 0, -9)   // the machine is the second O
// The way in. Each shell is entered through its own hole, and between two shells the path runs around the inner one.
const H3 = [.30, .02], H2 = [-1.35, .22], H1 = [-2.9, -.12], H0 = [-3.9, .1]
// Both paths share one clock, so the camera can never lose what it follows.
const track = (keys, still) => { const n = keys.length, at = i => keys[Math.min(n - 1, Math.max(0, i))], slope = i => { const a = at(i - 1), b = at(i + 1), m = b[1].clone().sub(a[1]).multiplyScalar(1 / Math.max(1e-6, b[0] - a[0])); if (still) for (const k of ['x', 'y', 'z']) if ((at(i)[1][k] - a[1][k]) * (b[1][k] - at(i)[1][k]) <= .5) m[k] = 0; return m }, M = keys.map((_, i) => slope(i)); return (u, out) => { let i = 0; while (i < n - 2 && keys[i + 1][0] <= u) i++; const [t0, p0] = keys[i], [t1, p1] = keys[i + 1], d = t1 - t0, x = clamp((u - t0) / d), y = x * x, z = y * x; return out.copy(p0).multiplyScalar(2 * z - 3 * y + 1).addScaledVector(M[i], (z - 2 * y + x) * d).addScaledVector(p1, 3 * y - 2 * z).addScaledVector(M[i + 1], (z - y) * d) } }
const way = track([[-.04, V(20, 15, 44)], [0, V(12, 11.5, 30)], [.05, V(9, 9, 25)], [.10, V(6.5, 8, 19)], [.16, ball(...H3, 13)], [.21, ball(...H3, 9.9)], [.25, ball(H3[0] - .15, .04, 8.1)], [.33, ball(-.55, .14, 7.8)], [.38, ball(H2[0] + .12, .2, 7.95)], [.43, ball(...H2, 7.5)], [.48, ball(...H2, 5.4)], [.52, ball(H2[0] - .32, .14, 5)], [.58, ball(-2.35, .02, 4.95)], [.63, ball(...H1, 5)], [.67, ball(...H1, 4.4)], [.71, ball(...H1, 3.2)], [.75, ball(H1[0] - .36, .08, 2.85)], [.80, ball(H0[0], .20, 2.85)], [.84, ball(H0[0], .16, 2.3)], [.88, ball(...H0, 1.45)], [.93, ball(H0[0] - .7, .3, .92)], [.97, ball(H0[0] - 1.7, .25, .5)], [1, ball(H0[0] - 2.4, .1, .24)]])
const eyes = track([[0, V(2.7, 3, 45.5)], [.05, V(2.8, 3.4, 39)], [.11, V(5.4, 6, 28.5)], [.17, ball(H3[0] + .02, .03, 16.5)], [.22, ball(...H3, 12)], [.26, ball(H3[0] + .03, .04, 9.5)], [.30, ball(.14, .10, 8.4)], [.36, ball(-.40, .24, 8.45)], [.42, ball(-.92, .28, 8.55)], [.47, ball(H2[0] + .07, .24, 7.7)], [.51, ball(...H2, 6.2)], [.55, ball(H2[0] - .15, .18, 5.35)], [.61, ball(-2.05, .12, 5.35)], [.66, ball(-2.58, -.02, 5.3)], [.71, ball(...H1, 4.6)], [.75, ball(...H1, 3.5)], [.79, ball(H1[0] - .24, -.06, 3.15)], [.84, ball(-3.62, .05, 3.1)], [.885, ball(...H0, 2.4)], [.93, ball(...H0, 1.72)], [1, ball(-4.05, .1, 1.62)]])
// The story, beat by beat: [name, how much scrolling it gets, film time from, film time to]
const STORY = [['name', 1.1, 0, .35], ['gang', 1, .35, 1.26], ['yellow', 1.1, 1.26, 1.28], ['pink', 1.1, 1.28, 1.30], ['blue', 1.1, 1.30, 1.32], ['orange', 1.1, 1.32, 1.34], ['in', .9, 1.34, 2.0], ['wall', .75, 2.0, 2.41], ['asta', 1.7, 2.41, 2.47], ['round', .8, 2.47, 3.0], ['blades', .8, 3.0, 3.56], ['rem', 1.7, 3.56, 3.72], ['on', .8, 3.72, 4.62], ['stop', .4, 4.62, 4.80], ['halt', 1.8, 4.80, 4.93], ['core', .8, 4.93, 5.7], ['key', .8, 5.7, 6.32], ['away', .5, 6.32, 6.8], ['run', .55, 6.8, 7.55], ['splat', .4, 7.55, 7.7], ['back', 1.1, 7.7, 9.5], ['airlock', 2, 9.5, 10]]
const START = {}; let sum = 0; for (const [n, len] of STORY) { START[n] = [sum, len]; sum += len } export const TOTAL = sum
const when_ = w => { const [n, k] = w.split('+'); return START[n][0] + START[n][1] * (k === undefined ? 0 : +k) }
const KNOT = [...STORY.map(([n, , t]) => [START[n][0], t]), [sum, 10]], SLOPE = KNOT.map((k, i) => { if (!i || i === KNOT.length - 1) return 0; const a = (k[1] - KNOT[i - 1][1]) / (k[0] - KNOT[i - 1][0]), b = (KNOT[i + 1][1] - k[1]) / (KNOT[i + 1][0] - k[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b) })
const beat = s => { s = clamp(s, 0, TOTAL - 1e-6); const i = STORY.findIndex(([n, len]) => s < START[n][0] + len), [s0, t0] = KNOT[i], [s1, t1] = KNOT[i + 1], h = s1 - s0, k = (s - s0) / h, y = k * k, z = y * k; return [STORY[i][0], k, t0 * (2 * z - 3 * y + 1) + SLOPE[i] * h * (z - 2 * y + k) + t1 * (3 * y - 2 * z) + SLOPE[i + 1] * h * (z - y)] }
// Where each thief gets caught, and when: [place, leaves the group, arrives, size]
const CAUGHT = [null, [ball(-.66, .10, 8.70), .235, .27, .60], [ball(-2.16, .10, 5.62), .448, .488, .50], [ball(-3.90, -.24, 2.95), .70, .75, .27]]
// The way out: x = how far back, y = how high, z = how far to the side
const out = track([[6.55, V(1.62, 0, 0)], [6.85, V(9, 0, 0)], [7.15, V(40, -.2, 0)], [7.38, V(54.2, -.8, 0)], [7.95, V(57, -.8, 1)], [8.45, V(104, 22, 16)], [9.0, V(186, 68, 54)], [9.5, V(222, 90, 74)], [10, V(226, 92, 76)]], true), way2 = V(0, 0, 0)
const at = V(0, 0, 0), aim = V(0, 0, 0), eye = V(0, 0, 0), tmp = V(0, 0, 0), spot = u => way(clamp(u, -.04), tmp)
export function moment(t, time) {
  const go = part(t, .6, 6.0), u = go, k = part(t, 6.55, 9.2), pull = k < 1 ? k : 1, taken = part(t, 6.05, 6.35), dive = part(u, .20, .30)
  W.time.value = time; const drift = Math.sin(time * .7) * .12
  // the intruder
  const lead = u; way(lead, at); W.spark.material.uniforms.uSmall.value = mix(1, .34, part(u, .14, .30)); if (u < .16) at.y += drift; W.air.uGlowAt.value.copy(at); W.air.uGlowOn.value = mix(1, 0, part(t, 6.3, 6.6)) * mix(1.25, .30, part(u, .2, .9)) * part(t, -.2, .25)
  const p = W.spark.geometry.attributes.position, step = .00034; for (let i = 0; i < p.count; i++) { if (i < 2) p.setXYZ(i, at.x, at.y, at.z); else { spot(lead - i * step); const s = i * .012 * mix(1, .22, part(u, .15, .5)), a = i * 2.4 + time * .6; p.setXYZ(i, tmp.x + Math.sin(a) * s * .16, tmp.y + Math.cos(a * 1.3) * s * .16 + (u < .16 ? drift * (1 - i / p.count) : 0), tmp.z + Math.sin(a * .7 + 2) * s * .16) } } p.needsUpdate = true
  // the gang: each one walks the same way in, a little behind the leader, until something catches it
  eyes(u, eye); if (t > 6.55) { out(t, way2); eye.set(way2.z, CENTRE.y + way2.y, way2.x) }
  const tt = time, G = W.thief, put = (i, pos, size, col, look, blink, walk, face, wide, key, roll, grey) => { G.at.setXYZW(i, pos.x, pos.y, pos.z, size); G.look.setXYZW(i, col, look[0], look[1], blink); G.mood.setXYZW(i, walk, face, wide, key); G.extra.setXY(i, roll, grey) }
  const blink = i => (tt * .37 + i * .29) % 1 < .045 ? 1 : 0, glance = i => [Math.sin(Math.floor(tt * .9 + i * 1.7) * 2.3), Math.sin(Math.floor(tt * .7 + i) * 1.3) * .5], lag = mix(.018, .005, part(u, .07, .15)), abreast = [0, -1.15, 1.2, mix(2.5, 1.15, ease(part(u, .47, .53)))], beside = V(0, 0, 0).subVectors(at, eye).cross(V(0, 1, 0)).normalize(), size0 = mix(1.15, .34, ease(part(u, .12, .26))) * mix(1, .62, ease(part(u, .74, .88)))
  for (let i = 0; i < 4; i++) { way(Math.max(-.04, u - lag * i), tmp); tmp.addScaledVector(beside, abreast[i] * size0 * part(u, .07, .15)); let size = size0, face = 0, key = [4, 2, 0, 3][i], wide = 1 + Math.sin(tt * 10 + i) * .04, roll = Math.sin(tt * 5 + i * 2) * .10, grey = 0, walk = tt * 10 + i * 1.6, look = glance(i), jolt = [[.29, .33], [.505, .53], [.765, .80]].some(([a, b]) => u > a && u < b), hop = Math.abs(Math.sin(tt * 5 + i * 1.9)) * .10, shut = blink(i)
    if (jolt) face = 2
    if (i) { const [spot, a, b, big] = CAUGHT[i], go = ease(part(u, a, b)), hit = part(u, b, b + .012); tmp.lerp(spot, go); size = mix(size, big, go); if (hit) { hop = 0; shut = 0 }
      if (i === 1) { if (go > .3) key = 0; roll = mix(roll, 1.5 * (1 - part(u, .275, .29)) + Math.sin(tt * 3) * .05, go); if (hit) { face = u > .305 ? 4 : 2; walk = 0 } }   // head first into the wall
      if (i === 2) { if (u > .29) face = 3; if (go > .5) roll = Math.sin(tt * 5) * .03; if (hit) walk = 0; if (u > .515) look = [0, .9] }   // the disguise
      if (i === 3 && hit) { face = 2; walk = t < 5 ? 1.2 + Math.sin(tt * 2.4) * .25 : 1.2; roll = Math.sin(tt * 2.4) * .09; wide = .96; look = [.8, .5]; hop = .14 * part(u, .775, .785) }   // found
      if (t > 6.3) size = 0; size *= part(tmp.distanceTo(eye), .55, 1.0) }
    else {
      if (t > 5.7) { face = 1; hop += Math.abs(Math.sin(tt * 8)) * .12; roll = Math.sin(tt * 8) * .16 }
      if (t > 6.32) { key = 1; const run = part(t, 6.95, 7.55), hit = part(t, 7.55, 7.585), slide = ease(part(t, 7.72, 8.35)), grow = ease(part(t, 8.0, 9.3)); size = mix(mix(.34, 1.62, run), 5.2, grow); tmp.set(mix(0, 11, ease(part(t, 8.1, 9.3))), mix(mix(CENTRE.y - .1, 5.35, run), size * .98, slide), mix(0, BOX - .35, run * run)); if (hit) { hop = 0; face = 2; look = [0, 0]; walk = 1.5; shut = 0; wide = mix(1, 1.42, hit) * mix(1, .70, slide); roll = .1 * (1 - slide); if (slide > .7) { face = 4; look = [Math.sin(tt * .9) * .4, .5]; walk = 0; shut = blink(0); wide = 1 } } }
    }
    tmp.y += hop * size; put(i, tmp, size, i, look, shut, walk, face, wide, key, roll, grey); if (i) spots[i].copy(tmp).y += size * (i === 1 ? .95 + .55 * part(u, .29, .315) : 1.12) }
  // and whoever catches them
  const jump = (n, i, a, b, from) => { const k = part(u, a, b), land = 1 + Math.sin(clamp((k - .72) / .28) * Math.PI) * .10, q = k < .72 ? k / .72 : 1, size = CAUGHT[i][3] * part(CAUGHT[i][0].distanceTo(eye), .4, .9); tmp.copy(CAUGHT[i][0]).addScaledVector(beside, from[0] * (1 - out3(q)) * CAUGHT[i][3]); tmp.y += from[1] * (1 - q * q) * CAUGHT[i][3] + (n === 'halt' ? .14 * CAUGHT[3][3] : 0); W.cast[n](tmp, k > 0 && u < [0, .40, .635, .90][i] ? size : 0, from[2] * (1 - q) + Math.sin(tt * 1.7 + i) * .012, n === 'asta' ? -land : land, 2 - land + Math.sin(tt * 2.2 + i) * .008) }
  jump('asta', 1, .275, .315, [-4.5, 1.2, 1.1]); jump('rem', 2, .49, .52, [0, 6, 0]); jump('halt', 3, .752, .78, [5, .4, .3])
  { const up = part(t, 8.75, 9.45), q = out3(up); tmp.set(BOX + 25, 0, BOX - 4); tmp.y = mix(-60, 27, q) + Math.sin(tt * 1.4) * .4; W.cast.airlock(tmp, t > 8.7 ? 31 : 0, Math.sin(tt * .8) * .01 + .05, 1, 1 + Math.sin(up * Math.PI) * .06) }
  G.others.forEach((o, n) => { const i = n + 4, r = o[3]; tmp.set(o[0] + (r - .5) * 40, 5, o[2] + BOX - .5); put(i, tmp, t > 7.2 ? 5.2 : 0, Math.floor(r * 3.99), [Math.sin(tt * .8 + r * 9), .4 * Math.sin(tt * .5 + r * 5)], (tt * .3 + r) % 1 < .05 ? 1 : 0, r > .7 ? tt * 9 : 0, r > .7 ? 2 : r > .45 ? 0 : 4, 1, 1, r > .7 ? Math.sin(tt * 9 + n) * .12 : 0, 0) })
  G.at.needsUpdate = G.look.needsUpdate = G.mood.needsUpdate = G.extra.needsUpdate = true
  const found = ease(part(u, .765, .79)) * (1 - ease(part(u, .815, .85))); W.air.uGlowAt.value.lerp(tmp.copy(CAUGHT[3][0]).addScaledVector(beside, -.1), found); W.air.uGlowOn.value *= 1 + found * .9; spots[4].copy(ball(-3.62, .52, 2.35))
  // the shells
  const spin = [[.012, 0], [-.03, .3], [.05, 1], [-.08, 2]], holes = [H3, H2, H1, H0], when = [[.12, .20], [.35, .44], [.58, .67], [.76, .84]], hold = 1 - part(t, 6.05, 6.3)
  W.rings.forEach((r, i) => { const [rate, off] = spin[i], a = part(u, when[i][0] - .16, when[i][0] - .02); r.u.uSpin.value.makeRotationY(off + rate * time * (1 - ease(a) * .0)); r.u.uHole.value.set(Math.sin(holes[i][0]) * Math.cos(holes[i][1]), Math.sin(holes[i][1]), Math.cos(holes[i][0]) * Math.cos(holes[i][1])); r.u.uOpen.value = ease(part(u, ...when[i])) * (1 - ease(part(k, .12, .4))); r.u.uAxis.value = ease(part(t, 6.15 + (3 - i) * .06, 6.7 + (3 - i) * .06)) * (1 - ease(part(t, 7.5, 8.3))); r.u.uLeakOn.value = [1.6, 1.1, .8, .9][i] * mix(1, .42, part(u, .2, .3)) })
  W.key.visible = t < 6.32; W.key.rotation.set(.12, time * .5 * hold + 1, .22); W.key.scale.setScalar(.66); W.key.material.uniforms.uTaken.value = taken * (1 - part(k, .2, .5))
  // only draw the shells that can be seen from here
  const leaving = t > 6.33, shut = t > 8.35; [leaving ? true : u < .60, leaving ? !shut : u > .10 && u < .82, leaving ? !shut : u > .24, leaving ? !shut : u > .50].forEach((on, i) => { W.rings[i].mesh.visible = on }); if (u < .70 || shut) W.key.visible = false
  W.see.inside = u > .31 && t < 6.6; W.see.still = u > .175 && t < 6.6
  // the camera: it follows the leader, and turns its head when somebody gets caught
  aim.lerpVectors(V(2.7, 6.6, 0), at, ease(part(u, 0, .16))); let fov = mix(38.4, 62, ease(part(u, .14, .30))); W.air.uDeep.value = ease(part(u, .20, .29)) * .93
  for (const [i, a, b, c, d, w] of [[1, .24, .29, .33, .40, .55], [2, .49, .54, .58, .64, .6], [3, .71, .76, .81, .86, .5]]) aim.lerp(CAUGHT[i][0], (innerWidth < innerHeight ? .92 : w) * ease(part(u, a, b)) * (1 - ease(part(u, c, d))))
  if (u >= .9) aim.lerp(CENTRE, ease(part(u, .9, 1)))
  if (t > 6.33) { if (t <= 6.55) { const b = ease(part(t, 6.33, 6.55)); eye.copy(ball(mix(-4.05 + Math.PI * 2, 0, b), .1 * (1 - b), 1.62)) } const z = part(t, 7.95, 9.5); aim.copy(CENTRE); aim.y += mix(0, -.8, ease(part(t, 6.9, 7.4))) + 6.8 * ease(z); aim.x -= 24 * ease(z); aim.z -= 34 * ease(z); fov = mix(mix(62, 40, ease(part(t, 6.8, 7.4))), 34, ease(z)); W.air.uDeep.value = .93 * (1 - ease(part(t, 6.68, 6.98))) }
  W.out.value = ease(part(eye.z, 47.4, 53)); W.grade.uniforms.uFlash.value = Math.max(0, 1 - Math.abs(t - 6.32) / .06) * .9; W.grade.uniforms.uSeed.value = (time * .55) % 97
  const sunk = ease(part(u, .09, .19)); left.position.y = right.position.y = -17 * sunk; left.visible = right.visible = sunk < .999
  const asp = innerWidth / innerHeight; if (asp < 1.6 && u < .3) fov = mix(Math.min(112, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 1.72 / asp) * 180 / Math.PI), fov, ease(part(u, .06, .2)))
  // a phone is tall, and the words sit at the bottom: look a little wider and keep the action in the upper half
  const tall = asp < 1 ? ease(part(u, .12, .24)) : 0, far = tall * ease(part(t, 8.2, 9.4)); fov = mix(fov, u < .9 ? 74 : fov, tall * (t > 6.33 ? 0 : 1)); if (far) { fov = mix(fov, 54, far); aim.x += 40 * far; aim.z += 34 * far }
  if (tall) W.cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .15 * tall, innerWidth, innerHeight); else if (W.cam.view) W.cam.clearViewOffset()
  W.cam.position.copy(eye); W.cam.fov = fov; W.draw(aim)
}
// The line-up. Each card stops the film, and the next one wipes over it.
const HEX = h => { const c = W.H(h); return new T.Vector4(c.x, c.y, c.z, 1) }, NONE = new T.Vector4(0, 0, 0, 0), CARDS = { yellow: [1, 2, HEX(0x33269a), HEX(0xff7f92)], pink: [2, 0, HEX(0x141c63), HEX(0x4f7dff)], blue: [3, 3, HEX(0x561a6b), HEX(0xff9a5e)], orange: [0, 4, HEX(0x1b2585), HEX(0x86dcff)] }, ORDER = ['yellow', 'pink', 'blue', 'orange']
function lineup(name, k, time) {
  const i = ORDER.indexOf(name), last = name === 'in' && k < .4; W.card.visible = i >= 0 || last; if (!W.card.visible) return
  const from = last ? 'orange' : ORDER[i - 1], to = last ? null : name, A = CARDS[from], B = CARDS[to], u = W.wall.material.uniforms, asp = innerWidth / innerHeight, tall = asp < 1, big = tall ? asp * .74 : Math.min(.80, asp * .46), x = tall ? 0 : asp * .47, y = tall ? .28 : -.06, tt = time, G = W.suspects
  W.wipe.value = ease(part(k, 0, last ? .4 : .26)); u.uA.value.copy(A ? A[2] : NONE); u.uB.value.copy(B ? B[2] : NONE); u.uLa.value.copy(A ? A[3] : NONE); u.uLb.value.copy(B ? B[3] : NONE); u.uSpot.value.set(x, y + .04, big * 1.12)
  for (const [n, C, side] of [[0, A, 0], [1, B, 1]]) { const here = side ? k : 1, go = out3(part(here, .05, .34)), who = C ? C[0] : 0, still = go > .98, trick = who === 2 && here > .56, hop = Math.abs(Math.sin(tt * 7)) * (still ? .015 : .07); G.at.setXYZW(n, mix(asp + big, x, go), y + hop + (trick ? .05 * (1 - part(here, .56, .62)) : 0), side, C ? big : 0); G.look.setXYZW(n, who, still ? Math.sin(Math.floor(tt * .8 + who) * 2.1) * .9 : -1, still ? .1 : 0, still && (tt * .4 + who * .3) % 1 < .05 ? 1 : 0); G.mood.setXYZW(n, still ? 0 : tt * 12, trick ? 3 : who === 0 && here > .56 ? 1 : 0, 1 + Math.sin(tt * 5) * .012, C ? C[1] : 0); G.extra.setXY(n, still ? Math.sin(tt * 2.2) * .02 : Math.sin(tt * 9) * .07, 0) }
  G.at.needsUpdate = G.look.needsUpdate = G.mood.needsUpdate = G.extra.needsUpdate = true
}
// One frame of the story, s = how far it has been scrolled.
export function show(s, time) {
  const [name, k, t] = beat(s); lineup(name, k, time); W.see.world = !(W.card.visible && name !== 'in' && (name !== 'yellow' || k > .27)); moment(t, time)
  for (const [e, a, b] of lines) { const on = s >= a && s < b, q = out3(Math.min(part(s, a, a + .10), 1 - part(s, b - .07, b))); e.style.visibility = on ? 'visible' : 'hidden'; if (on) { e.style.transform = `translateY(${(1 - q) * 24}px) scale(${.9 + .1 * q})`; const l = e.querySelector('.late'); if (l) { const j = out3(part(s, mix(a, Math.min(b, TOTAL), .40), mix(a, Math.min(b, TOTAL), .40) + .1)); l.style.visibility = j > 0 ? 'visible' : 'hidden'; l.style.transform = `translateY(${(1 - j) * 24}px) scale(${.9 + .1 * j})` } } else e.querySelector('.late')?.style.setProperty('visibility', 'hidden') }
  for (const [e, a, b, i] of bubbles) { tmp.copy(spots[i]).project(W.cam); const on = s > a && s < b && tmp.z < 1; e.style.visibility = on ? 'visible' : 'hidden'; if (on) { const x = clamp((tmp.x * .5 + .5) * innerWidth - e.w_ * (e.dataset.side ? .84 : .16), 14, innerWidth - e.w_ - 14), y = clamp((.5 - tmp.y * .5) * innerHeight - e.h_ - 14, 62, innerHeight - e.h_ - 14); e.style.transform = `translate(${x}px, ${y}px) scale(${.6 + part(s, a, a + .06) * .4})` } }
}
const spots = [0, 1, 2, 3, 4].map(() => V(0, 0, 0)), span = e => e.dataset.at.split(' ').map(when_), bubbles = [...document.querySelectorAll('[data-who]')].map(e => [e, ...span(e), +e.dataset.who]), lines = [...document.querySelectorAll('main [data-at]')].map(e => [e, ...span(e)])
const hug = e => { e.style.width = ''; for (let n = 0; n < 3; n++) { const r = document.createRange(); r.selectNodeContents(e); const c = getComputedStyle(e), k = e.getBoundingClientRect().width / e.offsetWidth || 1, w = Math.max(...[...r.getClientRects()].map(q => q.width)) / k; if (!(w > 0)) return; e.style.width = Math.ceil(w + 2 + parseFloat(c.paddingLeft) * 2 + parseFloat(c.borderLeftWidth) * 2) + 'px' } }
let sharp = 1.35
const fit = () => { const w = innerWidth, h = innerHeight; document.querySelectorAll('main p, [data-who]').forEach(hug); bubbles.forEach(([e]) => { e.w_ = e.offsetWidth; e.h_ = e.offsetHeight }); W.size(w, h, Math.min(devicePixelRatio || 1, sharp)) }; fit(); addEventListener('resize', fit)
// Seconds each part of the story takes, and where it waits for the next push.
const TAKES = { name: 2.6, gang: 4.6, yellow: 3, pink: 3, blue: 3, orange: 3, in: 4.6, wall: 3.6, asta: 5, round: 3.8, blades: 3.6, rem: 5, on: 4, stop: 1.6, halt: 5, core: 4.4, key: 2.6, away: 2, run: 1.7, splat: 1.6, back: 5, airlock: 5 }, STOPS = ['name+.5', 'gang+.8', 'yellow+.74', 'pink+.74', 'blue+.74', 'orange+.74', 'in+.8', 'asta+.62', 'rem+.62', 'halt+.62', 'core+.97', 'airlock+.7'].map(when_)
if (new URLSearchParams(location.search).has('still')) { window.still = (s, time) => { show(typeof s === 'string' ? when_(s) : s, time); return true }; window.story = { rings: W.rings.map(r => r.mesh.geometry.index.count / 3), STORY, TOTAL, TAKES, STOPS, START, when: when_ } }
else {
  // draw every kind of picture once before starting, so nothing has to be prepared in the middle of the film
  for (const at of ['orange+.1', 'in+.2', 'asta+.5', 'rem+.5', 'halt+.5', 'core+.9', 'away+.5', 'run+.9', 'airlock+.5', 'name+.1']) show(when_(at), 20)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, pace = s => { const n = beat(s)[0]; return START[n][1] / TAKES[n] }
  // how fast is this screen? count a few empty frames first
  const beatOf = await new Promise(r => { const g = []; let l = 0; const f = n => { if (l) g.push(n - l); l = n; g.length < 14 ? requestAnimationFrame(f) : r(g.sort((a, b) => a - b)[5]) }; requestAnimationFrame(f) }), tooSlow = Math.max(11, beatOf * 1.45)
  let i = 0, s = 0, v = 0, hurry = 1, last = performance.now(), slow = 0, seen = 0, crawl = 0, over = false, awake = true, drawn = -1; const start = last
  const go = now => {
    if (over) return; requestAnimationFrame(go); const real = now - last, dt = Math.min(.05, real / 1000); last = now; if (!awake || document.hidden) return
    if (calm) { s = STOPS[i]; if (drawn !== s) { show(s, 20); drawn = s } return }
    const left = STOPS[i] - s, want = left > .002 ? Math.min(pace(s) * hurry, left * 3.2 + .015) : 0; v += (want - v) * (1 - Math.exp(-dt * 5)); s = Math.min(STOPS[i], s + v * dt)   // speed changes softly, and it slows down before it waits
    show(s, (now - start) / 1000 + 20)
    crawl = real > 75 ? crawl + 1 : 0; if (crawl > 14) { over = true; return dispatchEvent(new Event('tooslow')) }   // no real graphics card: start.js plays the video instead
    if (real < 200) { seen++; if (real > tooSlow) slow++; if (seen === 60) { if (slow > 30 && sharp > .9) { sharp = Math.max(.9, sharp * .84); fit() } seen = slow = 0 } }   // too heavy for this screen: draw a little less sharp
  }; requestAnimationFrame(go)
  // what start.js uses: next() and back() say whether there was somewhere to go
  window.heist = { next() { const near = !i || STOPS[i] - s < .3; if (i >= STOPS.length - 1 && near) return false; if (near) { i = Math.min(STOPS.length - 1, i + 1); hurry = 1 } else hurry = 1.9; return true }, back() { return i > 0 ? i - 1 : -1 }, cut(n) { hurry = 1; i = n < 0 ? STOPS.length - 1 : n; s = STOPS[i]; v = 0 }, restart() { i = 0; s = 0; v = 0 }, get waiting() { return STOPS[i] - s < .02 }, get at() { return i }, set awake(x) { awake = x; last = performance.now() } }
}
