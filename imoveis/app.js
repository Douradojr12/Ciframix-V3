{
document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const mi = n => n >= 1e6 ? 'R$ ' + (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : 'R$ ' + Math.round(n / 1e3) + ' mil';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- dados de exemplo ---------- */
const PROPS = [
  { id: 'villa-alphaville', tipo: 'Casa', titulo: 'Villa com piscina de borda', bairro: 'Alphaville', cidade: 'Barueri', preco: 6900000, area: 520, quartos: 4, suites: 4, banhos: 6, vagas: 4, destaque: 1, tags: ['Novo', 'Piscina'],
    fotos: ['villa-piscina', 'villa-branca', 'lounge', 'suite-luxo', 'vidro-escada', 'cozinha-branca'],
    desc: 'Arquitetura contemporânea em lote de 800 m², pé-direito duplo na sala, fachada de vidro voltada para a piscina e área gourmet integrada.',
    feats: ['Piscina aquecida', 'Automação', 'Energia solar', 'Lareira', 'Adega', 'Portaria 24h'] },
  { id: 'apto-moema', tipo: 'Apartamento', titulo: 'Apartamento com varanda gourmet', bairro: 'Moema', cidade: 'São Paulo', preco: 1680000, area: 128, quartos: 3, suites: 1, banhos: 2, vagas: 2, destaque: 2, tags: ['Tour 3D'], tour: true,
    fotos: ['sala-clara', 'predio', 'sala-plantas', 'quarto-laranja', 'cozinha-branca', 'banheiro'],
    desc: 'Andar alto, sol da manhã, planta aberta entre sala, jantar e cozinha com ilha. A 6 minutos a pé do Parque Ibirapuera.',
    feats: ['Varanda gourmet', 'Andar alto', 'Academia', 'Piscina no prédio', 'Pet friendly'] },
  { id: 'casa-granja', tipo: 'Casa', titulo: 'Casa no bosque', bairro: 'Granja Viana', cidade: 'Cotia', preco: 3450000, area: 340, quartos: 3, suites: 3, banhos: 4, vagas: 3, destaque: 3, tags: ['Vídeo'],
    fotos: ['casa-noite', 'sala-madeira', 'cozinha-branca', 'suite-luxo', 'vidro-escada', 'banheiro'],
    desc: 'Volumes de concreto e madeira entre árvores centenárias, grandes panos de vidro e jardim com 900 m² em condomínio fechado.',
    feats: ['Condomínio fechado', 'Jardim', 'Escritório', 'Pé-direito duplo', 'Churrasqueira'] },
  { id: 'cobertura-vm', tipo: 'Cobertura', titulo: 'Cobertura duplex com terraço', bairro: 'Vila Madalena', cidade: 'São Paulo', preco: 2890000, area: 210, quartos: 3, suites: 2, banhos: 3, vagas: 2, destaque: 4, tags: ['Terraço'],
    fotos: ['sala-loft', 'sala-integrada', 'suite-luxo', 'cozinha-branca', 'lounge'],
    desc: 'Duplex com terraço de 60 m² e vista para o pôr do sol, sala em conceito loft e suíte master com closet.',
    feats: ['Terraço com spa', 'Vista livre', 'Closet', 'Depósito privativo'] },
  { id: 'casa-concreto', tipo: 'Casa', titulo: 'Casa de concreto e jardim', bairro: 'Alto de Pinheiros', cidade: 'São Paulo', preco: 5300000, area: 410, quartos: 4, suites: 3, banhos: 5, vagas: 4, destaque: 5, tags: [],
    fotos: ['casa-concreto', 'casa-madeira', 'lounge', 'cozinha-branca', 'quarto-laranja'],
    desc: 'Rua arborizada e silenciosa, integração total com o jardim e cozinha de chef com ilha de 4 metros.',
    feats: ['Rua sem saída', 'Cozinha de chef', 'Edícula', 'Jardim'] },
  { id: 'casa-praia', tipo: 'Casa', titulo: 'Casa pé na areia', bairro: 'Riviera de São Lourenço', cidade: 'Bertioga', preco: 4200000, area: 380, quartos: 5, suites: 5, banhos: 6, vagas: 4, destaque: 6, tags: ['Praia'],
    fotos: ['casa-praia', 'casa-branca-piscina', 'sala-integrada', 'quarto-laranja'],
    desc: 'A 80 metros da praia, varanda com rede, piscina com deck e cinco suítes para receber a família inteira.',
    feats: ['80 m da praia', 'Piscina', 'Deck', 'Mobiliada'] },
  { id: 'studio-pinheiros', tipo: 'Apartamento', titulo: 'Studio perto do metrô', bairro: 'Pinheiros', cidade: 'São Paulo', preco: 590000, area: 42, quartos: 1, suites: 0, banhos: 1, vagas: 0, destaque: 7, tags: ['Investimento'],
    fotos: ['studio', 'sala-azul', 'poltrona', 'banheiro'],
    desc: 'A 300 m da estação Fradique Coutinho, ideal para morar ou alugar por temporada. Prédio com coworking e lavanderia.',
    feats: ['Metrô a 300 m', 'Coworking', 'Lavanderia', 'Bicicletário'] },
  { id: 'sobrado-brooklin', tipo: 'Casa', titulo: 'Sobrado em vila', bairro: 'Brooklin', cidade: 'São Paulo', preco: 1390000, area: 160, quartos: 3, suites: 1, banhos: 3, vagas: 2, destaque: 8, tags: [],
    fotos: ['sobrados', 'sala-plantas', 'sala-azul', 'quarto-laranja'],
    desc: 'Vila com portão e apenas 8 casas, quintal nos fundos e terraço no andar de cima.',
    feats: ['Vila fechada', 'Quintal', 'Terraço'] },
  { id: 'casa-cidade-jardim', tipo: 'Casa', titulo: 'Residência com piscina e spa', bairro: 'Cidade Jardim', cidade: 'São Paulo', preco: 9800000, area: 700, quartos: 5, suites: 5, banhos: 7, vagas: 6, destaque: 9, tags: ['Exclusivo'],
    fotos: ['casa-piscina-moderna', 'casa-branca-piscina', 'lounge', 'suite-luxo', 'vidro-escada'],
    desc: 'Terreno de 1.200 m², spa com sauna, home theater e suíte master com terraço privativo.',
    feats: ['Spa e sauna', 'Home theater', 'Elevador', 'Gerador', 'Segurança 24h'] }
];
const byId = id => PROPS.find(p => p.id === id);
const img = n => `img/${n}.jpg`;

/* ---------- loader ---------- */
const startLoader = () => {
  const num = $('#loadNum'), bar = $('#loadBar'), loader = $('#loader');
  const hero = $('#heroImg');
  let p = 0, loaded = hero.complete;
  hero.addEventListener('load', () => loaded = true);
  const t0 = performance.now();
  const tick = () => {
    const el = performance.now() - t0;
    const target = loaded ? 100 : Math.min(90, el / 18);
    p += (target - p) * 0.12 + 0.4;
    if (p > 100) p = 100;
    num.textContent = Math.round(p);
    bar.style.width = p + '%';
    if (p >= 100 || el > 4000) {
      loader.classList.add('done');
      setTimeout(() => { document.documentElement.classList.add('ready'); revealHero(); }, 250);
      setTimeout(() => loader.remove(), 1200);
    } else requestAnimationFrame(tick);
  };
  if (reduce) { loader.remove(); document.documentElement.classList.add('ready'); revealHero(); } else requestAnimationFrame(tick);
};

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
const watchReveals = () => $$('.reveal-up,.reveal-scale').forEach(el => { if (!el.closest('.hero')) io.observe(el); });
const revealHero = () => {
  $$('.hero .reveal-up').forEach((el, i) => setTimeout(() => el.classList.add('in'), 350 + i * 140));
  countUp();
};
setTimeout(() => $$('.reveal-up,.reveal-scale').forEach(el => el.classList.add('in')), 6000);

/* ---------- nav, progress, parallax ---------- */
const nav = $('#nav'), prog = $('#progress'), heroImg = $('.hero-media');
let lastY = 0;
const onScroll = () => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  nav.classList.toggle('solid', y > 40);
  nav.classList.toggle('hide', y > 700 && y > lastY && !$('#links').classList.contains('open'));
  lastY = y;
  if (!reduce && y < innerHeight * 1.2) heroImg.style.transform = `translateY(${y * 0.3}px)`;
  const secs = ['imoveis', 'video', 'tour', 'simulador', 'contato'];
  let cur = '';
  secs.forEach(id => { const s = document.getElementById(id); if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = id; });
  $$('#links a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
};
addEventListener('scroll', onScroll, { passive: true });
$('#burger').addEventListener('click', e => {
  const open = $('#links').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
  nav.classList.add('solid');
});
$$('#links a').forEach(a => a.addEventListener('click', () => { $('#links').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); }));

/* ---------- cursor + magnetic ---------- */
const cur = $('#cursor'), curTxt = $('#cursorTxt');
let cx = 0, cy = 0, tx = 0, ty = 0;
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
  loop();
  document.addEventListener('pointerover', e => {
    const c = e.target.closest('[data-cursor]');
    cur.classList.toggle('big', !!c);
    curTxt.textContent = c ? c.dataset.cursor : '';
  });
  const magnet = el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  };
  $$('.magnetic').forEach(magnet);
}

