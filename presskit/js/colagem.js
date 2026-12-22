// Colagem de papel: formas recortadas, retícula e cartazes. Usada pelo palco 3D, pelas seções e pelo vídeo.
export const COR = { tinta: '#141311', papel: '#eef0ea', mar: '#0c5a56', menta: '#9fdcc3', sol: '#ffc400', dende: '#ff7a00', sangue: '#e0202b', rosa: '#ffb3c1', noite: '#22306b' };
export const semente = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
export const FONTE = { pesada: '"Bowlby One"', fat: '"Abril Fatface"', fina: '"Six Caps"', corpo: '"Familjen Grotesk"' };

// ---------- formas (caixa de 200 x 200, centro em 0,0) ----------
const espelho = (pts) => { // meia silhueta em curvas → forma inteira
  let d = `M${pts[0][0]},${pts[0][1]}`; for (let i = 1; i < pts.length; i++) d += pts[i].length === 6 ? `C${pts[i].join(',')}` : `L${pts[i].join(',')}`;
  const seg = []; let ant = pts[0];
  for (let i = 1; i < pts.length; i++) { const q = pts[i]; if (q.length === 6) { seg.push(`C${-q[2]},${q[3]},${-q[0]},${q[1]},${-ant.at(-2)},${ant.at(-1)}`); } else seg.push(`L${-ant.at(-2)},${ant.at(-1)}`); ant = q; }
  return d + `L${-ant.at(-2)},${ant.at(-1)}` + seg.reverse().join('') + 'Z';
};
const circ = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0Z`;
const ondaPath = (n, h, base) => { let d = `M-100,${base}`; const w = 200 / n; for (let i = 0; i < n; i++) d += `q${w * .25},${-h} ${w * .5},0q${w * .25},${h * .55} ${w * .5},0`; return d + 'L100,100L-100,100Z'; };
export const FORMA = {
  rabeca: espelho([[0, -98], [9, -98, 11, -90, 7, -84], [6, -20], [22, -24, 34, -10, 32, 8], [30, 20, 21, 22, 21, 32], [21, 42, 38, 46, 38, 66], [38, 88, 18, 97, 0, 97]]),
  violao: espelho([[0, -99], [10, -99], [10, -78], [5, -76], [5, -14], [26, -22, 40, -6, 36, 14], [33, 28, 27, 30, 32, 42], [52, 56, 50, 97, 0, 98]]),
  tambor: espelho([[0, -92], [44, -92], [47, -70], [50, -20, 40, 40, 22, 94], [0, 94]]),
  adufo: circ(0, 0, 92), sol: circ(0, 0, 96),
  peixe: 'M-98,2C-60,-52 20,-52 58,-6L98,-42C88,-14 88,18 98,44L58,8C20,54 -60,54 -98,2Z',
  folha: 'M0,98C-6,60 -8,40 -70,50C-40,30 -30,24 -10,26C-14,4 -30,0 -84,-6C-46,-20 -28,-16 -10,-4C-14,-30 -30,-44 -62,-64C-26,-60 -14,-50 -4,-34C-6,-60 -4,-76 0,-98C6,-76 8,-60 6,-34C18,-52 32,-60 64,-62C34,-44 20,-30 12,-4C30,-18 48,-20 86,-4C36,2 20,6 12,26C32,24 42,30 72,52C14,40 10,60 6,98Z',
  onda: ondaPath(4, 46, -20), ondinha: ondaPath(6, 26, 40),
  boca: 'M-98,-4C-70,-34 -40,-52 -20,-40C-10,-34 -4,-28 0,-28C4,-28 10,-34 20,-40C40,-52 70,-34 98,-4C70,38 34,56 0,56C-34,56 -70,38 -98,-4Z',
  mecha: 'M-96,60C-60,-70 -20,-80 4,-20C22,26 40,30 96,-70C84,20 46,92 6,56C-20,30 -30,0 -46,20C-62,42 -70,66 -96,60Z',
  estrela: (() => { let d = ''; for (let i = 0; i < 22; i++) { const r = i % 2 ? 52 : 98, a = i / 22 * 6.2832; d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; } return d + 'Z'; })(),
  canoa: 'M-100,-18C-60,6 60,6 100,-18C84,34 40,44 0,44C-40,44 -84,34 -100,-18Z',
  mao: 'M-30,98L-34,30C-52,14 -74,0 -80,-16C-76,-28 -62,-24 -36,-2L-40,-66C-38,-80 -24,-80 -21,-66L-14,-22L-12,-88C-8,-101 6,-100 8,-88L10,-22L20,-80C26,-92 39,-88 38,-74L32,-12L48,-52C56,-62 68,-56 64,-42C56,-6 48,20 38,40L36,98Z',
  tira: 'M-100,-24L96,-32L100,26L-94,32Z',
};

// desenha uma forma como papel cortado: sombra, borda branca torta e grão
export function recorte(ctx, forma, { x = 0, y = 0, s = 1, sx = 1, rot = 0, cor = COR.tinta, borda = 0, sombra = 0 } = {}) {
  const p = new Path2D(typeof forma === 'string' && FORMA[forma] ? FORMA[forma] : forma);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s);
  if (sombra) { ctx.shadowColor = 'rgba(10,8,6,.38)'; ctx.shadowBlur = sombra * 1.4; ctx.shadowOffsetX = sombra * .5; ctx.shadowOffsetY = sombra; }
  if (borda) { ctx.lineJoin = 'round'; ctx.lineWidth = borda * 2 / s; ctx.strokeStyle = COR.papel; ctx.stroke(p); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = cor; ctx.fill(p); ctx.restore();
}
export function grao(ctx, w, h, f = .1, s = 7) {
  const n = tela(256, 256), g = n.getContext('2d'), d = g.createImageData(256, 256), r = semente(s);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); ctx.save(); ctx.globalAlpha = f; ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = ctx.createPattern(n, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
}
// foto recortada → impressão em retícula, com o rosto legível
export function reticula(img, alt, { tinta = COR.tinta, luz = '#fff', passo = 6, forca = .55, gama = .8 } = {}) {
  const esc = alt / img.height, w = Math.round(img.width * esc), h = Math.round(alt), c = tela(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), a = d.data, L = new Float32Array(w * h);
  const hex = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), T = hex(tinta), Z = hex(luz.length === 4 ? '#' + [...luz.slice(1)].map((q) => q + q).join('') : luz);
  const his = new Uint32Array(256); let tot = 0;
  for (let i = 0; i < L.length; i++) { const v = (a[i * 4] * .3 + a[i * 4 + 1] * .59 + a[i * 4 + 2] * .11) | 0; L[i] = v; if (a[i * 4 + 3] > 128) { his[v]++; tot++; } }
  let lo = 0, hi = 255, s = 0; for (let i = 0; i < 256; i++) { s += his[i]; if (s < tot * .04) lo = i; if (s < tot * .97) hi = i; }
  const cs = Math.cos(.785), sn = Math.sin(.785);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v = Math.min(1, Math.max(0, (L[i] - lo) / Math.max(1, hi - lo))); v = Math.pow(v, gama);
    const u = (x * cs + y * sn) / passo, q = (-x * sn + y * cs) / passo, p = .5 + .25 * (Math.cos(u * 6.2832) + Math.cos(q * 6.2832));
    const ht = Math.min(1, Math.max(0, (v - (1 - p)) * 5 + .5)), k = v * (1 - forca) + ht * forca;
    for (let j = 0; j < 3; j++) a[i * 4 + j] = T[j] + (Z[j] - T[j]) * k;
  }
  g.putImageData(d, 0, 0); return c;
}
// contorno de papel branco em volta da foto
export function comBorda(c, b) {
  const o = tela(c.width + b * 2, c.height + b * 2), g = o.getContext('2d'), m = tela(c.width, c.height), k = m.getContext('2d');
  k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = COR.papel; k.fillRect(0, 0, m.width, m.height);
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, r = b * (.82 + .18 * Math.sin(i * 5.3)); g.drawImage(m, b + Math.cos(a) * r, b + Math.sin(a) * r); }
  g.drawImage(c, b, b); return o;
}
export function letras(ctx, txt, x, y, px, { cores = [COR.tinta], fundo = null, sem = 3, fontes = [FONTE.pesada, FONTE.fat], giro = .09, max = 1e9 } = {}) {
  const r = semente(sem * 991 + 7); const med = [...txt].map((ch, i) => { const f = fontes[Math.floor(r() * fontes.length)], t = px * (.88 + r() * .24); ctx.font = `${t}px ${f}`; return { ch, f, t, w: ch === ' ' ? px * .3 : ctx.measureText(ch).width, a: (r() - .5) * giro * 2, dy: (r() - .5) * px * .08, c: cores[i % cores.length], b: fundo && fundo[i % fundo.length] }; });
  const tot = med.reduce((s, m) => s + m.w + px * .05, 0), k = Math.min(1, max / tot); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); let cx = 0;
  med.forEach((m) => { ctx.save(); ctx.translate(cx + m.w / 2, m.dy); ctx.rotate(m.a); ctx.font = `${m.t}px ${m.f}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (m.b && m.ch !== ' ') { ctx.fillStyle = m.b; ctx.fillRect(-m.w / 2 - px * .05, -m.t * .86, m.w + px * .1, m.t * 1.02); } ctx.fillStyle = m.c; ctx.fillText(m.ch, 0, 0); ctx.restore(); cx += m.w + px * .05; });
  ctx.restore(); return tot * k;
}
// roda de 16 passos com um toque de tambor marcado
export function roda(ctx, x, y, R, rot, { cor = COR.tinta, on = COR.sangue, passos = [0, 3, 6, 7, 10, 12, 14], n = 16, ativo = -1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = cor; ctx.lineWidth = R * .035; ctx.beginPath(); ctx.arc(0, 0, R * .78, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * .4, 0, 7); ctx.stroke();
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 - 1.5708, f = passos.includes(i), r = f ? R * (i === ativo ? .19 : .135) : R * .045; ctx.fillStyle = f ? on : cor; ctx.beginPath(); ctx.arc(Math.cos(a) * R * .78, Math.sin(a) * R * .78, r, 0, 7); ctx.fill(); } ctx.restore();
}
const foto = (ctx, c, cx, base, sombra = 18) => { ctx.save(); ctx.shadowColor = 'rgba(8,6,4,.42)'; ctx.shadowBlur = sombra * 1.6; ctx.shadowOffsetX = sombra * .6; ctx.shadowOffsetY = sombra * .5; ctx.drawImage(c, cx - c.width / 2, base - c.height); ctx.restore(); };

