// The four shells. Each is cut into cells on a ball, and every cell becomes one solid block with soft edges.
import { BufferGeometry, BufferAttribute } from 'three'
const random = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }, PI = Math.PI
const CUT = {
  plates(rnd) {   // armour: big plates split at random, no two alike
    const out = [], split = (o0, o1, a0, a1, deep) => { const w = (o1 - o0) * Math.cos((a0 + a1) / 2), h = a1 - a0; if ((w > .62 || h > .62 || (deep < 3 && rnd() < .72)) && deep < 5 && Math.max(w, h) > .16) { const k = .34 + rnd() * .32; if (w > h * (.75 + rnd() * .6)) { const m = o0 + (o1 - o0) * k; split(o0, m, a0, a1, deep + 1); split(m, o1, a0, a1, deep + 1) } else { const m = a0 + (a1 - a0) * k; split(o0, o1, a0, m, deep + 1); split(o0, o1, m, a1, deep + 1) } } else out.push([o0, o1, a0, a1, 0]) }
    const rows = [-1.45, -1.05, -.62, -.12, .38, .86, 1.22, 1.5]; for (let i = 0; i < rows.length - 1; i++) { const n = Math.max(3, Math.round(9 * Math.cos((rows[i] + rows[i + 1]) / 2))), off = rnd() * 6; for (let j = 0; j < n; j++) split(off + j / n * 2 * PI, off + (j + 1) / n * 2 * PI, rows[i], rows[i + 1], 0) } return out
  },
  blades() { const out = []; for (const [a, b, n, o] of [[-1.42, -.80, 46, .3], [-.78, .80, 92, 0], [.82, 1.42, 46, .5]]) for (let j = 0; j < n; j++) out.push([(j + o) / n * 2 * PI, (j + 1 + o) / n * 2 * PI, a, b, 0]); return out },
  lock(rnd) { const out = [], n = 13; for (let i = 0; i < n; i++) { const a0 = -1.36 + 2.72 * i / n, a1 = -1.36 + 2.72 * (i + 1) / n, gap = .40, parts = 4 + (rnd() * 4 | 0), cuts = Array.from({ length: parts }, () => .5 + rnd()), sum = cuts.reduce((a, b) => a + b, 0); let o = gap; for (const c of cuts) { const w = (2 * PI - 2 * gap) * c / sum; out.push([o, o + w, a0, a1, i + 1]); o += w } } return out },   // every ring has one gap
  cells() { const out = [], n = 22; for (let i = 0; i < n; i++) { const a0 = -1.5 + 3 * i / n, a1 = -1.5 + 3 * (i + 1) / n, m = Math.max(4, Math.round(2 * PI * Math.cos((a0 + a1) / 2) / (3 / n))); for (let j = 0; j < m; j++) out.push([j / m * 2 * PI, (j + 1) / m * 2 * PI, a0, a1, 0]) } return out }
}
function block(w, h, d, r, nx, ny, fine) {   // a box with rounded edges and enough points to bend
  const line = (L, n) => { const a = fine ? [-L / 2, -L / 2 + r * .29, -L / 2 + r] : [-L / 2, -L / 2 + r]; for (let i = 1; i < n; i++) a.push(-L / 2 + r + (L - 2 * r) * i / n); fine ? a.push(L / 2 - r, L / 2 - r * .29, L / 2) : a.push(L / 2 - r, L / 2); return a }, X = line(w, nx), Y = line(h, ny), Z = line(d, 1), P = [], N = [], I = []
  const face = (A, B, put, flip) => { const at = P.length / 3; for (const b of B) for (const a of A) { const p = put(a, b), q = [Math.min(w / 2 - r, Math.max(-w / 2 + r, p[0])), Math.min(h / 2 - r, Math.max(-h / 2 + r, p[1])), Math.min(d / 2 - r, Math.max(-d / 2 + r, p[2]))], n = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], l = Math.hypot(...n) || 1; P.push(q[0] + n[0] / l * r, q[1] + n[1] / l * r, q[2] + n[2] / l * r); N.push(n[0] / l, n[1] / l, n[2] / l) } for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) { const a = at + j * A.length + i, b = a + 1, c = a + A.length, e = c + 1; flip ? I.push(a, c, b, b, c, e) : I.push(a, b, c, b, e, c) } }
  face(X, Y, (a, b) => [a, b, d / 2], false); face(X, Y, (a, b) => [a, b, -d / 2], true); face(X, Z, (a, b) => [a, h / 2, b], true); face(X, Z, (a, b) => [a, -h / 2, b], false); face(Y, Z, (a, b) => [w / 2, a, b], false); face(Y, Z, (a, b) => [-w / 2, a, b], true); return { P, N, I }
}
export function shell(kind, R, thick, gap, seed) {
  const rnd = random(seed), pos = [], nor = [], dir = [], loc = [], ran = [], siz = [], idx = [], band = [], hash = i => { const x = Math.sin(i * 12.99 + seed) * 43758.5; return x - Math.floor(x) }
  for (const [o0, o1, a0, a1, b] of CUT[kind](rnd)) {
    const lat = (a0 + a1) / 2, mid = (o0 + o1) / 2, cl = Math.cos(lat), w = (o1 - o0) * cl * R - gap, h = (a1 - a0) * R - gap; if (w < gap || h < gap) continue
    const r = Math.min(kind === 'blades' ? .035 : .055, w * .3, h * .3, thick * .3), g = block(w, h, thick, r, Math.max(1, Math.ceil(w / R / .09)), Math.max(1, Math.ceil(h / R / (kind === 'blades' ? .09 : .13))), false), at = pos.length / 3, q = [rnd(), rnd(), rnd(), rnd()], cd = [cl * Math.sin(mid), Math.sin(lat), cl * Math.cos(mid)], s = kind === 'blades' ? w * 2.2 : Math.max(w, h)
    for (let i = 0; i < g.P.length; i += 3) {
      const [px, py, pz] = [g.P[i], g.P[i + 1], g.P[i + 2]], a = lat + py / R, o = mid + px / (R * cl), rad = R - thick / 2 + pz, ca = Math.cos(a), sa = Math.sin(a), so = Math.sin(o), co = Math.cos(o), [nx, ny, nz] = [g.N[i], g.N[i + 1], g.N[i + 2]]
      pos.push(rad * ca * so, rad * sa, rad * ca * co); nor.push(nx * co - ny * sa * so + nz * ca * so, ny * ca + nz * sa, -nx * so - ny * sa * co + nz * ca * co); dir.push(...cd); loc.push(px / (w / 2), py / (h / 2), pz / (thick / 2)); ran.push(...q); siz.push(s); band.push(b ? hash(b) * 6.28 : 0, b ? (hash(b + 40) - .5) * .5 + (hash(b + 9) > .5 ? .12 : -.12) : 0)
    }
    for (const i of g.I) idx.push(i + at)
  }
  const G = new BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['aDir', dir, 3], ['aLocal', loc, 3], ['aRnd', ran, 4], ['aSize', siz, 1], ['aBand', band, 2]]) G.setAttribute(n, new BufferAttribute(new Float32Array(a), k)); G.setIndex(new BufferAttribute(new Uint32Array(idx), 1)); return G
}
