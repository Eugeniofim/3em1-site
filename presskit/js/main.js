import { LINKS, NOME, MUSICAS, VIDEOS, DISCOS, FOTOS, IMPRENSA, CANAIS, TX, min } from '../data/kit.js';
import { COR, peca, roda, reticula, comBorda, semente } from './colagem.js';
import { clamp, cenaDe } from './teatro.js';
const url = new URL(location.href), L = url.searchParams.get('l') === 'en' ? 'en' : 'pt', T = TX[L], $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const v = (x) => (x && typeof x === 'object' ? x[L] : x) || '', doc = (n) => `docs/${n}${L === 'en' ? '-en' : ''}.pdf`, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.lang = L === 'en' ? 'en' : 'pt-BR'; document.title = `${T.titulo} · ${T.sub}`;
const fora = 'target="_blank" rel="noopener"', nomeQ = (q) => (q === 'T' ? T.musicas.todos : NOME[q]);

// título feito de letras recortadas
const FUNDOS = [['--tinta', '--papel'], ['--sol', '--tinta'], ['--papel', '--tinta'], ['--sangue', '--papel'], ['--mar', '--papel'], ['--menta', '--tinta'], ['', '']];
function resgate(txt, tag = 'h2', { sem = 7, evita = '', solto = .5 } = {}) {
  const r = semente(sem * 733 + 11); let ant = -1;
  return `<${tag} class="resgate" aria-label="${txt}">${txt.split(' ').map((p) => `<span class="pal" aria-hidden="true">${[...p].map((ch) => { let k = r() < solto ? 6 : Math.floor(r() * 6); if (FUNDOS[k][0] === evita || k === ant) k = 6; ant = k; const [f, c] = FUNDOS[k]; return `<i style="rotate:${((r() - .5) * 9).toFixed(1)}deg;translate:0 ${((r() - .5) * .07).toFixed(3)}em;${r() > .62 ? 'font-family:var(--fat);' : ''}${f ? `background:var(${f});color:var(${c})` : ''}">${ch}</i>`; }).join('')}</span>`).join(' ')}</${tag}>`;
}
const ades = (tipo, cor, est, vel = .2, w = '9rem') => `<canvas class="adesivo" data-t="${tipo}" data-c="${cor}" data-v="${vel}" style="--w:${w};${est}" aria-hidden="true"></canvas>`;
const linkDrive = (i) => (LINKS.pastas && LINKS.pastas[i]) || LINKS.drive || '#drive', zap = `${LINKS.whats}?text=${encodeURIComponent(T.contato.msg)}`;

