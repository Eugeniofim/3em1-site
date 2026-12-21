import Lenis from '../vendor/lenis/lenis.mjs';
import { COR, FONTE, tela, recorte, reticula, comBorda, letras, roda, cartazes, grao } from './colagem.js';
import { criarPalco, estadoDe } from './palco.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches, esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// nada aqui pode segurar a página para sempre: foto que falha tenta de novo e, no fim, vira um recorte vazio; fonte tem prazo de 3 s
const prazo = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(ok, ms))]);
const baixar = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const imagem = async (u) => await prazo(baixar(u), 6000) || await prazo(baixar(u + '?2'), 4000) || tela(400, 500);
const ext = window.EXT || 'webp';
const [F] = await Promise.all([Promise.all(['eugenio', 'lobo', 'uyara', 'aovivo'].map((k) => imagem(`img/${k}.${ext}`))).then(([eugenio, lobo, uyara, aovivo]) => ({ eugenio, lobo, uyara, aovivo })), ...['"Bowlby One"', '"Abril Fatface"', '"Familjen Grotesk"'].map((f) => prazo(document.fonts.load(`40px ${f}`).catch(() => 0), 3000))]);

// ---------- rolagem e palco ----------
const lenis = reduzir ? null : new Lenis({ lerp: .09, smoothWheel: true });
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const n = $(a.getAttribute('href')); if (!n) return; e.preventDefault(); lenis ? lenis.scrollTo(n, { duration: 1.4 }) : n.scrollIntoView(); }));
const sec = $('#palco'), falas = $$('.fala'); let palco = null, rx = 0, ry = 0;
try { palco = criarPalco($('#gl'), F, { reduzir }); } catch (e) { console.warn('sem 3D', e); document.body.classList.add('plano'); const C = cartazes(1200, 750, F); ['titulo', 'lobo', 'eugenio', 'uyara', 'trio'].forEach((k, i) => falas[i].before(C[k])); }
addEventListener('pointermove', (e) => { rx = (e.clientX / innerWidth - .5) * 2; ry = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw || innerHeight > $('#gl').clientHeight) { lw = innerWidth; } palco?.medir(innerWidth, $('.fixo').clientHeight); });
let ant = 0; const forcado = new URLSearchParams(location.search).get('p');
function laco(ms) { lenis?.raf(ms); const dt = Math.min(.05, (ms - ant) / 1000 || .016); ant = ms; const b = sec.getBoundingClientRect(), p = window.__p ?? (forcado != null ? +forcado : clamp(-b.top / (b.height - innerHeight)));
  if (palco && b.bottom > 0) { const S = palco.quadro(p, reduzir ? 0 : ms / 1000, { rx, ry, dt }); falas.forEach((n, i) => { const o = clamp(1.7 - Math.abs(S - i) * 5); n.style.opacity = o; n.style.visibility = o > .01 ? 'visible' : 'hidden'; n.style.translate = `0 ${(1 - o) * 40}px`; }); $('.cue').style.opacity = clamp(1 - p * 20); }
  requestAnimationFrame(laco); }
requestAnimationFrame(laco);

