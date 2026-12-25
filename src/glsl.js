export const noise = /* glsl */`
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + 1.), f.x), f.y), f.z); }
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`

// Everything lives in a box. Fog exists only inside it, so its amount is the length of the ray that runs through the box.
export const air = /* glsl */`
uniform vec3 uEye, uSun, uFogLow, uFogHigh, uRoom, uGlow, uGlowAt; uniform float uFog, uBox, uTop, uGlowOn, uDeep, uOutside;
vec2 inBox(vec3 o, vec3 d) { vec3 k = 1. / (d + vec3(1e-5)), a = (vec3(-uBox, -.6, -uBox) - o) * k, b = (vec3(uBox, uTop, uBox) - o) * k, lo = min(a, b), hi = max(a, b); return vec2(max(max(lo.x, lo.y), max(lo.z, 0.)), min(hi.x, min(hi.y, hi.z))); }
vec3 haze(vec3 d) { return mix(uFogLow, uFogHigh, smoothstep(.0, .5, d.y)); }
vec3 inAir(vec3 c, vec3 p) { vec3 v = p - uEye; float far = length(v); vec3 d = v / far; vec2 k = inBox(uEye, d); float len = max(0., min(far, k.y) - k.x), f = 1. - exp(-pow(len * uFog, 1.6)); f = floor(f * 9. + .5) / 9.; return mix(c, mix(haze(d), vec3(.012, .009, .060), uDeep), f * (1. - uOutside * .55)); }`

export const painted = /* glsl */`
vec3 hex(int h) { return pow(vec3(float((h >> 16) & 255), float((h >> 8) & 255), float(h & 255)) / 255., vec3(2.2)); }
vec3 sky(vec3 d, float t) {   // flat bands of dusk, a paper sun with two rings, and cut-out clouds
  float az = atan(d.x, -d.z), el = d.y + (noise(vec3(az * 5., d.y * 3., 1.)) - .5) * .035; vec3 c = hex(0xffb08a);
  c = mix(c, hex(0xff8791), step(.045, el)); c = mix(c, hex(0xe5659f), step(.10, el)); c = mix(c, hex(0xa94fb4), step(.17, el)); c = mix(c, hex(0x6a42b3), step(.26, el)); c = mix(c, hex(0x40339c), step(.38, el)); c = mix(c, hex(0x2a2577), step(.55, el));
  float s = acos(clamp(dot(d, uSun), -1., 1.)); c = mix(c, c * 1.16 + .05, step(s, .235)); c = mix(c, c * 1.14 + .07, step(s, .165)); c = mix(c, hex(0xfff0c2), step(s, .098));
  vec2 q = vec2(az * 3.4 + t * .006, d.y * 15.); float n = fbm(vec3(q, 4.)) + .16 * noise(vec3(q * 5., 2.)), m = smoothstep(.34, .06, d.y) * smoothstep(-.005, .03, d.y); float k = n * (.75 + m * .32);
  c = mix(c, mix(hex(0x8f4bb5), hex(0xffc39c), smoothstep(.5, .0, s)), step(.605, k)); c = mix(c, mix(hex(0x6c3fa8), hex(0xffe0b5), smoothstep(.42, .0, s)), step(.665, k)); return c;
}`