/* ---------- hero stats + marquee ---------- */
const bairros = [...new Set(PROPS.map(p => p.bairro))];
const stats = [
  { v: PROPS.length, f: n => Math.round(n), l: 'imóveis disponíveis' },
  { v: PROPS.reduce((s, p) => s + p.preco, 0), f: n => mi(n), l: 'em imóveis à venda' },
  { v: bairros.length, f: n => Math.round(n), l: 'bairros e cidades' },
  { v: Math.min(...PROPS.map(p => p.preco)), f: n => mi(n), l: 'a partir de' }
];
$('#heroStats').innerHTML = stats.map((s, i) => `<div><b data-i="${i}">${s.f(s.v)}</b><span>${s.l}</span></div>`).join('');
const countUp = () => {
  if (reduce) return;
  $$('#heroStats b').forEach(b => {
    const s = stats[b.dataset.i], t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 3); b.textContent = s.f(s.v * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
};
const mq = bairros.concat(['Ibirapuera', 'Jardins', 'Itaim Bibi']).map(b => `<span>${esc(b)}</span>`).join('');
$('#marquee').innerHTML = mq + mq;

/* ---------- filtros + grid ---------- */
const favs = new Set(store.get('atrium-favs', []));
const state = { tipo: 'todos', quartos: 0, max: 99999999, sort: 'destaque' };
const tipos = ['todos', 'Apartamento', 'Casa', 'Cobertura'];
const chips = $('#chips');
chips.innerHTML = '<i class="chip-pill" id="pill"></i>' + tipos.map(t => `<button class="chip" role="tab" data-t="${t}">${t === 'todos' ? 'Todos' : t + 's'}<span>${t === 'todos' ? PROPS.length : PROPS.filter(p => p.tipo === t).length}</span></button>`).join('');
const movePill = () => {
  const on = $('.chip.on', chips), pill = $('#pill');
  if (!on) return;
  Object.assign(pill.style, { left: on.offsetLeft + 'px', top: on.offsetTop + 'px', width: on.offsetWidth + 'px', height: on.offsetHeight + 'px' });
};
addEventListener('resize', movePill);
chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; state.tipo = b.dataset.t; $('#sType').value = state.tipo; render(); });
$('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
$('#search').addEventListener('submit', e => {
  e.preventDefault();
  state.tipo = $('#sType').value; state.quartos = +$('#sRooms').value; state.max = +$('#sMax').value;
  render();
  $('#imoveis').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});
$('#clearF').addEventListener('click', () => { Object.assign(state, { tipo: 'todos', quartos: 0, max: 99999999 }); $('#sType').value = 'todos'; $('#sRooms').value = '0'; $('#sMax').value = '99999999'; render(); });

const heartSvg = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 20s-7-4.3-9-8.7C1.6 8 3.7 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.7 1.3-1.6 2.8-2.7 4.8-2.7 3.5 0 5.6 3.5 4.2 6.8C19 15.7 12 20 12 20z"/></svg>';
const card = (p, i) => `
  <article class="card enter" style="animation-delay:${i * 70}ms" data-id="${p.id}" data-cursor="Ver" tabindex="0" aria-label="${esc(p.titulo)}, ${esc(p.bairro)}">
    <div class="card-media">
      <img src="${img(p.fotos[0])}" alt="" loading="lazy">
      <img src="${img(p.fotos[1])}" alt="" loading="lazy">
      <div class="badges"><span class="badge">${p.tipo}</span>${p.tags.filter(t => t !== 'Tour 3D').map(t => `<span class="badge hot">${esc(t)}</span>`).join('')}</div>
      ${p.tour ? '<span class="tour-tag">Tour 3D</span>' : ''}
    </div>
    <button class="heart ${favs.has(p.id) ? 'on' : ''}" data-fav="${p.id}" aria-label="Favoritar" aria-pressed="${favs.has(p.id)}">${heartSvg}</button>
    <div class="card-body">
      <p class="card-where">${esc(p.bairro)} · ${esc(p.cidade)}</p>
      <h3>${esc(p.titulo)}</h3>
      <p class="card-price">${brl(p.preco)}</p>
      <ul class="facts">
        <li><b>${p.area}</b> m²</li><li><b>${p.quartos}</b> ${p.quartos > 1 ? 'quartos' : 'quarto'}</li><li><b>${p.banhos}</b> ${p.banhos > 1 ? 'banheiros' : 'banheiro'}</li><li><b>${p.vagas}</b> ${p.vagas === 1 ? 'vaga' : 'vagas'}</li>
      </ul>
    </div>
  </article>`;
const render = () => {
  let list = PROPS.filter(p => (state.tipo === 'todos' || p.tipo === state.tipo) && p.quartos >= state.quartos && p.preco <= state.max);
  const s = { destaque: (a, b) => a.destaque - b.destaque, menor: (a, b) => a.preco - b.preco, maior: (a, b) => b.preco - a.preco, area: (a, b) => b.area - a.area }[state.sort];
  list.sort(s);
  $('#grid').innerHTML = list.map(card).join('');
  $('#empty').hidden = list.length > 0;
  $('#resultTxt').textContent = `${list.length} ${list.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
  $$('.chip', chips).forEach(c => c.classList.toggle('on', c.dataset.t === state.tipo));
  $$('.chip', chips).forEach(c => c.setAttribute('aria-selected', c.dataset.t === state.tipo));
  movePill();
};
render();
requestAnimationFrame(movePill);
document.fonts && document.fonts.ready.then(movePill);

const grid = $('#grid');
grid.addEventListener('click', e => {
  const h = e.target.closest('[data-fav]');
  if (h) { e.stopPropagation(); toggleFav(h.dataset.fav, h); return; }
  const c = e.target.closest('.card'); if (c) openModal(c.dataset.id);
});
grid.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('card')) openModal(e.target.dataset.id); });
if (!reduce && matchMedia('(hover:hover)').matches) {
  grid.addEventListener('pointermove', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
  });
  grid.addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });
}

/* ---------- favoritos ---------- */
const burst = (el, color = '#e0344f') => {
  if (reduce) return;
  const r = el.getBoundingClientRect(), cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2;
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('i'); d.className = 'burst';
    d.style.background = i % 2 ? color : '#2fc7b8';
    d.style.left = cx0 - 4 + 'px'; d.style.top = cy0 - 4 + 'px';
    document.body.appendChild(d);
    const a = (i / 12) * Math.PI * 2, dist = 30 + Math.random() * 26;
    d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(0)`, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.75,.15,1)' }).onfinish = () => d.remove();
  }
};
const syncFavs = () => {
  store.set('atrium-favs', [...favs]);
  const b = $('#favCount'); b.textContent = favs.size; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 300);
  $$('[data-fav]').forEach(h => { const on = favs.has(h.dataset.fav); h.classList.toggle('on', on); h.setAttribute('aria-pressed', on); });
  const p = $('#modal').dataset.id; if (p) $('#mFav').textContent = favs.has(p) ? '♥ Nos favoritos' : '♡ Favoritar';
  if (!$('#drawer').hidden) drawFavs();
};
const toggleFav = (id, el) => {
  if (favs.has(id)) { favs.delete(id); toast('Removido dos favoritos'); }
  else { favs.add(id); el && burst(el); toast(favs.size > 1 ? `${favs.size} favoritos · abra o ♥ para comparar` : 'Salvo nos favoritos'); }
  syncFavs();
};
$('#favCount').textContent = favs.size;