$('#app').innerHTML = `
<a class="so-leitor" href="#show">${T.pular}</a>
<header class="topo"><a class="marca" href="#topo" aria-label="3 em 1"><span>3</span><span>em</span><span>1</span></a>
 <div class="barra"><nav aria-label="${T.menu}">${T.nav.map(([a, b]) => `<a href="#${a}">${b}</a>`).join('')}</nav><button id="som" aria-pressed="false">${T.som}</button><a class="lingua" href="?l=${L === 'en' ? 'pt' : 'en'}" hreflang="${L === 'en' ? 'pt-BR' : 'en'}">${L === 'en' ? 'Português' : 'English'}</a><button class="abre-menu">${T.menu}</button></div></header>
<dialog class="gaveta"><button class="x">${T.fechar}</button>${T.nav.map(([a, b]) => `<a href="#${a}">${b}</a>`).join('')}</dialog>
<main>
<section class="teatro" id="topo"><div class="fixo"><canvas id="gl" aria-hidden="true"></canvas>
 ${T.cena.map(([h, p], i) => `<div class="fala">${i ? `<h2>${h}</h2>` : `<h1>${h}</h1>`}<p>${p}</p>${i === 0 || i === 4 ? `<div class="bts"><a class="bt" href="#show">${i ? T.verkit : T.pular}</a></div>` : ''}</div>`).join('')}
 <div class="cue" aria-hidden="true">${T.role}</div></div></section>

<section class="sec show" id="show">${ades('estrela', COR.sangue, 'right:6%;top:7rem', .25, '13rem')}${ades('mao', COR.tinta, 'right:20%;top:12rem', -.18, '8rem')}
 <div class="cab">${resgate(T.show.h, 'h2', { sem: 3 })}<p>${T.show.p}</p></div>
 <ul class="fatos">${T.show.f.map(([a, b], i) => `<li class="cai" style="--i:${i}"><b>${a}</b><span>${b}</span></li>`).join('')}</ul>
 <div class="bts"><a class="bt" href="${doc('3-em-1-press-kit')}" download>${T.show.pdf}</a><a class="bt claro" href="${linkDrive()}" ${LINKS.drive ? fora : ''}>${T.show.drive}</a><a class="bt claro" href="${zap}" ${fora}>${T.show.zap}</a></div></section>

<section class="sec release" id="release">${ades('folha', COR.mar, 'right:4%;top:5rem', .3, '19rem')}${ades('peixe', COR.dende, 'right:9%;bottom:6rem', -.25, '12rem')}
 <div class="cab">${resgate(T.release.h, 'h2', { sem: 12, evita: '--menta' })}</div>
 <div class="abas" role="tablist">${T.release.abas.map(([k, n], i) => `<button role="tab" id="aba-${k}" aria-controls="rel" aria-selected="${i === 1}" data-k="${k}">${n}</button>`).join('')}</div>
 <div class="folha"><div class="txt" id="rel" role="tabpanel"></div><div class="pe"><button class="bt" id="copia">${T.release.copiar}</button><span>${T.release.uso}</span></div></div></section>

<section class="artistas" id="artistas"><h2 class="so-leitor">${T.artistas.h}</h2>${['U', 'E', 'L'].map((q) => { const a = T.artistas[q]; return `<article class="art ${q}"><div class="fg"><canvas class="fdo" data-q="${q}"></canvas><canvas class="gente" data-q="${q}" role="img" aria-label="${NOME[q]}"></canvas></div><div class="tx"><h3>${NOME[q]}</h3><p class="fn">${T.artistas.toca}: ${a.f}</p><p class="bio">${a.b}</p><div class="traj" id="tr-${q}"><div><dl>${a.l.map(([x, y]) => `<dt>${x}</dt><dd>${y}</dd>`).join('')}</dl></div></div><div class="bts"><button class="bt" data-tr="${q}" aria-expanded="false" aria-controls="tr-${q}">${T.artistas.mais}</button><button class="bt claro" data-bio="${q}">${T.artistas.copiar}</button><a class="bt claro" href="${LINKS.insta[q]}" ${fora}>Instagram</a></div></div></article>`; }).join('')}</section>

<section class="sec musicas" id="musicas">
 <div class="rep"><div class="esq"><div class="cab" style="margin:0">${resgate(T.musicas.h, 'h2', { sem: 21, evita: '--papel' })}<p>${T.musicas.p}</p></div>
  <div class="durs" role="group" aria-label="${T.musicas.min}">${[30, 45, 60, 90].map((n) => `<button data-n="${n}" aria-pressed="${n === 90}" aria-label="${n} ${T.musicas.min}">${n}</button>`).join('')}</div>
  <p class="tot" aria-live="polite"></p><div class="fatia" aria-hidden="true">${['L', 'E', 'U', 'T'].map((q) => `<i class="${q}"></i>`).join('')}</div><p class="leg">${['L', 'E', 'U', 'T'].map((q) => `<span><i class="q ${q}"></i>${nomeQ(q)}</span>`).join('')}</p><p class="nota">${T.musicas.nota}</p></div>
  <ol class="lst">${MUSICAS.map((m, i) => { const mi = `<span class="q ${m.q}"></span><span><b>${m.t}</b><small>${nomeQ(m.q)} · ${v(m.o)}</small></span><span class="d">${m.d ? min(m.d) : ''}</span>`; return `<li class="lin" data-i="${i}"><div>${m.a || m.y ? `<button class="mus" data-i="${i}" aria-pressed="false">${mi}<span class="tk">${T.musicas.ouvir}</span></button>` : m.l ? `<a class="mus" href="${m.l}" ${fora}>${mi}<span class="tk">Deezer</span></a>` : `<div class="mus">${mi}<span></span></div>`}</div></li>`; }).join('')}</ol></div>
 <div class="discos"><h3>${T.musicas.discos}</h3><ul>${DISCOS.map((d) => `<li class="q ${d.q}"><div><b>${d.t}</b><span>${NOME[d.q]}, ${d.a}</span></div><div>${d.l.map(([n, h]) => `<a href="${h}" ${fora}>${n}</a>`).join('')}</div></li>`).join('')}</ul></div></section>

<section class="sec filme" id="filme"><div class="cab">${resgate(T.filme.h, 'h2', { sem: 5, evita: '--tinta' })}<p>${T.filme.p}</p></div>
 <div class="quadro"><video src="video/3-em-1.mp4?v=2" poster="video/capa.jpg" muted loop playsinline preload="none"></video><div class="bts"><button class="bt" id="vercomsom">${T.filme.b}</button></div></div>
 <div class="bts baixa"><a class="bt" href="video/3-em-1.mp4?v=2" download>${T.filme.h1}</a><a class="bt" href="video/3-em-1-vertical.mp4?v=2" download>${T.filme.v1}</a></div></section>

<section class="sec videos" id="videos">${ades('boca', COR.sangue, 'right:7%;top:4rem', .3, '17rem')}<div class="cab">${resgate(T.videos.h, 'h2', { sem: 9 })}<p>${T.videos.p}</p></div>
 <ul class="vids">${VIDEOS.map((x) => `<li class="vid ${x.q} cai"><div class="cx"><button data-y="${x.y}" aria-label="${T.videos.ver}: ${x.t}"><img src="img/v/${x.y}.webp" alt="" loading="lazy" width="1280" height="720"><span class="tk">${T.videos.ver}</span></button></div><h3>${(L === 'en' && x.ten) || x.t}</h3><p>${x[L]}</p></li>`).join('')}</ul></section>

<section class="sec fotos" id="fotos">${ades('adufo', COR.dende, 'right:5%;top:5rem', .25, '12rem')}<div class="cab">${resgate(T.fotos.h, 'h2', { sem: 16, evita: '--papel' })}<p>${T.fotos.p}</p></div>
 <div class="gal">${FOTOS.map((f) => `<figure><div class="im"><img src="img/f/${f.f}.webp" alt="${f[L]}" loading="lazy" width="${Math.round(900)}" height="${Math.round(900 * f.h / f.w)}"><span class="tag ${f.tag}">${T.fotos[f.tag]}</span></div><figcaption><b>${f[L]}</b><span>${v(f.c)}</span><a href="fotos/${f.f}.jpg" download>${T.fotos.b} (${f.w} × ${f.h})</a></figcaption></figure>`).join('')}</div></section>

<section class="sec tecnica" id="tecnica"><div class="cab">${resgate(T.tecnica.h, 'h2', { sem: 30 })}<p>${T.tecnica.p}</p></div>
 <div class="tec"><div class="cena3d"><div class="chao"><span class="rot" style="top:3%">${T.tecnica.fundo}</span><span class="rot" style="bottom:3%">${T.tecnica.plateia}</span>${[['E', 5, 'var(--sol)', 1], ['U', 36.5, 'var(--sangue)', 2], ['L', 68, '#14807a', 3]].map(([q, x, c, n]) => `<div class="pe3" data-q="${q}" style="left:${x}%;--c:${c}"><span class="disco"></span><span class="cx3">${T.tecnica.mon} ${n}</span><button data-q="${q}" aria-label="${NOME[q]}"><canvas class="gente" data-q="${q}"></canvas></button></div>`).join('')}</div></div>
 <div><div class="filtro">${['E', 'U', 'L'].map((q) => `<button class="${q}" data-q="${q}" aria-pressed="false">${NOME[q]}</button>`).join('')}</div><table class="canais"><thead><tr><th></th>${T.tecnica.th.map((h, i) => `<th${i === 2 ? ' class="sup"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${CANAIS.map((c, i) => `<tr class="${c[5]}" data-q="${c[5]}"><td class="n">${i + 1}</td><td>${L === 'en' ? c[1] : c[0]}</td><td>${v(c[2])}</td><td class="sup">${L === 'en' ? c[4] : c[3]}</td></tr>`).join('')}</tbody></table></div></div>
 <dl class="reqs">${T.tecnica.l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
 <div class="bts"><a class="bt" href="${doc('3-em-1-rider-e-mapa-de-palco')}" download>${T.tecnica.b}</a><a class="bt" href="${doc('3-em-1-repertorio')}" download>${T.tecnica.b2}</a></div></section>

<section class="sec imprensa" id="imprensa">${ades('mecha', COR.sangue, 'right:8%;top:5rem', .3, '13rem')}<div class="cab">${resgate(T.imprensa.h, 'h2', { sem: 41 })}<p>${T.imprensa.p}</p></div>
 <ul class="rec">${IMPRENSA.map((m) => `<li><a href="${m.l}" ${fora}><small>${m.v}, ${m.d}</small><b>${m.t}</b><span class="de">${m.n ? v(m.n) : NOME[m.q]}</span><u>${T.imprensa.b}</u></a></li>`).join('')}</ul></section>

<section class="sec drive" id="drive">${ades('tambor', COR.sangue, 'right:7%;top:3.4rem', .25, '13rem')}<div class="cab">${resgate(T.drive.h, 'h2', { sem: 52, evita: '--sol' })}<p>${T.drive.p}</p></div>
 <ul class="pastas">${T.pastas.map((p, i) => `<li><a href="${linkDrive(i)}" ${LINKS.drive ? fora : ''}><em>${i + 1}</em>${p}</a></li>`).join('')}</ul><div class="bts"><a class="bt" href="${linkDrive()}" ${LINKS.drive ? fora : ''}>${T.drive.b}</a><a class="bt claro" href="${doc('3-em-1-press-kit')}" download>${T.show.pdf}</a></div></section>

<section class="sec contato" id="contato"><div class="cab">${resgate(T.contato.h, 'h2', { sem: 64, evita: '--sangue' })}<p>${T.contato.p}</p></div>
 <div class="grandes"><a href="${zap}" ${fora}>${T.contato.zap}</a><a href="mailto:${LINKS.email}?subject=3%20em%201">${T.contato.mail}</a></div>
 <p class="ig">${['U', 'E', 'L'].map((q) => `<a href="${LINKS.insta[q]}" ${fora}>${NOME[q]}</a>`).join('')}</p><div class="trio" aria-hidden="true">${['E', 'L', 'U'].map((q) => `<canvas class="gente" data-q="${q}"></canvas>`).join('')}</div><div class="maos" aria-hidden="true">${Array.from({ length: innerWidth < 700 ? 6 : 12 }, (_, i) => `<canvas data-m="${i}"></canvas>`).join('')}</div></section>
</main>
<footer><span>${T.rodape}</span><span>${LINKS.email}</span></footer>
<div class="toca" role="region" aria-label="${T.musicas.ouvir}"><div class="yt" hidden></div><div class="ln"><div><b></b><span></span></div><button class="pp"></button><button class="x">${T.fechar}</button></div><input type="range" min="0" max="1000" value="0" aria-label="${T.musicas.min}" hidden></div>`;

// ---------- papel rasgado, adesivos e mãos ----------
$$('.sec, .art').forEach((s, n) => { const r = semente(n * 97 + 5), N = 46, pts = Array.from({ length: N + 1 }, (_, i) => `${(i / N * 100).toFixed(2)}% ${(r() * 15).toFixed(1)}px`); s.style.clipPath = `polygon(${pts.join(',')},100% 100%,0 100%)`; });
$$('.adesivo').forEach((c) => { const t = c.dataset.t, extra = t === 'adufo' ? (g, w) => roda(g, w / 2, w / 2, w * .42, 0, { on: COR.sangue }) : null, p = peca(t, c.dataset.c, { t: 420, extra }); c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); });
$$('.maos canvas').forEach((c, i) => { const p = peca('mao', [COR.tinta, COR.papel, COR.sol, COR.mar, COR.rosa][i % 5], { t: 260 }); c.width = c.height = 260; c.getContext('2d').drawImage(p, 0, 0); c.style.animationDelay = `${-(i * 37 % 84) / 100}s`; });

// ---------- release, bios ----------
const rel = $('#rel'); let rk = 'medio'; const mostra = (k) => { rk = k; rel.innerHTML = T.release[k].map((p) => `<p>${p}</p>`).join(''); rel.setAttribute('aria-labelledby', `aba-${k}`); $$('.abas button').forEach((b) => b.setAttribute('aria-selected', b.dataset.k === k)); }; mostra('medio');
$('.abas').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { mostra(b.dataset.k); lenis?.resize(); } });
async function copiar(txt, b) { const antes = b.textContent; try { await navigator.clipboard.writeText(txt); } catch { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } b.textContent = T.release.copiado; setTimeout(() => { b.textContent = antes; }, 1800); }
$('#copia').onclick = (e) => copiar(T.release[rk].join('\n\n'), e.currentTarget);
$$('[data-bio]').forEach((b) => { b.onclick = () => copiar(`${NOME[b.dataset.bio]}\n${T.artistas[b.dataset.bio].b}`, b); });
$$('[data-tr]').forEach((b) => { b.onclick = () => { const on = $(`#tr-${b.dataset.tr}`).classList.toggle('on'); b.setAttribute('aria-expanded', on); b.textContent = on ? T.artistas.menos : T.artistas.mais; }; });

// ---------- repertório ----------
function formato(n) { const m = MUSICAS.filter((x) => n === 90 || x.s.includes(n)); $$('.durs button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === n)); $$('.lin').forEach((l) => l.classList.toggle('fora', !m.includes(MUSICAS[l.dataset.i]))); $('.tot').textContent = n === 90 ? `${m.length} ${T.musicas.n}, 90 ${T.musicas.min}` : `${m.length} ${T.musicas.n}, ${Math.round(m.reduce((a, x) => a + x.d, 0) / 60)} ${T.musicas.min} ${T.musicas.grav}`; ['L', 'E', 'U', 'T'].forEach((q) => { $(`.fatia .${q}`).style.flexGrow = m.filter((x) => x.q === q).reduce((a, x) => a + (x.d || 210), 0); }); }
$('.durs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) formato(+b.dataset.n); }); formato(90);

// ---------- tocador ----------
const audio = $('#audio'), toca = $('.toca'), pp = $('.pp'), rg = $('.toca input'), yt = $('.toca .yt'); let atual = -1, ctx, an, buf, nivel = 0;
function ligaAnalise() { if (ctx) return ctx.resume(); try { ctx = new AudioContext(); const s = ctx.createMediaElementSource(audio); an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .5; buf = new Uint8Array(an.frequencyBinCount); s.connect(an); an.connect(ctx.destination); } catch { ctx = null; } }
const marca = () => { const on = atual >= 0 && (MUSICAS[atual].a ? !audio.paused : !yt.hidden); $$('button.mus').forEach((b) => { const s = +b.dataset.i === atual && on; b.setAttribute('aria-pressed', s); $('.tk', b).textContent = s ? T.musicas.parar : T.musicas.ouvir; }); pp.textContent = audio.paused ? T.musicas.ouvir : T.musicas.parar; $('#som').textContent = audio.paused ? T.som : T.semsom; $('#som').setAttribute('aria-pressed', !audio.paused); };
function fecha() { audio.pause(); yt.innerHTML = ''; yt.hidden = true; toca.classList.remove('on'); atual = -1; marca(); }
function tocar(i) { const m = MUSICAS[i]; if (atual === i) { if (m.a) audio.paused ? audio.play() : audio.pause(); else fecha(); return; }
  paraVideos(); atual = i; $('.toca b').textContent = m.t; $('.toca span').textContent = nomeQ(m.q); toca.classList.add('on'); pp.hidden = rg.hidden = !m.a; yt.hidden = !!m.a; yt.innerHTML = '';
  if (m.a) { ligaAnalise(); audio.src = `audio/${m.a}.m4a`; audio.play().catch(() => {}); } else { audio.pause(); yt.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${m.y}?autoplay=1&rel=0" title="${m.t}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; } marca(); }
$('.lst').addEventListener('click', (e) => { const b = e.target.closest('button.mus'); if (b) tocar(+b.dataset.i); }); pp.onclick = () => (audio.paused ? audio.play() : audio.pause()); $('.toca .x').onclick = fecha; ['play', 'pause', 'ended'].forEach((n) => audio.addEventListener(n, marca));
audio.addEventListener('timeupdate', () => { if (audio.duration) rg.value = audio.currentTime / audio.duration * 1000; }); rg.oninput = () => { if (audio.duration) audio.currentTime = rg.value / 1000 * audio.duration; };
$('#som').onclick = () => { if (!audio.paused) audio.pause(); else if (atual >= 0 && MUSICAS[atual].a) audio.play(); else tocar(MUSICAS.length - 1); };

// ---------- vídeos ----------
const filme = $('.quadro video'), bf = $('#vercomsom');
function paraVideos() { $$('.vid .cx iframe').forEach((f) => { const b = f.parentElement.querySelector('button'); f.remove(); b.hidden = false; }); if (filme && !filme.muted) { filme.muted = true; filme.controls = false; bf.parentElement.hidden = false; } }
$('.vids').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; fecha(); paraVideos(); b.hidden = true; b.insertAdjacentHTML('afterend', `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.y}?autoplay=1&rel=0" title="${b.getAttribute('aria-label')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`); });
bf.onclick = () => { fecha(); paraVideos(); filme.muted = false; filme.controls = true; filme.currentTime = 0; filme.play(); bf.parentElement.hidden = true; };
new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!reduz) filme.play().catch(() => {}); } else filme.pause(); }, { threshold: .15 }).observe(filme);