export const shellVert = /* glsl */`
attribute vec3 aDir, aLocal; attribute vec4 aRnd; attribute vec2 aBand; attribute float aSize;
uniform mat4 uSpin; uniform vec3 uHole, uCentre; uniform float uKind, uHoleSize, uOpen, uAxis, uTime, uLift, uRadius;
varying vec3 vPos, vNor, vLocal, vDir, vObj; varying float vRnd, vMoved;
mat3 turn(vec3 a, float r) { float s = sin(r), c = cos(r), k = 1. - c; return mat3(a.x * a.x * k + c, a.x * a.y * k + a.z * s, a.x * a.z * k - a.y * s, a.x * a.y * k - a.z * s, a.y * a.y * k + c, a.y * a.z * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, a.z * a.z * k + c); }
void main() {
  mat3 S = mat3(uSpin);
  if (uKind > 1.5 && uKind < 2.5) { float a = aBand.x + uTime * aBand.y, goal = uAxis > 0. ? 0. : atan(uHole.x, uHole.z), k = max(uOpen, uAxis), t = clamp(k * 1.7 - aRnd.x * 0. - .7 * fract(aBand.x * 3.7), 0., 1.), d = mod(goal - a + 3.14159, 6.28318) - 3.14159; a += d * t * t * (3. - 2. * t); S = turn(vec3(0, 1, 0), a); }   // the lock: every ring turns until its gap is in line
  if (uKind > .5 && uKind < 1.5) { vec3 q0 = S * aDir; float az = atan(q0.x, q0.z), rel = mod(az - atan(uHole.x, uHole.z) + 3.14159, 6.28318) - 3.14159; S = turn(vec3(0, 1, 0), sign(rel) * uOpen * uHoleSize * (1. - abs(rel) / 3.14159) + sign(az) * uAxis * .52 * (1. - abs(az) / 3.14159)) * S; }
  vec3 dir = S * aDir, p = S * position, n = S * normal, mid = dir * uRadius, east = normalize(cross(vec3(0, 1, 0), dir)), north = cross(dir, east); vObj = position;
  float hole = uOpen * smoothstep(uHoleSize + .22, uHoleSize - .02, acos(clamp(dot(dir, uHole), -1., 1.))), back = uAxis * smoothstep(.50, .24, acos(clamp(dir.z, -1., 1.))), go = max(hole, back), lift = uLift * (aRnd.z - .3) + uLift * .12 * sin(uTime * .5 + aRnd.x * 6.3);
  vec3 away = back > hole ? vec3(0., 0., 1.) : uHole, side = dir - away * dot(dir, away); side = length(side) > .001 ? normalize(side) : east; mat3 r = mat3(1.); vec3 move = dir * lift, q = p - mid;
  if (uKind < .5) { float a = smoothstep(0., .45, go), b = smoothstep(.3, 1., go); move += dir * a * (.55 + aRnd.y * .8) + side * b * (1.5 + aSize * .75 + aRnd.w * .8); r = turn(normalize(cross(dir, side) + vec3(1e-4)), -b * (.35 + aRnd.x * .5)); }        // plates lift, then slide away
  else if (uKind < 1.5) { float wave = .16 + .14 * sin(uTime * .45 + atan(dir.x, dir.z) * 3.); r = turn(north, wave); go *= .0; }                                                                                         // blades turn like a blind
  else if (uKind < 2.5) { move += dir * uLift * .5 * (aRnd.w - .5); }
  else { float w = sin(length(dir - uHole) * 9. - uTime * 1.6); move += dir * (.05 * w * (1. - go)) - dir * go * .5; q *= 1. - go * .96; }                                                                                                                            // cells sink out of the way
  p = r * q + mid + move; n = r * n; vPos = p + uCentre; vNor = n; vLocal = aLocal; vDir = r * dir; vRnd = aRnd.x; vMoved = go; gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.);
}`

export const shellFrag = /* glsl */`
precision highp float; varying vec3 vPos, vNor, vLocal, vDir, vObj; varying float vRnd, vMoved; uniform vec3 uDark, uMid, uLit, uLeak; uniform float uTime, uClip, uLeakOn, uKind, uPx; ${noise} ${air}
void main() {
  if (vPos.y < uClip) discard; vec3 v = uEye - vPos; float far = length(v); v /= far; vec3 n = normalize(vNor), a = abs(vLocal); float flat_ = 1. - abs(dot(n, normalize(vDir))), side = step(.5, flat_), depth = clamp(.5 - vLocal.z * .5, 0., 1.);
  float sun = dot(n, normalize(uSun + vec3(-.55, .35, .95))) * .5 + .5; sun *= mix(1., .55, uDeep); vec3 g = uGlowAt - vPos; float gd = length(g), warm = max(dot(n, g / gd), 0.) * uGlowOn / (.35 + gd * gd * .55);
  float grain = noise(vObj * vec3(2.2, 14., 2.2)) * .5 + noise(vObj * vec3(6., 40., 6.)) * .5, near = smoothstep(5., 18., far), rough = mix(.03, .16, near), L = sun + (grain - .5) * rough + (vRnd - .5) * .22 - side * .28;
  vec3 c = mix(uDark, uMid, smoothstep(.44, .46, L)); c = mix(c, uLit, smoothstep(.86, .875, L) * (1. - side)); vec2 dp = gl_FragCoord.xy / uPx; dp = mat2(.707, -.707, .707, .707) * dp; float dots = length(fract(dp / 5.5) - .5); c = mix(c, mix(uDark, uMid, .45), step(dots, clamp((.46 - L) * -4. + .52, 0., .52)) * step(L, .45));
  c = mix(c, mix(uMid, uGlow, .72) , smoothstep(.17, .178, warm + (grain - .5) * .012)); c = mix(c, mix(uGlow, vec3(1., .86, .45), .45), smoothstep(.62, .635, warm + (grain - .5) * .02));
  float edge = step(.0, max(a.x, a.y) - .93) * (1. - side) * step(vLocal.z * sign(dot(n, vDir)), 2.); c = mix(c, c * 1.35 + .02, edge * step(.5, sun));
  float seam = side * (1. - vMoved * .6) * uLeakOn; c = mix(c, mix(uMid, uLeak, .42), seam * step(.42, depth)); c = mix(c, uLeak, seam * step(.72, depth));
  if (uKind > 2.5) { float bit = step(.80, fract(vRnd * 7.3 + floor(uTime * .5 + vRnd * 11.) * .37)); c = mix(c, uLeak * 1.05, bit * (1. - side) * step(max(a.x, a.y), .62)); }
  float line = smoothstep(150., 45., far); gl_FragColor = vec4(inAir(c, vPos), .06 + .9 * fract(vRnd * 57.3 + uKind * .27 + side * .43 + step(.5, abs(n.y)) * side * .17) * line);
}`