const drawFavs = () => {
  const list = [...favs].map(byId).filter(Boolean);
  if (!list.length) { $('#dBody').innerHTML = '<p class="d-empty">Toque no coração de um imóvel para guardá-lo aqui. Com dois ou mais, você compara lado a lado.</p>'; return; }
  const ppm = p => p.preco / p.area;
  const minP = Math.min(...list.map(p => p.preco)), maxA = Math.max(...list.map(p => p.area)), minPpm = Math.min(...list.map(ppm));
  const row = (label, f) => `<tr><th>${label}</th>${list.map(f).join('')}</tr>`;
  $('#dBody').innerHTML = `<div class="cmp"><table>
    <tr><th></th>${list.map(p => `<td><img src="${img(p.fotos[0])}" alt=""><b>${esc(p.titulo)}</b><br><button class="rm" data-rm="${p.id}">Remover</button></td>`).join('')}</tr>
    ${row('Bairro', p => `<td>${esc(p.bairro)}</td>`)}
    ${row('Preço', p => `<td class="${p.preco === minP && list.length > 1 ? 'best' : ''}"><b>${mi(p.preco)}</b></td>`)}
    ${row('Área', p => `<td class="${p.area === maxA && list.length > 1 ? 'best' : ''}">${p.area} m²</td>`)}
    ${row('R$/m²', p => `<td class="${ppm(p) === minPpm && list.length > 1 ? 'best' : ''}">${brl(ppm(p))}</td>`)}
    ${row('Quartos', p => `<td>${p.quartos} (${p.suites} suítes)</td>`)}
    ${row('Vagas', p => `<td>${p.vagas}</td>`)}
  </table></div>${list.length > 1 ? '<p class="sample-note">Em verde, o melhor valor de cada linha.</p>' : ''}`;
};
$('#favOpen').addEventListener('click', () => { drawFavs(); $('#drawer').hidden = false; document.body.style.overflow = 'hidden'; });
$('#drawer').addEventListener('click', e => {
  if (e.target.closest('[data-dclose]')) { $('#drawer').hidden = true; document.body.style.overflow = ''; }
  const rm = e.target.closest('[data-rm]'); if (rm) { favs.delete(rm.dataset.rm); syncFavs(); }
});

