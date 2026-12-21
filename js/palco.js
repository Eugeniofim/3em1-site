// Palco 3D: um painel de lâminas triangulares. Cada lâmina tem três lados, um para cada artista. Peças de papel voam em volta.
import * as THREE from 'three';
import { COR, tela, peca, cartazes, roda, recorte, semente } from './colagem.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (x) => x * x * (3 - 2 * x), seg = (x, a, b) => clamp((x - a) / (b - a));
const VIRADAS = [[.13, .24], [.36, .47], [.59, .70], [.82, .93]];
export const estadoDe = (p) => VIRADAS.reduce((s, [a, b]) => s + seg(p, a, b), 0);
const TERCO = Math.PI * 2 / 3;
export function criarPalco(canvas, F, { reduzir = false, dpr = Math.min(devicePixelRatio || 1, 1.75) } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(dpr); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 100); const alto = innerHeight > innerWidth * 1.05;
  const PW = alto ? 3.5 : 7.2, PH = alto ? 4.9 : 4.3, N = alto ? 7 : 12, lw = PW / N, ap = lw / (2 * Math.sqrt(3));
  cena.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d0, 2.05)); const sol = new THREE.DirectionalLight(0xffffff, 1.75); sol.position.set(-4, 6, 9); sol.castShadow = true; sol.shadow.mapSize.set(alto ? 1024 : 2048, alto ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 26 }); sol.shadow.radius = 5; sol.shadow.bias = -.0006; cena.add(sol);
  const px = alto ? 1000 : 2048, C = cartazes(px, Math.round(px * PH / PW), F);
  const tx = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const T = Object.fromEntries(Object.entries(C).map(([k, c]) => [k, tx(c)])); Object.values(T).forEach((t) => r.initTexture(t));
  const mat = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: .95 })); mat[0].map = T.titulo; mat[1].map = T.lobo; mat[2].map = T.eugenio;
  const painel = new THREE.Group(); cena.add(painel); const lam = [];
  for (let i = 0; i < N; i++) { const g = new THREE.Group(); g.position.x = -PW / 2 + lw * (i + .5);
    for (let f = 0; f < 3; f++) { const geo = new THREE.PlaneGeometry(lw * .996, PH), uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / N); const m = new THREE.Mesh(geo, mat[f]); m.receiveShadow = m.castShadow = true; const h = new THREE.Group(); h.rotation.y = f * TERCO; m.position.z = ap; h.add(m); g.add(h); }
    painel.add(g); lam.push(g); }
  const mold = new THREE.MeshStandardMaterial({ color: COR.tinta, roughness: .8 }); [[0, PH / 2 + .07, PW + .28, .14], [0, -PH / 2 - .07, PW + .28, .14], [-PW / 2 - .07, 0, .14, PH + .28], [PW / 2 + .07, 0, .14, PH + .28]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), mold); m.position.set(x, y, .02); m.castShadow = true; painel.add(m); });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(PW + .24, PH + .24), new THREE.MeshStandardMaterial({ color: '#0c0b0a', side: THREE.DoubleSide })); fundo.position.z = -.35; fundo.castShadow = true; painel.add(fundo);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#dfe6e0', roughness: 1 })); parede.position.z = -1.1; parede.receiveShadow = true; cena.add(parede);
  const CORES = ['#e4e8e2', '#7fcdb4', '#ff9c2b', '#ff9fb2', '#e4e8e2'].map((c) => new THREE.Color(c));
  // peças: [forma, cor, estado em que aparece, x, y, z, tamanho, giro]
  const m = alto ? .52 : 1, P = [
    ['mao', COR.tinta, 0, -4.3, -1.5, 1.4, 1.5, .5], ['sol', COR.dende, 0, 4.2, 1.8, .9, 1.1, 0], ['tira', COR.noite, 0, -3.9, 2.1, .8, 1.5, -.4], ['rabeca', COR.mar, 0, 4.1, -1.3, 1.5, 1.9, .5], ['estrela', COR.sangue, 0, -1.2, 2.5, .9, .8, 0],
    ['rabeca', '#b0581f', 1, 3.95, .5, 1.5, 2.7, -.42], ['canoa', COR.tinta, 1, -3.5, -2.05, 1.7, 2.1, .06], ['peixe', COR.papel, 1, -4.2, 1.5, 1.2, 1.2, .2], ['folha', COR.mar, 1, 4.4, -2, 1.9, 2.1, .7], ['folha', '#0a3f3b', 1, -4.5, -.4, .7, 1.7, -.8], ['peixe', COR.sol, 1, .9, 2.55, 1.1, .8, -.15], ['adufo', COR.sol, 1, 2.6, -2.35, 1.3, .9, 0, 'adufo'],
    ['violao', COR.sangue, 2, -4, .2, 1.5, 2.7, .4], ['tambor', COR.tinta, 2, 4.1, -1.1, 1.6, 2.1, -.12, 'tambor'], ['sol', COR.papel, 2, 4, 1.7, 1, 1.7, 0, 'roda'], ['tambor', COR.mar, 2, 2.9, -2.1, 2, 1.2, .15, 'tambor'], ['tira', COR.tinta, 2, -1.1, 2.5, 1.2, 1.7, .1], ['sol', COR.noite, 2, -3.6, -2.1, 1.4, .8, 0, 'num'],
    ['mecha', COR.tinta, 3, 4, 1.3, 1.4, 2.4, .3], ['boca', COR.sangue, 3, 3.6, -1.9, 1.9, 1.9, -.12, 'boca'], ['mecha', '#a8381b', 3, -4.2, -.7, 1.3, 2.4, 1.6], ['estrela', COR.sol, 3, -3.7, 1.9, 1.1, 1.3, 0], ['mao', COR.papel, 3, -2.6, -2.3, 1.9, 1.5, -.3], ['tira', COR.noite, 3, 1.1, 2.5, 1.2, 1.5, -.1],
    ['rabeca', '#b0581f', 4, 4.3, .7, 1.4, 2.2, -.35], ['violao', COR.sangue, 4, -4.3, .5, 1.4, 2.2, .35], ['boca', COR.tinta, 4, 0, -2.5, 1.7, 1.3, .06, 'boca'], ['tambor', COR.dende, 4, -3.3, -2, 1.9, 1.4, .1, 'tambor'], ['ondinha', COR.mar, 4, 3.4, -2.2, 1.8, 1.9, 0], ['estrela', COR.sol, 4, 0, 2.6, .8, .9, 0] ];
  const EX = { adufo: (g, t) => { g.strokeStyle = COR.tinta; g.lineWidth = t * .03; g.beginPath(); g.arc(t / 2, t / 2, t * .33, 0, 7); g.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.fillStyle = COR.sangue; g.beginPath(); g.arc(t / 2 + Math.cos(a) * t * .37, t / 2 + Math.sin(a) * t * .37, t * .03, 0, 7); g.fill(); } }, roda: (g, t) => roda(g, t / 2, t / 2, t * .46, 0, { on: COR.sangue }),
    tambor: (g, t) => { g.strokeStyle = COR.papel; g.lineWidth = t * .014; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(t * (.28 + i * .055), t * (i % 2 ? .52 : .2)); g.stroke(); g.fillStyle = COR.papel; g.fillRect(t * .25, t * .09, t * .5, t * .045); }, boca: (g, t) => { g.fillStyle = COR.papel; g.beginPath(); g.ellipse(t / 2, t * .515, t * .33, t * .045, 0, 0, 7); g.fill(); }, num: (g, t) => { g.fillStyle = COR.sol; g.font = `${t * .5}px "Bowlby One"`; g.textAlign = 'center'; g.fillText('12', t / 2, t * .67); } };
  const cache = {}, rnd = semente(33), pecas = P.map(([f, cor, e, x, y, z, s, rot, ex]) => { const id = f + cor + (ex || ''); const map = cache[id] ||= tx(peca(f, cor, { extra: EX[ex] })); const geo = new THREE.PlaneGeometry(1, 1, 8, 1), pos = geo.attributes.position; for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.pow(pos.getX(k), 2) * .28); geo.computeVertexNormals();
    const ms = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, roughness: 1 })); ms.castShadow = true; const q = alto ? { x: Math.sign(x) * (1.05 + Math.abs(x) * .16), y: y * 1.12, s: s * .5 } : { x: x * .93, y, s: s * .95 }; ms.scale.setScalar(q.s); cena.add(ms); return { ms, e, ...q, z, rot, f: rnd() * 6.28, d: rnd() }; });
  let W = 0, H = 0; function medir(w = innerWidth, h = innerHeight) { W = w; H = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } medir();
  const lin = new THREE.Color(); let mx = 0, my = 0;
  function quadro(p, t, { rx = 0, ry = 0, dt = .016, bate = 0, duro = false } = {}) {
    const S = estadoDe(p); mat[0].map = S > 1.5 ? T.uyara : T.titulo; mat[1].map = S > 2.5 ? T.trio : T.lobo;
    const n = Math.min(3, Math.floor(S)), fr = S - n; lam.forEach((g, i) => { const a = (n % 2 ? N - 1 - i : i) / N * .55, l = sm(seg(fr, a, a + .45)); g.rotation.y = -(n + l) * TERCO; });
    const i0 = Math.min(3, n); lin.lerpColors(CORES[i0], CORES[i0 + 1], sm(fr)); parede.material.color.copy(lin); cena.background = lin;
    pecas.forEach((q) => { const k = clamp(1 - Math.abs(S - q.e) * 1.7), ent = sm(k), s = S < q.e ? -1 : 1; q.ms.visible = k > 0; if (!k) return; const osc = duro ? Math.floor(t * 6) / 6 : t, dir = Math.sign(q.x) || (s > 0 ? 1 : -1); q.ms.position.set(q.x + dir * (1 - ent) * 5.5, q.y + (1 - ent) * (s < 0 ? -3 : 3) * (q.d - .2) + (reduzir ? 0 : Math.sin(osc * .9 + q.f) * .07), q.z + (1 - ent) * 1.5); q.ms.rotation.set(Math.sin(osc * .7 + q.f) * .12, (1 - ent) * dir * 2.4 + Math.cos(osc * .6 + q.f) * .16, q.rot + (1 - ent) * 1.8 * dir + Math.sin(osc * .5 + q.f) * .05 + bate * .06); });
    const k = 1 - Math.exp(-6 * dt); mx = lerp(mx, rx, k); my = lerp(my, ry, k); const meio = Math.abs(fr - .5) * 2, perto = alto ? 0 : (1 - meio) * .8; const larg = PW + (alto ? .75 : 3.3), dist = Math.max(larg / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), (PH + (alto ? 1.2 : 1.35)) / (2 * Math.tan(cam.fov * Math.PI / 360)));
    const ang = (S - 2) * .05 + mx * .1; cam.position.set(Math.sin(ang) * dist, my * -.35 + .05, Math.cos(ang) * dist - perto - bate * .12); cam.lookAt(0, alto ? .1 : 0, 0); r.render(cena, cam); return S; }
  return { quadro, medir, cartazes: C, r };
}