export const quadVert = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`

// The far background: fog from inside, and the bright room once the camera has left the box.
export const backFrag = /* glsl */`
precision highp float; varying vec2 vUv; uniform mat4 uInv; uniform float uOut, uTime; ${noise} ${air} ${painted}
void main() {
  vec4 f = uInv * vec4(vUv * 2. - 1., 1., 1.); vec3 d = normalize(f.xyz / f.w - uEye); vec3 c = uRoom; vec2 k = inBox(uEye, d);
  if (d.y < 0.) { float t = -uEye.y / d.y; vec3 p = uEye + d * t; vec2 g = mod(p.xz + 71., 142.) - 71., q = abs(g - vec2(9., -9.)) - uBox; float in_ = step(-5.5, floor((p.z + 71.) / 142.)) * step(p.z, 71.) * step(abs(p.x), 497.); c = mix(uRoom * .97, uRoom * vec3(.80, .76, .90), step(max(q.x, q.y), 0.) * in_); c = mix(c, uRoom, smoothstep(250., 900., t)); }
  if (k.y > k.x) c = mix(c, mix(sky(d, uTime), hex(0x1c1552), uDeep), mix(1., .80, uOut)); gl_FragColor = vec4(c, .0);
}`

export const flatVert = /* glsl */`varying vec3 vPos; varying vec2 vUv; void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.); vPos = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`
export const waterFrag = /* glsl */`
precision highp float; varying vec3 vPos; uniform sampler2D uMirror; uniform mat4 uMirrorVP; uniform float uTime; ${noise} ${air} ${painted}
void main() {
  vec3 v = uEye - vPos; float far = length(v); v /= far; float sway = (noise(vec3(vPos.x * .10, vPos.z * 1.05, uTime * .32)) - .5 + (noise(vec3(vPos.x * .3, vPos.z * 2.6, uTime * .5)) - .5) * .4) * (.03 + 1.5 / (10. + far));
  vec4 m = uMirrorVP * vec4(vPos.x, 0., vPos.z, 1.); vec2 u = m.xy / m.w * .5 + .5; vec3 r = texture2D(uMirror, clamp(u + vec2(sway * .5, sway * .12), .002, .998)).rgb; vec3 c = mix(r * vec3(.74, .66, .90), hex(0x3a2f8f), .22);
  vec2 q = vPos.xz * vec2(.16, 1.5) + vec2(uTime * .12, 0.); float dash = step(.80, noise(vec3(q.x + hash(vec3(floor(q.y), 1., 2.)) * 50., floor(q.y), 1.))) * step(abs(fract(q.y) - .5), .10); vec3 d = -v; float near = exp(-pow(abs(atan(d.x, -d.z) - atan(uSun.x, -uSun.z)) * 7., 2.)); c = mix(c, mix(hex(0xc58be0), hex(0xfff0c2), near), dash * (.30 + .7 * near));
  float ring = length(vPos.xz) - 8.2; c = mix(c, hex(0xffd9c2), step(abs(fract(ring * .42 - uTime * .22) - .5), .035) * step(0., ring) * step(ring, 7.5) * step(.35, noise(vPos * .8))); gl_FragColor = vec4(inAir(c, vPos), .0);
}`
export const wordFrag = /* glsl */`
precision highp float; varying vec3 vPos; varying vec2 vUv; uniform sampler2D uText; uniform vec3 uInk; uniform float uClip, uShow; ${air}
void main() { vec3 t = texture2D(uText, vUv).rgb; float a = max(t.r, t.g) * uShow; if (a < .01 || vPos.y < uClip) discard; vec3 c = mix(vec3(.018, .010, .055), uInk, t.r); gl_FragColor = vec4(inAir(c, vPos) * a, a); }`

export const glassFrag = /* glsl */`
precision highp float; varying vec3 vPos; varying vec2 vUv; uniform vec3 uFace; uniform float uOut; ${air}
void main() { vec2 q = (1. - abs(vUv * 2. - 1.)) * (uFace.y > .5 ? vec2(48.) : vec2(48., 22.)); float far = length(vPos - uEye), w = .16 + far * .0016, l = step(min(q.x, q.y), w); float s = (vPos.x + vPos.z * .6 + vPos.y * 1.3) * .035, shine = step(abs(fract(s) - .5), .055) + step(abs(fract(s) - .66), .018); float a = max(l, shine * .16) * uOut; gl_FragColor = vec4(mix(vec3(1.), vec3(.030, .018, .10), l) * a, a); }`
export const keyVert = /* glsl */`varying vec3 vPos, vNor; void main() { vec4 p = modelMatrix * vec4(position, 1.); vPos = p.xyz; vNor = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }`
export const keyFrag = /* glsl */`
precision highp float; varying vec3 vPos, vNor; uniform float uTime, uTaken; uniform vec3 uMetal; ${air}
void main() { vec3 n = normalize(vNor); float l = dot(n, normalize(vec3(-.5, .7, .4) + normalize(uEye - vPos) * .6)); vec3 c = mix(vec3(.62, .22, .03), vec3(1., .62, .08), step(.12, l)); c = mix(c, vec3(1., .93, .55), step(.86, l)); gl_FragColor = vec4(inAir(c, vPos), .5); }`
export const sparkVert = /* glsl */`attribute float aAge, aSeed; uniform float uPx, uGlowOn, uSmall; varying float vAge; void main() { vAge = aAge; vec4 p = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = uGlowOn * uPx * uSmall * (aAge < .05 ? 0. : mix(.05 + aSeed * .08, .02, aAge)) / -p.z; if (gl_PointSize < uPx * .0105) gl_PointSize = 0.; }`
export const sparkFrag = /* glsl */`precision highp float; varying float vAge; uniform vec3 uGlow; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = step(d, .8) * step(.001, 1. - vAge); vec3 c = mix(vec3(1., .90, .70), vec3(.93, .72, .62), step(.45, vAge)); gl_FragColor = vec4(c * a, a); }`

export const blurFrag = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uImg; uniform vec2 uStep; uniform float uCut; void main() { vec3 s = vec3(0); float w = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float k = (i == 0 ? 2. : 1.) * (j == 0 ? 2. : 1.); vec3 c = min(texture2D(uImg, vUv + vec2(i, j) * uStep).rgb, 30.); if (uCut > 0.) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut, uCut * 2.2, m); k /= 1. + m * .3; } s += c * k; w += k; } gl_FragColor = vec4(s / w, 1.); }`
export const gradeFrag = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D uImg, uB0, uB1, uB2, uB3; uniform float uSeed, uFlash, uBloom, uLine; uniform vec2 uRes;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
void main() {
  float u = uRes.y / 720.; vec2 px = gl_FragCoord.xy / u, boil = (vec2(soft(px * .035 + uSeed * 3.1), soft(px * .035 + 40. + uSeed * 1.7)) - .5) * 1.6; vec2 q = (gl_FragCoord.xy + boil * u) / uRes, o = (.62 + .55 * soft(px * .02)) * u / uRes;   // a hand never draws the same line twice
  float line = 0.; for (int i = 0; i < 2; i++) { vec2 r = o * (i == 0 ? .72 : 1.25); float a = texture2D(uImg, q + r * vec2(1, 1)).a, b = texture2D(uImg, q - r * vec2(1, 1)).a, e = texture2D(uImg, q + r * vec2(1, -1)).a, d = texture2D(uImg, q + r * vec2(-1, 1)).a; line += smoothstep(.012, .05, max(abs(a - b), abs(e - d))) * .5; } line *= uLine;
  vec3 c = texture2D(uImg, vUv).rgb; c = mix(c, vec3(.0085, .0045, .030), line); c += (texture2D(uB1, vUv).rgb * .5 + texture2D(uB2, vUv).rgb * .6 + texture2D(uB3, vUv).rgb * .6) * uBloom; c = mix(c, vec3(1., .93, .70), uFlash);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c *= .975 + .05 * soft(px * .9) ; vec2 v = vUv - .5; c *= 1. - dot(v, v) * .16; gl_FragColor = vec4(c, 1.);
}`

// The other boxes in the room. Each holds its own small world, worked out ray by ray inside one cube.
export const cubeVert = /* glsl */`attribute vec4 aAt; varying vec3 vPos; varying vec4 vAt; void main() { vAt = aAt; vPos = position + vec3(aAt.x, 0., aAt.z); gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.); }`
export const cubeFrag = /* glsl */`
precision highp float; varying vec3 vPos; varying vec4 vAt; uniform float uOut, uTime; ${noise} ${air} ${painted}
float ball(vec3 o, vec3 d) { o.y -= 6.4; float b = dot(o, d), c = dot(o, o) - 104., h = b * b - c; return h < 0. ? 1e5 : -b - sqrt(h); }
float plates(vec3 n) { vec2 q = vec2(atan(n.x, n.z) * 2.2 + vAt.w * 9., asin(clamp(n.y, -1., 1.)) * 3.), i = floor(q); q.x += hash(vec3(i.y, vAt.w, 1.)); vec2 f = abs(fract(q) - .5); return step(.46, max(f.x, f.y)); }
void main() {
  vec3 o = uEye - vec3(vAt.x, 0., vAt.z), d = normalize(vPos - uEye); vec2 k = inBox(o, d); if (k.y <= k.x) discard; int w = int(vAt.w * 5.); vec3 hi = w == 0 ? hex(0xffc27a) : w == 1 ? hex(0xff8791) : w == 2 ? hex(0xc58be0) : w == 3 ? hex(0x8fa7ff) : hex(0xffa6c4), lo = w == 0 ? hex(0xe8794f) : w == 1 ? hex(0xb9498f) : w == 2 ? hex(0x6a42b3) : w == 3 ? hex(0x3f4fc0) : hex(0x9a4fb8);
  float b = ball(o, d), t = d.y < 0. ? -o.y / d.y : 1e5; vec3 pb = o + d * k.y, c = mix(hi, lo, step(.5, pb.y / uTop)); float a = .55, end = k.y;
  if (t > k.x && t < end) { vec3 p = o + d * t, r = vec3(d.x, -d.y, d.z); end = t; a = .96; c = ball(p, r) < 1e4 ? mix(lo, hex(0x241c5a), .75) : mix(lo, hi, .25); }
  if (b > k.x && b < end) { vec3 p = o + d * b, n = normalize(p - vec3(0., 6.4, 0.)); a = 1.; c = mix(hex(0x241c5a), mix(hex(0x4a3aa0), lo, .3), step(.1, dot(n, normalize(vec3(-.5, .6, .6))))); c = mix(c, hex(0x120b30), plates(n)); if (dot(n, -d) < .24) c = hex(0x120b30); }
  vec3 m = vec3(uBox, uTop, uBox), pa = o + d * k.x, ea = abs(vec3(abs(pa.x), abs(pa.y - uTop * .5) + uTop * .5, abs(pa.z)) - m), eb = abs(vec3(abs(pb.x), abs(pb.y - uTop * .5) + uTop * .5, abs(pb.z)) - m); float wide = .18 + k.x * .0016;
  float la = step(max(min(ea.x, ea.y), min(max(ea.x, ea.y), ea.z)), wide), lb = step(max(min(eb.x, eb.y), min(max(eb.x, eb.y), eb.z)), wide) * step(end, k.y + .01) * step(k.y - .01, end); float l = max(la, lb * .55); c = mix(c, hex(0x2b1f66), l); a = max(a, l); a *= uOut; gl_FragColor = vec4(c * a, a);
}`

// The thieves. Flat drawings that always face you, drawn with a few circles and lines.
export const thiefVert = /* glsl */`
attribute vec4 aAt, aLook, aMood; attribute vec2 aExtra; uniform vec3 uRightV, uUpV; varying vec2 vP; varying vec4 vLook, vMood; varying vec2 vExtra; varying vec3 vPos;
void main() { vP = position.xy * 1.45; vLook = aLook; vMood = aMood; vExtra = aExtra; float s = sin(aExtra.x), c = cos(aExtra.x); vec2 q = vP * vec2(aMood.z, 1. / max(aMood.z, .4)); q = mat2(c, s, -s, c) * q; vPos = aAt.xyz + (uRightV * q.x + uUpV * q.y) * aAt.w; gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.); }`
export const thiefFrag = /* glsl */`
precision highp float; varying vec2 vP; varying vec4 vLook, vMood; varying vec2 vExtra; varying vec3 vPos; uniform float uStep, uClip; ${air}
#ifdef CARD
varying float vSide; uniform vec2 uRes; uniform float uWipe; float wipe() { float a = uRes.x / uRes.y; vec2 q = (gl_FragCoord.xy / uRes * 2. - 1.) * vec2(a, 1.); return q.x + q.y * .3 - mix(a + .4, -a - .4, uWipe); }
#endif
vec3 hex(int h) { return pow(vec3(float((h >> 16) & 255), float((h >> 8) & 255), float(h & 255)) / 255., vec3(2.2)); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); } float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float oval(vec2 p, vec2 r) { return (length(p / r) - 1.) * min(r.x, r.y); }
vec3 C; float A; void ink(float d, vec3 c, float w) { float e = fwidth(d) * .8 + 1e-4, o = 1. - smoothstep(-e, e, d - w), f = 1. - smoothstep(-e, e, d); C = mix(C, hex(0x140b2e), o); C = mix(C, c, f); A = max(A, o); }
void main() {
  // vLook: colour, look x, look y, blink. vMood: walk phase, kind of face, width, has key. vExtra: roll, grey
#ifdef CARD
  if ((wipe() > 0.) != (vSide > .5)) discard;
#endif
  if (vPos.y < uClip) discard; vec2 p = vP; C = vec3(0); A = 0.; float w = .052, walk = vMood.x, face = vMood.y, sway = sin(walk) * .06; int k = int(vLook.x + .5); vec3 body = k == 0 ? hex(0xff7a2f) : k == 1 ? hex(0xffd23f) : k == 2 ? hex(0xff7fb0) : hex(0x8ed8ff), shade = k == 0 ? hex(0xd94a1c) : k == 1 ? hex(0xe79a1f) : k == 2 ? hex(0xd34a8e) : hex(0x4f9be0);
  float lift = abs(sin(walk)) * .07; p.y -= lift;
  ink(seg(p, vec2(-.17, -.5), vec2(-.17 + sin(walk) * .16, -.86 - lift + max(0., cos(walk)) * .13)) - .055, hex(0x2a1c50), w); ink(seg(p, vec2(.17, -.5), vec2(.17 - sin(walk) * .16, -.86 - lift + max(0., -cos(walk)) * .13)) - .055, hex(0x2a1c50), w);
  if (vMood.w < .5 && face < 3.5) { vec2 s = p - vec2(-.62, .02 + sin(walk) * .03); ink(smin(length(s) - .27, seg(s, vec2(.12, .22), vec2(.2, .38)) - .07, .1), hex(0xe9d9b8), w); ink(seg(s, vec2(.05, .26), vec2(.24, .22)) - .022, hex(0x9c6b3c), .0); }   // the bag
  float b = length((p - vec2(0., -.12)) * vec2(1., .96)) - .53; b = smin(b, length(p - vec2(sway, .34)) - .30, .22); b = smin(b, length(p - vec2(.10 + sway * 2.2, .70)) - .10, .24); ink(b, body, w); C = mix(C, shade, step(b, 0.) * step(.0, dot(p, vec2(.75, -.55)) - .26)); C = mix(C, mix(body, vec3(1., .95, .8), .6), step(length((p - vec2(-.24, -.02)) * vec2(1.6, 1.)) - .10, 0.) * 0.);
  float m = max(abs(p.y - .17 + p.x * .03) - .155, b); float knot = min(seg(p, vec2(-.46, .17), vec2(-.72, .30 + sway)), seg(p, vec2(-.46, .17), vec2(-.70, .07 - sway))) - .045; ink(knot, hex(0x231545), .02); C = mix(C, hex(0x231545), step(m, 0.));   // the mask
  float open = mix(1., .08, vLook.w), big = face > 1.5 && face < 2.5 ? 1.25 : 1.; vec2 e1 = p - vec2(-.17, .17), e2 = p - vec2(.21, .17), er = vec2(.125, .15 * open) * big; vec2 lk = vLook.yz * vec2(.055, .06);
  if (face > .5 && face < 1.5) { float h1 = abs(length((e1 + vec2(0., .05)) * vec2(1., 1.1)) - .10) - .028, h2 = abs(length((e2 + vec2(0., .05)) * vec2(1., 1.1)) - .10) - .028; h1 = max(h1, -e1.y - .03); h2 = max(h2, -e2.y - .03); ink(h1, vec3(1.), 0.); ink(h2, vec3(1.), 0.); }   // happy
  else { ink(min(oval(e1, er), oval(e2, er)), vec3(1.), 0.); float pr = face > 1.5 && face < 2.5 ? .035 : .06; C = mix(C, hex(0x140b2e), step(min(length(e1 - lk), length(e2 - lk)) - pr, 0.) * step(min(oval(e1, er), oval(e2, er)), 0.)); }
  vec2 q = p - vec2(.03, -.16); if (face < .5) ink(seg(q, vec2(-.07, 0.), vec2(.07, .015)) - .016, hex(0x140b2e), 0.); else if (face < 1.5) { float s = max(length(q - vec2(0., .06)) - .15, q.y - .05); ink(s, hex(0x5a1230), .02); C = mix(C, hex(0xff8fa0), step(length(q - vec2(0., -.06)) - .06, 0.) * step(s, 0.)); } else if (face < 3.5) ink(oval(q - vec2(0., -.02), vec2(.06, .08)), hex(0x5a1230), .02); else ink(abs(length(q + vec2(0., .11)) - .10) - .016 + max(0., -q.y - .06) * 3., hex(0x140b2e), 0.);
  if (face > 2.5 && face < 3.5) { vec2 g = p - vec2(.02, .17); ink(min(abs(length(g - vec2(-.2, 0.)) - .185), abs(length(g - vec2(.2, 0.)) - .185)) - .026, hex(0x140b2e), 0.); vec2 n = p - vec2(.03, -.02); ink(oval(n, vec2(.10, .085)), hex(0xffb48a), .03); vec2 t = vec2(abs(n.x), n.y + .13 - abs(n.x) * .12); ink(max(oval(t - vec2(.13, 0.), vec2(.17, .075)), -.1), hex(0x3a2016), .02); }   // glasses, nose, moustache
  if (vMood.w > 1.5 && vMood.w < 2.5) { vec2 h = mat2(.97, .24, -.24, .97) * (p - vec2(.64, .16)); float d = max(abs(h.x), abs(h.y)) - .21; ink(d - .03, hex(0x5b41b5), w); C = mix(C, hex(0xff9d84), step(d, 0.) * step(.11, h.y)); C = mix(C, hex(0x3a2a86), step(d, 0.) * step(.12, h.x) * step(h.y, .11)); ink(min(seg(h, vec2(-.10, .10), vec2(-.02, .0)), min(seg(h, vec2(-.02, 0.), vec2(-.08, -.06)), seg(h, vec2(-.08, -.06), vec2(0., -.19)))) - .012, hex(0x140b2e), 0.); }
  if (vMood.w > 2.5 && vMood.w < 3.5) { vec2 h = mat2(.98, -.17, .17, .98) * (p - vec2(.68, .20)), g = abs(h) - vec2(.20, .27); float d = max(g.x, g.y); ink(d, hex(0xfff7e6), w); float row = abs(fract(h.y * 9.) - .5), i = floor(h.y * 9.); C = mix(C, i == 0. ? hex(0xff4d3d) : hex(0x9a8fc0), step(row, .17) * step(d, -.05) * step(h.x, i == 1. || i == -2. ? .04 : .13)); }
  if (vMood.w > 3.5) { vec2 h = p - vec2(.66, .08), g = abs(h) - vec2(.23, .19); float d = max(g.x, g.y); ink(min(oval(h - vec2(-.10, .27), vec2(.10, .07)), oval(h - vec2(.10, .27), vec2(.10, .07))), hex(0xffd23f), w); ink(d, hex(0xe5659f), w); C = mix(C, hex(0xffd23f), step(d, 0.) * step(min(abs(h.x), abs(h.y - .03)), .04)); }
  if (vMood.w > .5 && vMood.w < 1.5) { vec2 h = mat2(.94, .34, -.34, .94) * (p - vec2(.62, .30)); ink(abs(length(h - vec2(0., .26)) - .13) - .035, hex(0xffcf3f), .03); ink(min(seg(h, vec2(0., .13), vec2(0., -.30)), min(seg(h, vec2(0., -.28), vec2(.13, -.28)), seg(h, vec2(0., -.16), vec2(.10, -.16)))) - .032, hex(0xffcf3f), .03); }
  float hand = min(length(p - (vMood.w > .5 ? vec2(.58, .12) : vec2(.50, -.12 + sway))) , length(p - (face > 3.5 ? vec2(-.52, .22) : vec2(-.46, -.06 - sway)))) - .085; ink(hand, body, w);
  if (A < .01) discard; C = mix(C, vec3(dot(C, vec3(.3, .6, .1))) * vec3(.85, .95, 1.25) + .03, vExtra.y); gl_FragColor = vec4(inAir(C, vPos) * A, A);
}`

export const cardVert = thiefVert.replace('uniform vec3 uRightV, uUpV;', 'uniform vec2 uRes; uniform vec3 uEye; varying float vSide;').replace(/vPos = aAt[\s\S]*$/, 'vSide = aAt.z; vPos = uEye - vec3(0., 0., .01); gl_Position = vec4((aAt.x + q.x * aAt.w) * uRes.y / uRes.x, aAt.y + q.y * aAt.w, 0., 1.); }')
export const cardFrag = /* glsl */`
precision highp float; uniform vec2 uRes; uniform float uWipe, uPx, uTime; uniform vec4 uA, uB, uLa, uLb; uniform vec3 uSpot;
void main() {   // a police line-up: height lines on the wall and one lamp
  float asp = uRes.x / uRes.y; vec2 q = (gl_FragCoord.xy / uRes * 2. - 1.) * vec2(asp, 1.); bool next = q.x + q.y * .3 - mix(asp + .4, -asp - .4, uWipe) > 0.; vec4 base = next ? uB : uA; vec3 lamp = (next ? uLb : uLa).rgb; if (base.a < .5) discard;
  vec3 c = base.rgb; vec2 dp = mat2(.707, -.707, .707, .707) * (gl_FragCoord.xy / uPx); float d = length((q - uSpot.xy) * vec2(1., .94)) - uSpot.z, dots = length(fract(dp / 9.) - .5);
  float line = abs(fract(q.y * 3.5 + .25) - .5), wall = step(-.62, q.y); c = mix(c, c * .62, step(.468, line) * wall); c = mix(c, c * .72, step(q.y, -.62)); vec3 l = mix(lamp, lamp * .80, step(.468, line) * wall); l = mix(l, lamp * .74, step(q.y, -.62)); c = mix(c, l, step(d, 0.)); c = mix(c, mix(c, lamp, .55), step(0., d) * step(dots, .46 * smoothstep(.30, .0, d)));
  gl_FragColor = vec4(c, next ? .42 : .87);
}`

// A drawing from the page, standing in the scene. The bias lets it stand in front of a wall it touches.
export const castVert = /* glsl */`
uniform vec4 uAt, uFrame; uniform vec3 uTurn, uRightV, uUpV; varying vec2 vUv2; varying vec3 vPos;
void main() { vUv2 = uv; vec2 q = uFrame.xy + uv * uFrame.zw; q *= uTurn.yz; float s = sin(uTurn.x), c = cos(uTurn.x); q = mat2(c, s, -s, c) * q; vPos = uAt.xyz + (uRightV * q.x + uUpV * q.y) * uAt.w; gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.); gl_Position.z -= .2 * gl_Position.w * step(uAt.w, 5.); }`
export const castFrag = /* glsl */`
precision highp float; uniform sampler2D uPic; uniform float uClip; varying vec2 vUv2; varying vec3 vPos; ${air}
void main() { if (vPos.y < uClip) discard; vec4 c = texture2D(uPic, vUv2); if (c.a < .02) discard; gl_FragColor = vec4(inAir(pow(c.rgb / c.a, vec3(2.2)), vPos) * c.a, c.a); }`