/* ---------- modal ---------- */
const modal = $('#modal'), track = $('#galTrack');
let lastFocus = null;
const parcelaPrice = (v, e = .3, n = 360, a = 11.2) => { const P = v * (1 - e), i = Math.pow(1 + a / 100, 1 / 12) - 1; return P * i / (1 - Math.pow(1 + i, -n)); };
const openModal = id => {
  const p = byId(id); if (!p) return;
  lastFocus = document.activeElement;
  modal.dataset.id = id;
  track.innerHTML = p.fotos.map((f, i) => `<figure><img src="${img(f)}" alt="${esc(p.titulo)}, foto ${i + 1}"></figure>`).join('');
  $('#thumbs').innerHTML = p.fotos.map((f, i) => `<button data-i="${i}" aria-label="Foto ${i + 1}"><img src="${img(f)}" alt=""></button>`).join('');
  $('#mWhere').textContent = `${p.tipo} · ${p.bairro}, ${p.cidade}`;
  $('#mTitle').textContent = p.titulo;
  $('#mPrice').textContent = brl(p.preco);
  $('#mSpecs').innerHTML = [[p.area + ' m²', 'área útil'], [p.quartos, p.quartos > 1 ? 'quartos' : 'quarto'], [p.suites, p.suites === 1 ? 'suíte' : 'suítes'], [p.banhos, 'banheiros'], [p.vagas, p.vagas === 1 ? 'vaga' : 'vagas'], [brl(p.preco / p.area), 'por m²']].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  $('#mDesc').textContent = p.desc;
  $('#mFeats').innerHTML = p.feats.map(f => `<li>${esc(f)}</li>`).join('');
  $('#mParcela').textContent = brl(parcelaPrice(p.preco)) + '/mês';
  $('#mTour').hidden = !p.tour;
  $('#mFav').textContent = favs.has(id) ? '♥ Nos favoritos' : '♡ Favoritar';
  modal.hidden = false; document.body.style.overflow = 'hidden';
  track.scrollLeft = 0; galUpdate();
  $('.x', modal).focus();
};
const closeModal = () => { modal.hidden = true; delete modal.dataset.id; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); };
const galIndex = () => Math.round(track.scrollLeft / track.clientWidth);
const galGo = i => { const n = track.children.length; i = (i + n) % n; track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); };
const galUpdate = () => {
  const i = galIndex(), n = track.children.length;
  $('#galCount').textContent = `${i + 1} / ${n}`;
  $$('#thumbs button').forEach((b, k) => b.classList.toggle('on', k === i));
  const on = $('#thumbs .on'); on && on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
track.addEventListener('scroll', () => requestAnimationFrame(galUpdate), { passive: true });
$('#galPrev').addEventListener('click', () => galGo(galIndex() - 1));
$('#galNext').addEventListener('click', () => galGo(galIndex() + 1));
$('#thumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) galGo(+b.dataset.i); });
modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
addEventListener('keydown', e => {
  if (!modal.hidden) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight') galGo(galIndex() + 1);
    if (e.key === 'ArrowLeft') galGo(galIndex() - 1);
  } else if (!$('#drawer').hidden && e.key === 'Escape') { $('#drawer').hidden = true; document.body.style.overflow = ''; }
});
$('#mFav').addEventListener('click', e => toggleFav(modal.dataset.id, e.currentTarget));
$('#mVisit').addEventListener('click', () => { $('#cProp').value = modal.dataset.id; closeModal(); $('#contato').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#cNome').focus({ preventScroll: true }), 700); });
$('#mSim').addEventListener('click', () => { setSimProp(modal.dataset.id); closeModal(); $('#simulador').scrollIntoView({ behavior: 'smooth' }); });
$('#mTour').addEventListener('click', () => { closeModal(); $('#tour').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => window.startTour && window.startTour(), 600); });

/* ---------- vídeo ---------- */
const vid = $('#vid'), player = $('#player');
const CH = [
  { t: 0, n: 'Fachada ao anoitecer', f: 'casa-noite' },
  { t: 3.8, n: 'Sala com painel de madeira', f: 'sala-madeira' },
  { t: 7.6, n: 'Cozinha integrada', f: 'cozinha-branca' },
  { t: 11.4, n: 'Suíte master', f: 'suite-luxo' },
  { t: 15.2, n: 'Escada e jardim de inverno', f: 'vidro-escada' },
  { t: 19, n: 'Piscina e deck', f: 'villa-piscina' }
];
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
$('#chapters').innerHTML = CH.map((c, i) => `<li><button data-i="${i}"><img src="${img(c.f)}" alt=""><b>${c.n}</b><span>${mmss(c.t)}</span></button></li>`).join('');
let userPaused = false;
const play = () => { const p = vid.play(); p && p.catch(() => {}); };
$('#chapters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vid.currentTime = CH[b.dataset.i].t + .05; play(); });
$('#playBtn').addEventListener('click', play);
$('#vToggle').addEventListener('click', () => { if (vid.paused) play(); else { vid.pause(); userPaused = true; } });
vid.addEventListener('click', () => { if (vid.paused) play(); else { vid.pause(); userPaused = true; } });
vid.addEventListener('play', () => { player.classList.add('playing'); $('#vIcon').setAttribute('d', 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'); });
vid.addEventListener('pause', () => { player.classList.remove('playing'); $('#vIcon').setAttribute('d', 'M8 5.5v13l11-6.5z'); });
vid.addEventListener('ended', () => { vid.currentTime = 0; play(); });
vid.addEventListener('loadedmetadata', () => { $('#vMarks').innerHTML = CH.slice(1).map(c => `<i style="left:${c.t / vid.duration * 100}%"></i>`).join(''); });
vid.addEventListener('timeupdate', () => {
  const t = vid.currentTime, d = vid.duration || 23.6;
  $('#vFill').style.width = t / d * 100 + '%';
  $('#vTime').textContent = mmss(t);
  $$('#chapters button').forEach((b, i) => {
    const a = CH[i].t, z = CH[i + 1] ? CH[i + 1].t : d, on = t >= a && t < z;
    b.classList.toggle('on', on);
    b.style.setProperty('--p', on ? (t - a) / (z - a) : 0);
  });
});
$('#vTrack').addEventListener('pointerdown', e => {
  const r = e.currentTarget.getBoundingClientRect();
  vid.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (vid.duration || 23.6);
});
$('#vFull').addEventListener('click', () => { const f = player.requestFullscreen || player.webkitRequestFullscreen; if (document.fullscreenElement) document.exitFullscreen(); else f && f.call(player).catch(() => {}); });
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !userPaused && !reduce) play(); else if (!e.isIntersecting) vid.pause(); }), { threshold: .5 }).observe(player);

/* ---------- simulador ---------- */
const sv = $('#simValor'), se = $('#simEntrada'), sp = $('#simPrazo'), sj = $('#simJuros'), sel = $('#simProp');
sel.innerHTML = PROPS.map(p => `<option value="${p.id}">${esc(p.titulo)} · ${mi(p.preco)}</option>`).join('') + '<option value="">Outro valor</option>';
const setSimProp = id => { sel.value = id; const p = byId(id); if (p) sv.value = p.preco; sim(); };
sel.addEventListener('change', () => { const p = byId(sel.value); if (p) sv.value = p.preco; sim(); });
sv.addEventListener('input', () => { sel.value = ''; sim(); });
[se, sp, sj].forEach(r => r.addEventListener('input', sim));
const fill = r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%');
let simData = null;
function sim() {
  [sv, se, sp, sj].forEach(fill);
  const V = +sv.value, e = se.value / 100, n = +sp.value, a = +sj.value / 100;
  const P = V * (1 - e), i = Math.pow(1 + a, 1 / 12) - 1;
  const pmt = P * i / (1 - Math.pow(1 + i, -n));
  const am = P / n, sac1 = am + P * i, sacN = am + am * i;
  const jurosSac = i * P * (n + 1) / 2, jurosPrice = pmt * n - P;
  $('#oValor').textContent = brl(V);
  $('#oEntrada').textContent = `${se.value}% · ${brl(V * e)}`;
  $('#oPrazo').textContent = `${n} meses · ${n / 12} anos`;
  $('#oJuros').textContent = (+sj.value).toLocaleString('pt-BR', { minimumFractionDigits: 1 }) + '% a.a.';
  $('#rSac').textContent = brl(sac1);
  $('#rSacLast').textContent = `cai até ${brl(sacN)} na última`;
  $('#rPrice').textContent = brl(pmt);
  $('#rRenda').textContent = brl(Math.max(sac1, pmt) / .3);
  $('#simNote').textContent = `Financiando ${brl(P)}, você paga cerca de ${mi(jurosSac)} de juros no SAC e ${mi(jurosPrice)} na Price, ${mi(jurosPrice - jurosSac)} a mais. Não inclui seguros, taxas nem ITBI.`;
  simData = { P, n, i, pmt, am };
  drawSim();
}
const simSvg = $('#simSvg'), simFig = $('#simFig');
function drawSim() {
  if (!simData) return;
  const { P, n, i, pmt, am } = simData, W = simFig.clientWidth, H = simFig.clientHeight;
  if (!W) return;
  const m = { l: 62, r: 64, t: 18, b: 34 }, w = W - m.l - m.r, h = H - m.t - m.b;
  const X = k => m.l + k / n * w, Y = v => m.t + h - v / P * h;
  const pts = (f) => { let d = ''; const step = Math.max(1, Math.floor(n / 90)); for (let k = 0; k <= n; k += step) d += (d ? 'L' : 'M') + X(k).toFixed(1) + ',' + Y(f(k)).toFixed(1); return d + 'L' + X(n) + ',' + Y(0); };
  const priceBal = k => P * (Math.pow(1 + i, n) - Math.pow(1 + i, k)) / (Math.pow(1 + i, n) - 1);
  const sacBal = k => P - am * k;
  const ticksY = [0, .25, .5, .75, 1];
  const years = n / 12, ystep = years > 20 ? 10 : 5;
  let xt = ''; for (let y = 0; y <= years; y += ystep) xt += `<text x="${X(y * 12)}" y="${H - 10}" text-anchor="middle">${y === 0 ? 'hoje' : y + ' anos'}</text>`;
  const mid = Math.round(n * .45);
  simSvg.innerHTML = `
    ${ticksY.map(t => `<line x1="${m.l}" x2="${m.l + w}" y1="${Y(P * t)}" y2="${Y(P * t)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(P * t) + 4}" text-anchor="end">${t === 0 ? '0' : mi(P * t)}</text>`).join('')}
    ${xt}
    <path d="${pts(priceBal)}L${X(0)},${Y(0)}Z" fill="var(--aqua)" opacity=".16"/>
    <path d="${pts(priceBal)}" fill="none" stroke="var(--aqua)" stroke-width="3"/>
    <path d="${pts(sacBal)}" fill="none" stroke="var(--deep)" stroke-width="3" stroke-dasharray="1 0"/>
    <text x="${X(mid) + 8}" y="${Y(priceBal(mid)) - 10}" style="fill:var(--ink);font-weight:600">Price</text>
    <text x="${X(mid) - 8}" y="${Y(sacBal(mid)) + 22}" text-anchor="end" style="fill:var(--ink);font-weight:600">SAC</text>
    <text x="${m.l + w}" y="${m.t + 4}" text-anchor="end">Saldo devedor</text>`;
}
new ResizeObserver(drawSim).observe(simFig);
setSimProp('apto-moema');

/* ---------- contato ---------- */
$('#cProp').innerHTML = '<option value="">Ainda não sei</option>' + PROPS.map(p => `<option value="${p.id}">${esc(p.titulo)} · ${esc(p.bairro)}</option>`).join('');
const days = []; const d0 = new Date();
for (let k = 1; days.length < 6; k++) { const d = new Date(d0); d.setDate(d0.getDate() + k); if (d.getDay() !== 0) days.push(d); }
$('#cDays').innerHTML = days.map((d, i) => `<label><input type="radio" name="dia" value="${d.toISOString().slice(0, 10)}" ${i === 0 ? 'checked' : ''}><span>${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}<small>${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small></span></label>`).join('');
$('#cTel').addEventListener('input', e => {
  const v = e.target.value.replace(/\D/g, '').slice(0, 11);
  e.target.value = v.length > 6 ? `(${v.slice(0, 2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}` : v.length > 2 ? `(${v.slice(0, 2)}) ${v.slice(2)}` : v;
});
$('#cform').addEventListener('submit', e => {
  e.preventDefault();
  const nome = $('#cNome').value.trim(), tel = $('#cTel').value.replace(/\D/g, '');
  if (!nome || tel.length < 10) { $('#cErr').hidden = false; const f = $('#cformIn'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return; }
  $('#cErr').hidden = true;
  const p = byId($('#cProp').value), dia = $('input[name=dia]:checked');
  const dTxt = dia ? new Date(dia.value + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  $('#cDoneTxt').textContent = `${nome.split(' ')[0]}, anotamos ${p ? 'a visita ao ' + p.titulo.toLowerCase() : 'seu contato'} para ${dTxt}. Este é um site de demonstração, então nada foi enviado. No site real, o pedido chegaria ao WhatsApp do corretor.`;
  $('#cformIn').hidden = true; $('#cDone').hidden = false;
});
$('#cAgain').addEventListener('click', () => { $('#cDone').hidden = true; $('#cformIn').hidden = false; });

/* ---------- toast ---------- */
let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200); }
window.atriumToast = toast;

watchReveals();
onScroll();
startLoader();
}