// ---------- músicas ----------
const M = window.SHOW, NOME = { L: 'Fernando Lobo', E: 'Eugênio Fim', U: 'Uyara Torrente', T: 'Os três juntos' }, audio = new Audio(); audio.preload = 'none'; let atual = -1;
$('#lista').innerHTML = M.map((m, i) => { const c = `<b>${esc(m.t)}</b><small>${NOME[m.q]}${m.audio ? '' : `<br>${esc(m.d)}`}</small>${m.audio ? '<span class="tc">Ouvir</span>' : ''}`; return `<li class="${m.q}" data-q="${m.q}">${m.audio ? `<button class="cd" data-i="${i}" aria-label="Ouvir ${esc(m.t)}">${c}</button>` : `<div class="cd">${c}</div>`}</li>`; }).join('');
$('.legenda').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('.legenda button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('#lista li').forEach((l) => l.classList.toggle('fora', !!b.dataset.q && l.dataset.q !== b.dataset.q && l.dataset.q !== 'T')); });
const mmss = (s) => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
function tocar(i) { if (i !== atual) { atual = i; audio.src = M[i].audio; $('#tnome').textContent = M[i].t; $('#tocador').hidden = false; } audio.paused ? audio.play().catch(() => 0) : audio.pause(); }
$('#lista').addEventListener('click', (e) => { const b = e.target.closest('button.cd'); if (b) tocar(+b.dataset.i); }); $('#play').addEventListener('click', () => tocar(atual));
const sinc = () => { const on = !audio.paused; $('#play').classList.toggle('parado', !on); $('#play').setAttribute('aria-label', on ? 'Pausar' : 'Tocar'); $$('button.cd').forEach((b) => { const eu = on && +b.dataset.i === atual; b.classList.toggle('tocando', eu); b.querySelector('.tc').textContent = eu ? 'Pausar' : 'Ouvir'; }); };
['play', 'pause'].forEach((n) => audio.addEventListener(n, sinc)); audio.addEventListener('ended', () => { const c = M.map((m, i) => (m.audio ? i : -1)).filter((i) => i >= 0), k = c.indexOf(atual) + 1; if (k < c.length) tocar(c[k]); });
audio.addEventListener('timeupdate', () => { $('#tbarra').value = 1000 * audio.currentTime / (audio.duration || 1); $('#ttempo').textContent = mmss(audio.currentTime); }); $('#tbarra').addEventListener('input', (e) => { if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; });
$('#filme video').addEventListener('play', () => audio.pause()); audio.addEventListener('play', () => $('#filme video').pause());

// ---------- livrinho ----------
const A = 700, B = 952, arte = (f) => { const c = tela(A, B), g = c.getContext('2d'); f(g); grao(g, A, B, .16); c.className = 'cheio'; return c; };
const gente = (g, k, h, x, tinta) => { const c = comBorda(reticula(F[k], Math.min(h, A * .98 * F[k].height / F[k].width), { tinta, passo: 5, gama: k === 'lobo' ? .6 : .8 }), 7); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 20; g.drawImage(c, x - c.width / 2, B - c.height + 14); g.shadowColor = 'transparent'; };
const fundo = (g, cor) => { g.fillStyle = cor; g.fillRect(0, 0, A, B); };
const PG = [
  { arte: (g) => { fundo(g, COR.mar); recorte(g, 'onda', { x: 350, y: 270, s: 3.6, cor: COR.menta }); [[COR.sangue, 1], [COR.sol, 2]].forEach(([c, i]) => { g.fillStyle = c; g.fillRect(0, i * B / 3, A, B / 3 + 1); }); recorte(g, 'estrela', { x: 350, y: B / 2, s: 1.5, cor: COR.rosa }); roda(g, 350, B * 5 / 6, 165, .2, { on: COR.dende }); fundoFaixa(g); }, alt: 'Capa do livrinho: 3 em 1' },
  { h: 'Três em um', t: ['A música do Paraná não tem um som só. Tem a rabeca e o tamanco do fandango no litoral. Tem os tambores de matriz africana. Tem a canção que saiu de Curitiba e foi cantada no país inteiro.', 'Essas músicas quase nunca se encontram no mesmo palco. Aqui elas se encontram.'] },
  { arte: (g) => { fundo(g, COR.mar); recorte(g, 'sol', { x: 350, y: 380, s: 3.1, cor: COR.menta }); gente(g, 'lobo', 800, 350, '#08211f'); recorte(g, 'ondinha', { x: 350, y: 840, s: 3.6, cor: COR.papel, sombra: 10 }); }, alt: 'Fernando Lobo toca rabeca, com chapéu de palha' },
  { q: 'L', h: 'Fernando Lobo', t: ['Nasceu em Paranaguá e mora em Morretes. Estuda na UFPR o fandango e a presença afro-brasileira na música caiçara.', 'No palco, a pesquisa vira canção. A rabeca conversa com o cajón e a guitarra, e o repertório nasce hoje.'] },
  { h: 'O que é uma rabeca?', t: ['É um instrumento de arco, parente do violino, feito à mão. No litoral do Paraná, ela puxa o fandango, junto com a viola e o adufo.', 'O fandango caiçara é Patrimônio Cultural do Brasil desde 2012.'], p: ['rabeca', '#b0581f'] },
  { arte: (g) => { fundo(g, COR.sol); roda(g, 350, 390, 380, .2, { on: COR.dende }); recorte(g, 'sol', { x: 350, y: 390, s: 1.9, cor: COR.sangue }); gente(g, 'eugenio', 830, 350, '#17120a'); }, alt: 'Eugênio Fim ri com a guitarra no colo' },
  { q: 'E', h: 'Eugênio Fim', t: ['Compõe a partir do samba, dos toques e dos grooves de matriz afro-brasileira. Sobre essa base, passa pelo tonal, pelo modal e pelo atonal sem perder a canção de vista.', 'Fundou a banda Regra 4, que tocou no Montreux Jazz Festival em 2011.'] },
  { h: 'Tonal, modal, atonal', t: ['Na música tonal, uma nota é a casa e as outras querem voltar para ela.', 'Na modal, a música mora numa escala e gira em volta dela, como em muitos toques e cantos.', 'Na atonal, as doze notas têm o mesmo peso. Ninguém manda.'], p: ['tambor', COR.dende] },
  { arte: (g) => { fundo(g, COR.sangue); recorte(g, 'estrela', { x: 350, y: 390, s: 3.7, cor: COR.rosa }); gente(g, 'uyara', 860, 350, '#1a0709'); }, alt: 'Uyara Torrente olha para a câmera' },
  { q: 'U', h: 'Uyara Torrente', t: ['É a voz d’A Banda Mais Bonita da Cidade, que o Brasil conheceu com “Oração”. Também é compositora e atriz.', 'No álbum “Montada em Seu Cabelo” e no EP “Gostosa”, a canção brasileira encontra o pop. Em “Vou Parir um Terremoto”, vira cena.'] },
  { arte: (g) => { fundo(g, COR.menta); recorte(g, 'sol', { x: 350, y: 380, s: 3.3, cor: COR.dende }); gente(g, 'aovivo', 840, 350, '#141311'); }, alt: 'Eugênio e Lobo ao vivo no Festival da Primavera da UFPR, 2026' },
  { h: 'Eles já tocam juntos', t: ['Lobo cantou no disco “Eh Coisarada!”, de Eugênio. Os dois dividiram o palco na Ilha do Mel, em 2024, e na UFPR, em 2026.', 'Os três estão no disco “A Í O”, com Uyara em “Despojada”.'] },
];
function fundoFaixa(g) { [['3', 0], ['em', 1], ['1', 2]].forEach(([t, i]) => { g.font = `${i === 1 ? 210 : 290}px ${i === 1 ? FONTE.fat : FONTE.pesada}`; g.textAlign = 'center'; g.fillStyle = COR.tinta; g.save(); g.translate(350, B / 3 * i + (i === 1 ? 225 : 262)); g.rotate([-.05, .04, .05][i]); g.fillText(t, 0, 0); g.restore(); }); }
M.filter((m) => m.letra).forEach((m) => { m.letra.split(/\n\s*---\s*\n/).forEach((parte, k) => PG.push({ letra: true, h: k ? '' : m.t, html: parte.split(/\n\s*\n/).map((e) => `<p>${esc(e.trim()).replace(/\[([^\]]+)\]/g, '<b>$1</b> ').replace(/\n/g, '<br>')}</p>`).join('') })); });
PG.push({ q: 'L', h: 'Depois do show', t: ['Venha ver os instrumentos de perto e conversar com a gente.'], p: ['mao', COR.sol] });
const livro = $('#livro'); let folhas = [], cur = 0, uma = false;
function pagina(d, tras) { const n = document.createElement('div'); n.className = `pg ${tras ? 'tras' : ''} ${d?.q || ''} ${d?.letra ? 'letra' : ''}`; if (!d) return n; if (d.arte) { d.c ||= arte(d.arte); n.append(d.c); d.c.setAttribute('role', 'img'); d.c.setAttribute('aria-label', d.alt); return n; } n.innerHTML = `${d.h ? `<h3>${d.h}</h3>` : ''}${d.html || d.t.map((x) => `<p>${x}</p>`).join('')}`; if (d.p) { const c = tela(400, 300), g = c.getContext('2d'); recorte(g, d.p[0], { x: 200, y: 150, s: 1.35, rot: 1.2, cor: d.p[1], sombra: 8 }); c.style.cssText = 'margin:auto auto 0;width:min(78%,300px)'; c.setAttribute('aria-hidden', 'true'); n.append(c); } return n; }
function montar() { uma = innerWidth <= 760; livro.innerHTML = ''; folhas = []; const pas = uma ? 1 : 2; for (let i = 0; i < PG.length; i += pas) { const f = document.createElement('div'); f.className = 'fl'; f.append(pagina(PG[i])); if (!uma) f.append(pagina(PG[i + 1], true)); livro.append(f); folhas.push(f); } virar(0); }
function virar(n) { cur = clamp(n, 0, uma ? folhas.length - 1 : folhas.length); folhas.forEach((f, i) => { const v = i < cur; const mud = f.classList.contains('v') !== v; f.classList.toggle('v', v); const z = v ? i + 1 : folhas.length - i; f.inert = uma ? i !== cur : i !== cur && i !== cur - 1; if (mud) { f.style.zIndex = 99; setTimeout(() => (f.style.zIndex = z), 820); } else f.style.zIndex = z; }); folhas.forEach((f, i) => f.classList.toggle('cima', i === cur || i === cur - 1)); livro.style.setProperty('--dx', uma ? '0' : cur === 0 ? '-25%' : cur >= folhas.length ? '25%' : '0'); $('#ant').disabled = cur === 0; $('#prox').disabled = cur >= (uma ? folhas.length - 1 : folhas.length); $('#pag').textContent = `${cur + 1} de ${folhas.length + (uma ? 0 : 1)}`; }
montar(); let era = uma; addEventListener('resize', () => { if ((innerWidth <= 760) !== era) { era = innerWidth <= 760; montar(); } });
$('#ant').onclick = () => virar(cur - 1); $('#prox').onclick = () => virar(cur + 1); livro.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') virar(cur + 1); if (e.key === 'ArrowLeft') virar(cur - 1); });
let x0 = null; livro.addEventListener('pointerdown', (e) => (x0 = e.clientX)); addEventListener('pointerup', (e) => { if (x0 == null) return; const d = e.clientX - x0, b = livro.getBoundingClientRect(); x0 = null; if (Math.abs(d) > 45) virar(cur + (d < 0 ? 1 : -1)); else if (Math.abs(d) < 8) virar(cur + (e.clientX > b.left + b.width * (uma ? .3 : .5) ? 1 : -1)); }); addEventListener('pointercancel', () => (x0 = null));

// ---------- mapa de palco ----------
const RT = { eugenio: [COR.dende, .47, .13, .5], uyara: [COR.rosa, .47, .16, .62], lobo: [COR.menta, .5, .3, .98] };
$$('[data-av]').forEach((c) => { const k = c.dataset.av, [cor, x, y, w] = RT[k], im = F[k], g = c.getContext('2d'), L = im.width * w; const t = tela(360, 360), q = t.getContext('2d'); q.drawImage(im, im.width * x - L / 2, im.height * y - L / 2, L, L, 0, 0, 360, 360); g.fillStyle = cor; g.fillRect(0, 0, 360, 360); g.drawImage(reticula(t, 360, { passo: 4.4, gama: k === 'lobo' ? .6 : .8 }), 0, 0); });
document.body.classList.add('pronto'); window.__3 = { palco, virar, F };