// ---------- cartazes ----------
export function cartazes(W, H, F) {
  const u = Math.min(W, H) / 1000, alto = H > W, novo = (cor) => { const c = tela(W, H), g = c.getContext('2d'); g.fillStyle = cor; g.fillRect(0, 0, W, H); return [c, g]; };
  const R = {}, caber = (img, h, w) => Math.min(h, w * img.height / img.width);
  const pronta = (k, h, o, w = W) => comBorda(reticula(F[k], caber(F[k], h, w), { passo: 6.2 * u, ...o }), 9 * u);
  { // título
    const [c, g] = novo(COR.papel);
    const cel = alto ? [[W / 2, H / 6], [W / 2, H / 2], [W / 2, H * 5 / 6]] : [[W / 6, H / 2], [W / 2, H / 2], [W * 5 / 6, H / 2]], cw = alto ? W : W / 3, ch = alto ? H / 3 : H, k = Math.min(cw, ch);
    [COR.mar, COR.sangue, COR.sol].forEach((cor, i) => { const [x, y] = cel[i]; g.save(); g.beginPath(); g.rect(x - cw / 2 - 1, y - ch / 2, cw + 2, ch + 1); g.clip(); g.fillStyle = cor; g.fillRect(x - cw, y - ch, cw * 2, ch * 2);
      if (!i) recorte(g, 'onda', { x, y: y + ch * .3, s: cw * .0056, cor: COR.menta }); if (i === 1) recorte(g, 'estrela', { x, y: y - ch * .1, s: k * .0068, cor: COR.rosa }); if (i === 2) roda(g, x, y - ch * .04, k * .6, .2, { on: COR.dende }); g.restore(); });
    const px = alto ? ch * .84 : H * .62; ['3', 'em', '1'].forEach((t, i) => { const q = i === 1 ? px * (alto ? .62 : .5) : px, [x, y] = cel[i]; g.save(); g.translate(x + (alto ? [-.13, .06, .16][i] * W : 0), y + q * .36); g.rotate([-.06, .05, .07][i]); g.font = `${q}px ${i === 1 ? FONTE.fat : FONTE.pesada}`; g.textAlign = 'center'; const w = g.measureText(t).width; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 20 * u; g.shadowOffsetY = 10 * u; g.fillStyle = i === 1 ? COR.tinta : COR.papel; g.fillRect(-w / 2 - 26 * u, -q * .9, w + 52 * u, q * 1.05); g.shadowColor = 'transparent'; g.fillStyle = i === 1 ? COR.papel : COR.tinta; g.fillText(t, 0, 0); g.restore(); });
    grao(g, W, H, .16); R.titulo = c;
  }
  { // Lobo: mar, mangue, rabeca
    const [c, g] = novo(COR.mar); const x = alto ? W * .52 : W * .7;
    recorte(g, 'sol', { x: x - 40 * u, y: H * .4, s: u * 4.1, cor: COR.menta }); letras(g, 'LOBO', alto ? W * .04 : W * .035, alto ? H * .24 : H * .42, alto ? W * .4 : H * .42, { cores: [COR.papel], sem: 4, giro: .05, max: W * (alto ? .92 : .47) });
    recorte(g, 'folha', { x: W * .93, y: H * .3, s: u * 2.9, rot: .4, cor: '#063c3a', sombra: 8 }); recorte(g, 'folha', { x: W * .06, y: H * .78, s: u * 3, rot: -.5, cor: '#063c3a', sombra: 8 });
    foto(g, pronta('lobo', H * .93, { tinta: '#08211f', luz: '#eefcf4', gama: .6 }, W * (alto ? 1.02 : .8)), x, H * 1.02);
    [['#1d8178', .8, 3], ['#5fbfa6', .87, 4], [COR.papel, .95, 5]].forEach(([cor, y, s], i) => { let d = `M0,${H * y}`; const n = s + 2, w = W / n; for (let k = 0; k < n; k++) d += `q${w * .25},${-H * .075} ${w * .5},0q${w * .25},${H * .04} ${w * .5},0`; g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14 * u; g.shadowOffsetY = -5 * u; g.fillStyle = cor; g.fill(new Path2D(d + `L${W},${H + 9}L0,${H + 9}Z`)); g.restore(); });
    recorte(g, 'peixe', { x: W * .24, y: H * .84, s: u * .95, rot: -.12, cor: COR.dende, borda: 5 * u, sombra: 8 }); grao(g, W, H, .18); R.lobo = c;
  }
  { // Eugênio: tambor, roda, doze sons
    const [c, g] = novo(COR.sol); const x = alto ? W * .5 : W * .66; roda(g, x + 10 * u, H * .42, 520 * u, .3, { cor: COR.tinta, on: COR.dende }); recorte(g, 'sol', { x: x + 10 * u, y: H * .42, s: 2.6 * u, cor: COR.sangue });
    letras(g, 'FIM', alto ? W * .05 : W * .035, alto ? H * .25 : H * .46, alto ? W * .46 : H * .5, { cores: [COR.tinta], sem: 9, giro: .06, max: W * (alto ? .9 : .43) });
    const ser = [0, 11, 3, 4, 8, 7, 9, 5, 6, 1, 2, 10]; g.strokeStyle = COR.tinta; g.lineWidth = 5 * u; g.beginPath(); ser.forEach((n, i) => g[i ? 'lineTo' : 'moveTo'](W * (.05 + i * .082), H * (.93 - n * .017))); g.stroke();
    ser.forEach((n, i) => { const px = W * (.05 + i * .082), py = H * (.93 - n * .017); g.fillStyle = i % 3 ? COR.tinta : COR.sangue; g.beginPath(); g.arc(px, py, 21 * u, 0, 7); g.fill(); g.fillStyle = COR.papel; g.font = `${20 * u}px ${FONTE.pesada}`; g.textAlign = 'center'; g.fillText(n, px, py + 7 * u); });
    foto(g, pronta('eugenio', H * .95, { tinta: '#17120a', luz: '#fffaf0' }, W * .92), x, H * 1.01);
    recorte(g, 'tambor', { x: W * .93, y: H * .62, s: 1.9 * u, rot: .1, cor: COR.dende, borda: 6 * u, sombra: 12 }); grao(g, W, H, .16); R.eugenio = c;
  }
  { // Uyara: cortina, boca, palavra
    const [c, g] = novo(COR.sangue); const x = alto ? W * .5 : W * .72; const n = alto ? 7 : 12; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#c4141f' : COR.sangue; const w = W / n; g.fill(new Path2D(`M${i * w},0h${w}c${w * .3},${H * .3} ${-w * .3},${H * .6} 0,${H}h${-w}c${w * .3},${-H * .4} ${-w * .3},${-H * .7} 0,${-H}Z`)); }
    recorte(g, 'estrela', { x, y: H * .42, s: 5 * u, rot: .1, cor: COR.rosa, sombra: 14 }); letras(g, 'UYARA', alto ? W * .04 : W * .03, alto ? H * .22 : H * .4, alto ? W * .34 : H * .38, { cores: [COR.papel, COR.papel, COR.tinta], sem: 6, giro: .07, max: W * (alto ? .92 : .55) });
    foto(g, pronta('uyara', H * .92, { tinta: '#1a0709', luz: '#fff1ef' }, W * .95), x, H * 1.01);
    recorte(g, 'boca', { x: W * .16, y: H * .8, s: 1.5 * u, rot: -.1, cor: COR.tinta, borda: 7 * u, sombra: 12 }); g.fillStyle = COR.papel; g.fillRect(W * .16 - 90 * u, H * .8 - 2 * u, 180 * u, 7 * u); grao(g, W, H, .16); R.uyara = c;
  }
  { // os três, na posição do palco
    const [c, g] = novo(COR.papel); const col = [[COR.sol, 'eugenio', '#17120a'], [COR.sangue, 'uyara', '#1a0709'], [COR.mar, 'lobo', '#08211f']];
    if (alto) { g.fillStyle = COR.sangue; g.fillRect(0, 0, W, H * .42); g.fillStyle = COR.sol; g.fillRect(0, H * .42, W * .5, H); g.fillStyle = COR.mar; g.fillRect(W * .5, H * .42, W * .5, H); } else col.forEach(([k], i) => { g.fillStyle = k; g.fillRect(W * i / 3, 0, W / 3 + 1, H); });
    recorte(g, 'estrela', { x: W * .5, y: H * (alto ? .2 : .36), s: (alto ? 3.2 : 3.9) * u, cor: COR.rosa }); roda(g, W * (alto ? .22 : .16), H * (alto ? .6 : .34), (alto ? 230 : 300) * u, .4, { on: COR.dende }); recorte(g, 'sol', { x: W * (alto ? .78 : .84), y: H * (alto ? .6 : .36), s: (alto ? 2.2 : 2.7) * u, cor: COR.menta });
    const lar = alto ? [[.25, 1, .55, .56], [.5, .6, .56, .62], [.76, 1, .55, .54]] : [[.17, 1, .8, .4], [.835, 1, .84, .36], [.5, 1, .84, .42]]; const ord = alto ? [1, 0, 2] : [0, 2, 1];
    ord.forEach((i, j) => { const q = alto ? lar[i] : lar[j]; foto(g, pronta(col[i][1], H * q[2], { tinta: col[i][2], gama: i === 2 ? .6 : .8 }, W * q[3]), W * q[0], H * (q[1] === 1 ? 1.01 : q[1])); });
    recorte(g, 'ondinha', { x: W * (alto ? .78 : .85), y: H * .95, s: W * (alto ? .0026 : .0019), cor: COR.papel, sombra: 8 }); grao(g, W, H, .16); R.trio = c;
  }
  return R;
}
// peças soltas para o 3D: devolve um canvas transparente
export function peca(tipo, cor, { t = 512, borda = 9, extra } = {}) { const c = tela(t, t), g = c.getContext('2d'); recorte(g, tipo, { x: t / 2, y: t / 2, s: t / 226, cor, borda }); extra?.(g, t); const m = tela(t, t); m.getContext('2d').drawImage(c, 0, 0); grao(g, t, t, .22, 11); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); return c; }