// ---------- palco técnico ----------
function acende(q) { $$('.canais tr').forEach((l) => l.classList.toggle('on', l.dataset.q === q)); $$('.pe3').forEach((l) => l.classList.toggle('on', l.dataset.q === q)); $$('.filtro button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.q === q)); }
let aceso = ''; $('.tec').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { aceso = aceso === b.dataset.q ? '' : b.dataset.q; acende(aceso); } });

// ---------- menu ----------
const gav = $('.gaveta'); $('.abre-menu').onclick = () => gav.showModal(); $('.gaveta .x').onclick = () => gav.close();
const vai = (id) => { const a = document.getElementById(id); if (!a) return; if (lenis) lenis.scrollTo(a, { offset: id === 'topo' ? 0 : 8, duration: 1.1, force: true }); else a.scrollIntoView(); };
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); gav.open && gav.close(); vai(a.hash.slice(1)); history.replaceState(null, '', a.hash); });
$('.lingua').addEventListener('click', (e) => { e.preventDefault(); location.href = e.currentTarget.getAttribute('href') + location.hash; });

// ---------- rolagem e laço ----------
let lenis = null; const carrega = (s, n = 0) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => (n < 3 ? setTimeout(() => carrega(s, n + 1).then(ok), 300 * (n + 1)) : ok(null)); i.src = n ? `${s}?r=${n}` : s; });
if (!reduz) { try { const { default: Lenis } = await import('../vendor/lenis/lenis.mjs'); lenis = new Lenis({ lerp: .11, autoRaf: false }); } catch {} document.documentElement.classList.add('anima'); const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ok'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.cai').forEach((x) => io.observe(x)); }
const F = {}; await Promise.all([...['eugenio', 'uyara', 'lobo'].map(async (k) => { F[k] = await carrega(`img/${k}.webp`); }), ...['400 40px "Bowlby One"', '400 40px "Abril Fatface"'].map((f) => document.fonts.load(f, '3em1LOBFIMUYAR'))]);
const RET = { E: { tinta: '#17120a', luz: '#fffaf0' }, U: { tinta: '#1a0709', luz: '#fff1ef' }, L: { tinta: '#08211f', luz: '#eefcf4', gama: .6 } };
const pronto = {}; F.pronta = (k) => pronto[k] ??= comBorda(reticula(F[k], Math.min(innerWidth < 800 ? 800 : 1050, F[k].height), { passo: 6, ...RET[k[0].toUpperCase()] }), 10); // cada foto vira retícula uma vez só
const QF = { U: 'uyara', E: 'eugenio', L: 'lobo' }, pinta = (c, q) => { if (!F[QF[q]]) return; const p = F.pronta(QF[q]); c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); };
let teatro = null; try { const { criarTeatro } = await import('./teatro.js'); teatro = criarTeatro($('#gl'), F, { reduzir: reduz }); } catch (e) { console.error('sem 3D', e); $('.teatro').style.height = '100svh'; $('.fixo').style.background = 'var(--sol)'; }
$$('.gente').forEach((c) => pinta(c, c.dataset.q)); $$('.fdo').forEach((c) => { const q = c.dataset.q, p = peca(q === 'U' ? 'estrela' : 'sol', { U: COR.rosa, E: COR.sangue, L: COR.menta }[q], { t: 760, borda: 0, extra: q === 'E' ? (g, t) => roda(g, t / 2, t / 2, t * .46, 0, { on: COR.sol, cor: COR.tinta }) : null }); c.width = c.height = 760; c.getContext('2d').drawImage(p, 0, 0); }); lenis?.resize();
const sec = $('.teatro'), falas = $$('.fala'), cue = $('.cue'), quad = $('.quadro'), adesivos = $$('.adesivo'), fundos = $$('.fdo'); let cena = -1, ult = -1;
function laco(t) {
  requestAnimationFrame(laco); lenis?.raf(t); const y = scrollY, H = innerHeight, p = clamp(y / Math.max(1, sec.offsetHeight - H)); 
  if (an && !audio.paused) { an.getByteFrequencyData(buf); let s = 0; for (let i = 1; i < 6; i++) s += buf[i]; nivel += (clamp((s / 5 - 120) / 110) - nivel) * .35; } else nivel *= .9;
  if (y < sec.offsetHeight) { teatro?.quadro(p, nivel); const c = cenaDe(p); if (c !== cena) { cena = c; falas.forEach((f, i) => f.classList.toggle('on', i === c)); } cue.classList.toggle('off', p > .03); }
  if (reduz) return; const q = Math.floor(t / 83); if (y !== ult || q % 6 === 0) { ult = y;
    adesivos.forEach((a, i) => { const b = a.parentElement.getBoundingClientRect(); if (b.top < H && b.bottom > 0) { const d = (b.top + b.height / 2 - H / 2) * a.dataset.v; a.style.transform = `translateY(${d.toFixed(1)}px) rotate(${(d * .07 + Math.sin(q * .5 + i) * 1.6).toFixed(1)}deg)`; } });
    fundos.forEach((a) => { const b = a.parentElement.getBoundingClientRect(); if (b.top < H && b.bottom > 0) a.style.rotate = `${((b.top - H) * .06 + q * .5).toFixed(1)}deg`; });
    const b = quad.getBoundingClientRect(), k = clamp((H - sec.ownerDocument.querySelector('.filme').getBoundingClientRect().top - H * .25) / (H * .75)); if (b.top < H * 1.3 && b.bottom > -200) quad.style.transform = `perspective(1200px) rotateX(${((1 - k) * 34).toFixed(2)}deg) rotateZ(${((1 - k) * -5).toFixed(2)}deg) scale(${(.62 + k * .38).toFixed(3)})`; }
}
if (reduz) falas.forEach((f) => f.style.transition = 'none');
requestAnimationFrame(laco); requestAnimationFrame(() => setTimeout(() => { document.documentElement.classList.add('pronto'); if (location.hash.length > 1 && location.hash !== '#topo') { const a = document.getElementById(location.hash.slice(1)); if (a) { lenis ? lenis.scrollTo(a, { immediate: true, force: true }) : a.scrollIntoView(); } } }, 60));
window.__kit = { teatro, lenis };
