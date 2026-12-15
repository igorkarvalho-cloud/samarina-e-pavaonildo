/* Voo pelo mundo: a criança pilota o aviãozinho (o Pavãonildo vai de copiloto) do aeroporto de onde está
   até o país que escolheu. Decola segurando a seta para cima, desvia de balões, aves, raios e ventos,
   passa por dentro dos anéis dourados e, perto do país, pousa na pista do aeroporto.
   Sem derrota: ao bater, o avião balança, perde um pouco de velocidade e o Pavãonildo dá força.
   Se o pouso sai torto, o avião arremete e tenta de novo. */
(function () {
  'use strict';
  let api, C, T, raiz, cv, renderer, scene, camera, clock, raf = 0;
  let est = null, audio = null, piloto = null;
  const $ = s => raiz.querySelector(s);
  const LIM = {x: 9, yMin: -4.5, yMax: 6};
  const ALT = 42;          /* altura do voo de cruzeiro */
  const LARG_PISTA = 9;    /* largura da pista */
  const dados = () => { const P = api.P(); return (P.vooMundo ||= {de: 'br', feitos: {}, efeitos: true, musica: true}); };
  const band = k => `<img src="img/bandeiras/${k}.svg" alt="">`;
  const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- falas do copiloto ---------- */
  let ultimaFala = 0;
  function copiloto(t, forcar = false) {
    const agora = performance.now();
    if (!forcar && agora - ultimaFala < 6000) return;
    ultimaFala = agora;
    const b = $('#mj-fala'); if (b) { b.querySelector('p').textContent = t; b.classList.add('ativo'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('ativo'), 5000); }
    api.pararFala(); api.falar(t);
  }

  /* ---------- abrir / fechar ---------- */
  function abrir(_api, pl) {
    api = _api; C = api.C; T = window.THREE; piloto = pl;
    document.body.classList.add('em-expedicao');
    raiz = document.createElement('div'); raiz.className = 'mj vo'; raiz.id = 'mj';
    document.body.appendChild(raiz);
    escolherPais();
  }
  function fechar() {
    pararJogo(); pararAudio(); api.pararFala();
    raiz && raiz.remove(); raiz = null; document.body.classList.remove('em-expedicao');
    api.inicio();
  }
  const casa = () => `<button class="ico xp-ico" id="mj-casa" aria-label="Voltar">${api.ICON_CASA}</button>`;

  /* ---------- 1. escolher o país ---------- */
  function escolherPais() {
    pararJogo(); pararAudio(); api.pararFala();
    const D = dados(), de = D.de;
    raiz.innerHTML = `<div class="vo-fundo"></div>
      <div class="xp-topo">${casa()}<h2>Para qual país vamos voar?</h2></div>
      <div class="mj-lista vo-lista">${C.ROTA.map((k, i) => { const f = D.feitos[k];
        return `<button class="mj-planeta vo-pais ${k === de ? 'aqui' : ''} ${f ? 'feita' : ''}" data-k="${k}" style="--i:${i}" ${k === de ? 'disabled' : ''}>${band(k)}<b>${C.PAISES[k].so}</b>
          ${k === de ? '<small>Você está aqui</small>' : `<span class="mj-estrelas">${[1, 2, 3].map(n => `<i class="${f && f.estrelas >= n ? 'on' : ''}"></i>`).join('')}</span>`}</button>`; }).join('')}</div>`;
    $('#mj-casa').onclick = fechar;
    raiz.querySelectorAll('.vo-pais:not([disabled])').forEach(b => b.onclick = () => briefing(b.dataset.k));
    api.falar(`${piloto.nome}, para qual país vamos voar hoje? Toca na bandeira!`);
  }

  /* ---------- 2. apresentação do voo ---------- */
  function briefing(k) {
    api.pararFala();
    const p = C.PAISES[k], de = C.PAISES[dados().de];
    const fala = `Vamos voar ${C.em(de.nome).startsWith('em ') ? 'de ' + de.nome : C.de(de.nome)} até ${p.nome}! Comandante ${piloto.nome}, segura a setinha para cima para o avião correr na pista e decolar!`;
    raiz.innerHTML = `<div class="vo-fundo"></div>
      <div class="xp-topo">${casa()}<h2>Voo para ${p.so}</h2></div>
      <div class="mj-brief vo-brief"><div class="vo-rota">${band(dados().de)}<span class="vo-tracejado"><img src="img/aviao-${piloto.id}.webp" alt=""></span>${band(k)}</div>
        <div class="mj-brief-trip"><img src="${piloto.img}" alt="${piloto.nome}"><img src="img/cena/piloto-pav.webp" alt="Pavãonildo"></div>
        <p>${p.so}</p>
        <div class="mj-brief-botoes"><button class="xp-bt" id="mj-voltar">‹ Outro país</button><button class="xp-bt xp-pousar" id="mj-decolar">Ir para a pista!</button></div></div>`;
    $('#mj-casa').onclick = fechar; $('#mj-voltar').onclick = escolherPais;
    $('#mj-decolar').onclick = () => iniciarJogo(k);
    api.falar(fala);
  }

  /* ---------- 3. o jogo ---------- */
  function iniciarJogo(k) {
    pararJogo(); api.pararFala();
    const D = dados();
    raiz.innerHTML = `<canvas id="mj-cv"></canvas><div class="vo-chuva" aria-hidden="true"></div><div class="vo-nuvem" aria-hidden="true"></div><div class="vo-flash" aria-hidden="true"></div>
      <div class="mj-hud">
        <div class="mj-hud-topo">
          <button class="xp-bt mj-pq" id="mj-mapa" aria-label="Escolher outro país">${api.ICON_CASA}</button>
          <div class="mj-prog">${band(D.de)}<div class="mj-barra"><i id="mj-barra"></i></div>${band(k)}</div>
          <div class="vo-aneis" aria-label="Anéis dourados"><i></i><b id="vo-aneis">0</b></div>
        </div>
        <div class="mj-hud-lado">
          <button class="xp-bt mj-pq" id="mj-pausa" aria-label="Pausar">❚❚</button>
          <button class="xp-bt mj-pq ${D.musica ? '' : 'off'}" id="mj-musica" aria-label="Música">♪</button>
          <button class="xp-bt mj-pq ${D.efeitos ? '' : 'off'}" id="mj-efeitos" aria-label="Efeitos sonoros">🔊</button>
        </div>
        <p class="mj-destino" id="vo-status">Aeroporto</p>
        <div class="vo-velocimetro" id="vo-vel" hidden><span>Velocidade</span><div><i id="vo-vel-i"></i><b class="vo-marca"></b></div></div>
        <div class="vo-guia" id="vo-guia" hidden><span class="vg-lado" id="vg-lado"></span><div class="vg-papi" id="vg-papi"><i></i><i></i><i></i><i></i></div><span class="vg-alt" id="vg-alt"></span></div>
      </div>
      <div class="mj-fala" id="mj-fala"><img src="img/cena/piloto-pav.webp" alt=""><p></p></div>
      <div class="mj-setas mj-cruz"><button class="c-cima" data-d="cima" aria-label="Subir">▲</button><button class="c-esq" data-d="esquerda" aria-label="Esquerda">◀</button><span class="c-meio" aria-hidden="true"></span><button class="c-dir" data-d="direita" aria-label="Direita">▶</button><button class="c-baixo" data-d="baixo" aria-label="Descer">▼</button></div>
      <div class="mj-pausado" id="mj-pausado" hidden><button class="xp-bt xp-pousar" id="mj-continuar">▶ Continuar</button><button class="xp-bt" id="mj-sair">Escolher outro país</button></div>`;
    cv = $('#mj-cv');
    $('#mj-mapa').onclick = escolherPais;
    $('#mj-pausa').onclick = () => pausar(true);
    $('#mj-continuar').onclick = () => pausar(false);
    $('#mj-sair').onclick = escolherPais;
    $('#mj-musica').onclick = e => { D.musica = !D.musica; api.salvar(); e.currentTarget.classList.toggle('off', !D.musica); ajustarAudio(); };
    $('#mj-efeitos').onclick = e => { D.efeitos = !D.efeitos; api.salvar(); e.currentTarget.classList.toggle('off', !D.efeitos); ajustarAudio(); };
    ligarControles();
    try { montar3D(k); } catch (e) { console.warn(e); raiz.insertAdjacentHTML('beforeend', '<p class="mj-erro">Este aparelho não conseguiu abrir o jogo em 3D.</p>'); return; }
    iniciarAudio();
    copiloto(`Comandante ${piloto.nome}, segura a setinha para cima para acelerar e decolar!`, true);
    raf = requestAnimationFrame(quadro);
  }
  function pararJogo() {
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('keydown', teclaDown); removeEventListener('keyup', teclaUp);
    document.removeEventListener('visibilitychange', visibilidade);
    removeEventListener('resize', ajustar);
    try { renderer && renderer.dispose(); } catch (e) {}
    renderer = null; est = null;
  }

  /* ---------- controles: setas na tela, teclado e arrastar o dedo na tela ---------- */
  const dir = {cima: false, baixo: false, esquerda: false, direita: false};
  const toque = {ativo: false, x0: 0, y0: 0, dx: 0, dy: 0};
  const TECLAS = {ArrowUp: 'cima', ArrowDown: 'baixo', ArrowLeft: 'esquerda', ArrowRight: 'direita', w: 'cima', s: 'baixo', a: 'esquerda', d: 'direita'};
  function teclaDown(e) { const d = TECLAS[e.key]; if (d) { dir[d] = true; e.preventDefault(); } else if (e.key === ' ' || e.key === 'p') pausar(!est?.pausado); }
  function teclaUp(e) { const d = TECLAS[e.key]; if (d) dir[d] = false; }
  function visibilidade() { if (document.hidden && est && !est.pausado) pausar(true); }
  function ligarControles() {
    Object.keys(dir).forEach(k => dir[k] = false);
    raiz.querySelectorAll('.mj-setas button').forEach(b => {
      const d = b.dataset.d;
      const on = e => { e.preventDefault(); dir[d] = true; b.classList.add('apertado'); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
      const off = () => { dir[d] = false; b.classList.remove('apertado'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
    /* arrastar o dedo em qualquer lugar da tela funciona como um manche */
    cv.addEventListener('pointerdown', e => { toque.ativo = true; toque.x0 = e.clientX; toque.y0 = e.clientY; toque.dx = toque.dy = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { if (!toque.ativo) return; toque.dx = Math.max(-1, Math.min(1, (e.clientX - toque.x0) / 90)); toque.dy = Math.max(-1, Math.min(1, (toque.y0 - e.clientY) / 90)); });
    const solta = () => { toque.ativo = false; toque.dx = toque.dy = 0; };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    addEventListener('keydown', teclaDown); addEventListener('keyup', teclaUp);
    document.addEventListener('visibilitychange', visibilidade);
  }
  const eixoX = () => Math.max(-1, Math.min(1, (dir.direita ? 1 : 0) - (dir.esquerda ? 1 : 0) + toque.dx));
  const eixoY = () => Math.max(-1, Math.min(1, (dir.cima ? 1 : 0) - (dir.baixo ? 1 : 0) + toque.dy));
  function pausar(sim) {
    if (!est) return;
    est.pausado = sim; $('#mj-pausado').hidden = !sim;
    if (sim) { api.pararFala(); audio && audio.ctx.suspend(); } else { audio && audio.ctx.resume(); clock.getDelta(); }
  }

  /* ---------- texturas desenhadas na hora ---------- */
  function canvasTex(w, h, desenha, repetir) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; desenha(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (repetir) { t.wrapS = t.wrapT = T.RepeatWrapping; } return t;
  }
  let sem = 99; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const texCeu = () => canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f6fd8'); gr.addColorStop(0.45, '#7cc0f5'); gr.addColorStop(0.62, '#dff1ff'); gr.addColorStop(1, '#bfe3ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const texNuvem = (escura) => canvasTex(256, 256, (g) => {
    for (let i = 0; i < 14; i++) {
      const x = 50 + rnd() * 156, y = 80 + rnd() * 100, r = 30 + rnd() * 50;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, escura ? 'rgba(90,96,120,.95)' : 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, escura ? 'rgba(80,86,110,.7)' : 'rgba(248,250,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
  });
  /* o chão visto do alto: mar azul com ilhas, praias e campos */
  const texChao = () => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2a86c9'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 14, 1.5); }
    for (let i = 0; i < 7; i++) {
      const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 70;
      for (const [cor, k] of [['#e9d8a6', 1.12], ['#5fbf7a', 1], ['#3f9e5d', 0.7], ['#8a7a4e', 0.3]]) {
        g.fillStyle = cor; g.beginPath();
        for (let a = 0; a <= 24; a++) { const ang = a / 24 * Math.PI * 2, rr = r * k * (0.75 + 0.25 * Math.sin(ang * 3 + i) + 0.1 * Math.cos(ang * 7)); const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr; a ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.fill();
      }
    }
  }, true);
  const texGrama = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6cbf5e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? '#5aa84f' : '#7fcf6c'; g.fillRect(rnd() * w, rnd() * h, 2, 4); } }, true);
  /* pista: asfalto, faixa do meio tracejada, faixas de cabeceira e o número da pista */
  const texPista = () => canvasTex(128, 1024, (g, w, h) => {
    g.fillStyle = '#4a4d55'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.fillStyle = '#fff'; g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h);
    for (let y = 120; y < h - 120; y += 60) g.fillRect(w / 2 - 3, y, 6, 32);
    for (const y0 of [8, h - 64]) for (let x = 14; x < w - 14; x += 14) g.fillRect(x, y0, 8, 56);
    g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('09', w / 2, h - 80);
  });
  function texBrilho(cor) {
    return canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, cor); gr.addColorStop(0.3, cor); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  }
  /* bandeira do país (svg) desenhada num canvas para virar textura */
  function texBandeira(k) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 256, 192); t.needsUpdate = true; }; im.src = `img/bandeiras/${k}.svg`;
    return t;
  }
  function rostoSprite(arq, s) {
    const t = new T.TextureLoader().load(arq); t.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false})); sp.scale.setScalar(s); return sp;
  }

  /* ---------- o aviãozinho monomotor (asa alta, trem fixo, hélice na frente) ---------- */
  function criarAviao() {
    const g = new T.Group(), cor = piloto.id === 'nicolas' ? 0x2f6be0 : 0x8f3fd0;
    const branco = new T.MeshStandardMaterial({color: 0xf7f7fb, roughness: 0.35, metalness: 0.2});
    const faixa = new T.MeshStandardMaterial({color: cor, roughness: 0.4, metalness: 0.2});
    const vidro = new T.MeshStandardMaterial({color: 0x1d2b4a, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.55});
    const escuro = new T.MeshStandardMaterial({color: 0x2a2c33, roughness: 0.6});
    const cromo = new T.MeshStandardMaterial({color: 0xd8dde6, roughness: 0.15, metalness: 0.95});
    const corpo = new T.Mesh(new T.CapsuleGeometry(0.62, 2.6, 8, 18), branco); corpo.rotation.x = Math.PI / 2; corpo.scale.set(1, 1, 0.92); g.add(corpo);
    const listra = new T.Mesh(new T.CapsuleGeometry(0.635, 2.2, 6, 18), faixa); listra.rotation.x = Math.PI / 2; listra.scale.set(1, 1, 0.25); listra.position.set(0, -0.12, 0.25); g.add(listra);
    const cauda = new T.Mesh(new T.ConeGeometry(0.5, 1.8, 16), branco); cauda.rotation.x = Math.PI / 2; cauda.position.set(0, 0.12, 2.6); g.add(cauda);
    /* cabine com janelas; os rostos da criança e do Pavãonildo aparecem lá dentro */
    const cab = new T.Mesh(new T.BoxGeometry(1.08, 0.62, 1.5), vidro); cab.position.set(0, 0.6, -0.35); g.add(cab);
    const teto = new T.Mesh(new T.BoxGeometry(1.12, 0.08, 1.6), branco); teto.position.set(0, 0.93, -0.35); g.add(teto);
    const kid = rostoSprite(piloto.img, 0.62); kid.position.set(-0.24, 0.62, -0.62); g.add(kid);
    const pav = rostoSprite('img/cena/piloto-pav.webp', 0.58); pav.position.set(0.26, 0.62, -0.3); g.add(pav);
    /* asa alta, com pontas coloridas e escoras */
    const asa = new T.Mesh(new T.BoxGeometry(9, 0.12, 1.15), branco); asa.position.set(0, 1.0, -0.25); g.add(asa);
    for (const s of [-1, 1]) {
      const ponta = new T.Mesh(new T.BoxGeometry(0.9, 0.14, 1.18), faixa); ponta.position.set(s * 4.1, 1.0, -0.25); g.add(ponta);
      const escora = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.2, 6), branco); escora.position.set(s * 1.3, 0.25, -0.1); escora.rotation.z = s * 1.1; g.add(escora);
    }
    /* leme e profundor */
    const leme = new T.Mesh(new T.BoxGeometry(0.08, 1.2, 0.9), faixa); leme.position.set(0, 0.75, 3.05); leme.rotation.x = -0.35; g.add(leme);
    const prof = new T.Mesh(new T.BoxGeometry(2.8, 0.07, 0.7), branco); prof.position.set(0, 0.2, 3.1); g.add(prof);
    /* nariz, cone cromado e hélice */
    const nariz = new T.Mesh(new T.CylinderGeometry(0.5, 0.62, 0.5, 18), branco); nariz.rotation.x = Math.PI / 2; nariz.position.z = -1.85; g.add(nariz);
    const cone = new T.Mesh(new T.ConeGeometry(0.24, 0.5, 18), cromo); cone.rotation.x = -Math.PI / 2; cone.position.z = -2.3; g.add(cone);
    const helice = new T.Group(); helice.position.z = -2.15;
    for (const s of [-1, 1]) { const pa = new T.Mesh(new T.BoxGeometry(0.16, 1.15, 0.05), escuro); pa.position.y = s * 0.6; helice.add(pa); const pt = new T.Mesh(new T.BoxGeometry(0.17, 0.2, 0.06), faixa); pt.position.y = s * 1.1; helice.add(pt); }
    g.add(helice);
    const disco = new T.Mesh(new T.CircleGeometry(1.25, 32), new T.MeshBasicMaterial({color: 0x9aa0aa, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide})); disco.position.z = -2.17; g.add(disco);
    /* trem de pouso fixo com carenagens */
    const rodas = new T.Group();
    for (const [x, z] of [[-0.9, 0.1], [0.9, 0.1], [0, -1.55]]) {
      const perna = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 6), cromo); perna.position.set(x * 0.8, -0.75, z); perna.rotation.z = x * 0.35; rodas.add(perna);
      const roda = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.16, 14), escuro); roda.rotation.z = Math.PI / 2; roda.position.set(x, -1.1, z); rodas.add(roda);
      const car = new T.Mesh(new T.SphereGeometry(0.3, 14, 10), faixa); car.scale.set(0.6, 0.75, 1.35); car.position.set(x, -1.02, z); rodas.add(car);
    }
    g.add(rodas);
    /* luzes nas pontas das asas (verde e vermelha) */
    const luzV = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(80,255,120,1)'), blending: T.AdditiveBlending, transparent: true, depthWrite: false})); luzV.position.set(4.55, 1, -0.3); luzV.scale.setScalar(0.6); g.add(luzV);
    const luzR = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(255,70,70,1)'), blending: T.AdditiveBlending, transparent: true, depthWrite: false})); luzR.position.set(-4.55, 1, -0.3); luzR.scale.setScalar(0.6); g.add(luzR);
    g.scale.setScalar(0.62);
    return {g, helice, disco, luzes: [luzV, luzR]};
  }

  /* ---------- aeroporto: pista, luzes, torre, terminal, biruta, bandeira e árvores ---------- */
  function criarAeroporto(k) {
    const g = new T.Group(), COMP = 260;
    const grama = new T.Mesh(new T.PlaneGeometry(420, 900), new T.MeshStandardMaterial({map: texGrama(), roughness: 1}));
    grama.material.map.repeat.set(30, 60); grama.rotation.x = -Math.PI / 2; grama.position.set(0, -0.02, -COMP / 2); g.add(grama);
    const pista = new T.Mesh(new T.PlaneGeometry(LARG_PISTA, COMP), new T.MeshStandardMaterial({map: texPista(), roughness: 0.9}));
    pista.rotation.x = -Math.PI / 2; pista.position.set(0, 0, -COMP / 2); g.add(pista);
    const luz = (x, z, cor, s = 0.9) => { const l = new T.Sprite(new T.SpriteMaterial({map: texBrilho(cor), blending: T.AdditiveBlending, transparent: true, depthWrite: false})); l.position.set(x, 0.25, z); l.scale.setScalar(s); g.add(l); return l; };
    for (let z = 0; z > -COMP; z -= 14) { luz(-LARG_PISTA / 2 - 0.6, z, 'rgba(255,250,220,1)'); luz(LARG_PISTA / 2 + 0.6, z, 'rgba(255,250,220,1)'); }
    for (let x = -LARG_PISTA / 2; x <= LARG_PISTA / 2; x += 1.5) luz(x, 0.5, 'rgba(90,255,120,1)', 1);
    /* luzes de aproximação piscando antes da cabeceira */
    const piscas = [];
    for (let i = 1; i <= 8; i++) piscas.push(luz(0, i * 9, 'rgba(255,255,255,1)', 1.6));
    /* PAPI: 4 luzes ao lado da pista que mostram se a descida está certa */
    const papi = [];
    for (let i = 0; i < 4; i++) papi.push(luz(-LARG_PISTA / 2 - 3 - i * 1.2, -18, 'rgba(255,255,255,1)', 1.3));
    /* terminal com vidros, torre de controle, hangar e a bandeira do país */
    const matPredio = new T.MeshStandardMaterial({color: 0xe9e6f0, roughness: 0.7});
    const matVidro = new T.MeshStandardMaterial({color: 0x5aa7e0, roughness: 0.15, metalness: 0.5});
    const term = new T.Mesh(new T.BoxGeometry(14, 5, 40), matPredio); term.position.set(30, 2.5, -110); g.add(term);
    const vid = new T.Mesh(new T.BoxGeometry(0.3, 2.4, 36), matVidro); vid.position.set(22.9, 3, -110); g.add(vid);
    const torre = new T.Mesh(new T.CylinderGeometry(1.4, 1.8, 16, 14), matPredio); torre.position.set(24, 8, -70); g.add(torre);
    const cabTorre = new T.Mesh(new T.CylinderGeometry(3, 2.4, 2.6, 14), matVidro); cabTorre.position.set(24, 17, -70); g.add(cabTorre);
    const tetoTorre = new T.Mesh(new T.CylinderGeometry(3.3, 3.3, 0.5, 14), matPredio); tetoTorre.position.set(24, 18.5, -70); g.add(tetoTorre);
    const hangar = new T.Mesh(new T.CylinderGeometry(7, 7, 18, 16, 1, false, 0, Math.PI), new T.MeshStandardMaterial({color: 0xb8bec9, roughness: 0.6, metalness: 0.4, side: T.DoubleSide}));
    hangar.rotation.z = Math.PI / 2; hangar.rotation.y = Math.PI / 2; hangar.position.set(-28, 0, -150); g.add(hangar);
    const mastro = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 12, 8), new T.MeshStandardMaterial({color: 0xdddddd, metalness: 0.6, roughness: 0.3})); mastro.position.set(15, 6, -40); g.add(mastro);
    const bandeira = new T.Mesh(new T.PlaneGeometry(5, 3.6, 10, 1), new T.MeshStandardMaterial({map: texBandeira(k), side: T.DoubleSide, roughness: 0.8}));
    bandeira.position.set(17.6, 10, -40); g.add(bandeira);
    const biruta = new T.Mesh(new T.ConeGeometry(0.6, 3, 12, 1, true), new T.MeshStandardMaterial({color: 0xff7a1a, side: T.DoubleSide})); biruta.rotation.z = Math.PI / 2; biruta.position.set(-10, 5, -30); g.add(biruta);
    const posteB = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 5, 6), new T.MeshStandardMaterial({color: 0xcccccc})); posteB.position.set(-8.6, 2.5, -30); g.add(posteB);
    /* árvores em volta */
    const matCopa = new T.MeshStandardMaterial({color: 0x2f8f4e, roughness: 1, flatShading: true}), matTronco = new T.MeshStandardMaterial({color: 0x7a5230});
    const geoCopa = new T.ConeGeometry(2.4, 6, 7), geoTronco = new T.CylinderGeometry(0.3, 0.4, 1.6, 6);
    for (let i = 0; i < 70; i++) {
      const lado = rnd() < 0.5 ? -1 : 1, x = lado * (18 + rnd() * 120), z = 40 - rnd() * 400;
      if (Math.abs(x) < 40 && z < -50 && z > -170) continue;
      const s = 0.7 + rnd() * 0.8;
      const co = new T.Mesh(geoCopa, matCopa); co.scale.setScalar(s); co.position.set(x, 3.8 * s, z); g.add(co);
      const tr = new T.Mesh(geoTronco, matTronco); tr.scale.setScalar(s); tr.position.set(x, 0.8 * s, z); g.add(tr);
    }
    return {g, piscas, papi, bandeira, comp: COMP};
  }

  /* ---------- montar a cena ---------- */
  function montar3D(k) {
    try { renderer = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
    catch (e) { renderer = new T.WebGLRenderer({canvas: cv, antialias: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false}); }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    scene = new T.Scene();
    scene.fog = new T.Fog(0xcfe8ff, 140, 520);
    camera = new T.PerspectiveCamera(60, 1, 0.1, 2500);
    clock = new T.Clock();
    scene.add(new T.HemisphereLight(0xdff0ff, 0x6a8f5a, 1.1));
    const sol = new T.DirectionalLight(0xfff4dd, 2.2); sol.position.set(-30, 60, 20); scene.add(sol);
    const ceu = new T.Mesh(new T.SphereGeometry(1200, 24, 16), new T.MeshBasicMaterial({map: texCeu(), side: T.BackSide, fog: false})); scene.add(ceu);
    const solSp = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(255,240,190,1)'), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false})); solSp.position.set(-300, 260, -900); solSp.scale.setScalar(260); scene.add(solSp);
    /* chão lá embaixo (mar e ilhas), que vai passando */
    const texC = texChao(); texC.repeat.set(6, 6);
    const chao = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshStandardMaterial({map: texC, roughness: 1})); chao.rotation.x = -Math.PI / 2; scene.add(chao);
    /* nuvens de enfeite lá embaixo e dos lados (sensação de velocidade) */
    const texN = texNuvem(false), texNE = texNuvem(true);
    const enfeites = [];
    for (let i = 0; i < 26; i++) {
      const sp = new T.Sprite(new T.SpriteMaterial({map: texN, transparent: true, depthWrite: false, opacity: 0.9}));
      sp.scale.set(40 + rnd() * 40, 22 + rnd() * 16, 1); sp.position.set((rnd() - 0.5) * 360, -20 - rnd() * 18, -rnd() * 520); scene.add(sp); enfeites.push(sp);
    }
    const aviao = criarAviao(); scene.add(aviao.g);
    const de = dados().de;
    const aeroIni = criarAeroporto(de); scene.add(aeroIni.g);
    const dist = Math.hypot((C.PAISES[de].x - C.PAISES[k].x) * 2.27, C.PAISES[de].y - C.PAISES[k].y);
    est = {k, aviao, chao, texC, enfeites, texN, texNE, aeroIni, aero: null,
      fase: 'pista', t: 0, x: 0, y: 0, vx: 0, vy: 0, alt: 0, vel: 0, dist: 0, dur: Math.max(45, Math.min(80, 30 + dist * 0.35)),
      obst: [], proxSpawn: 3, vento: null, nuvemT: 0, chuvaT: 0, aneis: 0, batidas: 0, treme: 0, invul: 0, semBater: 0, dif: 0.8,
      chegando: false, pausado: false, tentativas: 0, girar: 0};
    ajustar(); addEventListener('resize', ajustar);
    posicionarCamera(1);
  }
  function ajustar() {
    if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 74 : 60; camera.updateProjectionMatrix();
    LIM.x = camera.aspect < 1 ? 5 : 9;
  }

  /* ---------- obstáculos do céu ---------- */
  function sortearTipo() {
    const r = Math.random(), t = est.t;
    if (r < 0.24) return 'anel';
    if (r < 0.42) return 'nuvem';
    if (r < 0.58) return 'balao';
    if (r < 0.74) return 'aves';
    if (r < 0.86 && t > 12) return 'tempestade';
    if (r < 0.95 && t > 8 && !est.vento) return 'vento';
    return 'balao';
  }
  const CORES_BALAO = [['#E5484D', '#F7CF55'], ['#8652C7', '#40C9C6'], ['#2F6BE0', '#fff'], ['#2DB36F', '#F4892A'], ['#F49AC1', '#fff']];
  function criarObstaculo() {
    const E = est, tipo = sortearTipo(), z = -300;
    const o = {tipo, g: new T.Group(), r: 1.5, vz: 1, passou: false, avisado: false};
    let x = (Math.random() - 0.5) * LIM.x * 2.2, y = LIM.yMin + Math.random() * (LIM.yMax - LIM.yMin);
    /* metade dos desafios vem bem na frente do avião, para ela precisar desviar */
    if (tipo !== 'nuvem' && tipo !== 'vento' && Math.random() < 0.55) { x = E.x + (Math.random() - 0.5) * 2; y = E.y + (Math.random() - 0.5) * 1.6; }
    if (tipo === 'anel') {
      o.r = 2.2; const m = new T.Mesh(new T.TorusGeometry(2.2, 0.28, 10, 32), new T.MeshStandardMaterial({color: 0xf7cf55, emissive: 0x8a5a00, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3}));
      o.g.add(m); o.malha = m;
      const br = new T.Sprite(new T.SpriteMaterial({map: E.texAnel || (E.texAnel = texBrilho('rgba(255,220,120,1)')), blending: T.AdditiveBlending, transparent: true, opacity: 0.5, depthWrite: false})); br.scale.setScalar(7); o.g.add(br);
    } else if (tipo === 'nuvem') {
      o.r = 4; for (let i = 0; i < 4; i++) { const sp = new T.Sprite(new T.SpriteMaterial({map: E.texN, transparent: true, depthWrite: false, opacity: 0.95})); sp.scale.set(12 + Math.random() * 6, 8 + Math.random() * 4, 1); sp.position.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 6); o.g.add(sp); }
    } else if (tipo === 'balao') {
      o.r = 1.9; const [c1, c2] = CORES_BALAO[Math.floor(Math.random() * CORES_BALAO.length)];
      const tx = canvasTex(256, 128, (g2) => { for (let i = 0; i < 8; i++) { g2.fillStyle = i % 2 ? c1 : c2; g2.fillRect(i * 32, 0, 32, 128); } });
      const env = new T.Mesh(new T.SphereGeometry(1.9, 20, 14), new T.MeshStandardMaterial({map: tx, roughness: 0.6})); env.scale.set(1, 1.2, 1); env.position.y = 1; o.g.add(env);
      const cesto = new T.Mesh(new T.BoxGeometry(0.7, 0.55, 0.7), new T.MeshStandardMaterial({color: 0x8a5a2b})); cesto.position.y = -1.6; o.g.add(cesto);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.6, 4), new T.MeshBasicMaterial({color: 0x553311})); c.position.set(a * 0.45, -0.75, b * 0.45); o.g.add(c); }
      o.flutua = Math.random() * 6;
    } else if (tipo === 'aves') {
      o.r = 1.8; o.asas = [];
      const mat = new T.MeshBasicMaterial({color: 0x2a2a35, side: T.DoubleSide});
      for (let i = 0; i < 5; i++) {
        const ave = new T.Group(), off = Math.abs(i - 2);
        for (const s of [-1, 1]) { const asa = new T.Mesh(new T.PlaneGeometry(0.9, 0.25), mat); asa.position.x = s * 0.45; asa.rotation.x = -Math.PI / 2; const piv = new T.Group(); piv.add(asa); piv.userData.s = s; ave.add(piv); o.asas.push(piv); }
        ave.position.set((i - 2) * 1.1, 0, off * 1.2); o.g.add(ave);
      }
      o.g.rotation.y = Math.PI;
    } else if (tipo === 'tempestade') {
      o.r = 3.4; o.raio = 0;
      for (let i = 0; i < 4; i++) { const sp = new T.Sprite(new T.SpriteMaterial({map: E.texNE, transparent: true, depthWrite: false, opacity: 0.97})); sp.scale.set(13, 8, 1); sp.position.set((Math.random() - 0.5) * 5, 1 + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 5); o.g.add(sp); }
      /* gotas de chuva caindo embaixo da nuvem escura */
      const n = 120, pos = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) { const px = (Math.random() - 0.5) * 9, py = Math.random() * -14, pz = (Math.random() - 0.5) * 9; pos.set([px, py, pz, px - 0.1, py - 0.9, pz], i * 6); }
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(pos, 3));
      o.chuva = new T.LineSegments(gg, new T.LineBasicMaterial({color: 0xbfd6ff, transparent: true, opacity: 0.7})); o.g.add(o.chuva);
      /* o raio (aparece de vez em quando) */
      const pts = []; let px = 0, py = -1;
      for (let i = 0; i < 9; i++) { pts.push(new T.Vector3(px, py, 0)); px += (Math.random() - 0.5) * 1.6; py -= 1.5; }
      o.relampago = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: 0xfff7a0, transparent: true, opacity: 0}));
      o.g.add(o.relampago);
      y = Math.max(LIM.yMin + 1, Math.min(LIM.yMax, E.y + 1.5));
    } else if (tipo === 'vento') {
      o.r = 0; o.lado = Math.random() < 0.5 ? -1 : 1;
      const tx = E.texVento || (E.texVento = canvasTex(256, 64, g2 => { g2.strokeStyle = 'rgba(255,255,255,.85)'; g2.lineWidth = 5; g2.lineCap = 'round'; for (let i = 0; i < 3; i++) { g2.beginPath(); g2.moveTo(10, 16 + i * 16); g2.bezierCurveTo(90, 4 + i * 16, 160, 28 + i * 16, 246, 16 + i * 16); g2.stroke(); } }));
      for (let i = 0; i < 8; i++) { const sp = new T.Sprite(new T.SpriteMaterial({map: tx, transparent: true, depthWrite: false, opacity: 0.8})); sp.scale.set(6, 1.5, 1); sp.position.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 30); o.g.add(sp); }
      x = 0; y = 0;
    }
    o.g.position.set(x, y, z); scene.add(o.g); E.obst.push(o);
  }
  function removerObst(o) { scene.remove(o.g); }

  /* ---------- quadro a quadro ---------- */
  function quadro() {
    raf = requestAnimationFrame(quadro);
    if (!est || !renderer) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!est.pausado) atualizar(dt);
    posicionarCamera(dt);
    renderer.render(scene, camera);
  }
  function moverMundo(vz, dt) {
    const E = est;
    E.texC.offset.y += vz * dt / 400;
    E.enfeites.forEach(sp => { sp.position.z += vz * dt * 0.9; if (sp.position.z > 40) { sp.position.z -= 560; sp.position.x = (Math.random() - 0.5) * 360; } });
    E.chao.position.y = -E.alt - 1;
    E.enfeites.forEach(sp => sp.visible = E.alt > 12);
  }
  function animarAviao(dt, ax, ay) {
    const E = est, a = E.aviao;
    E.girar += dt * (8 + E.vel * 40);
    a.helice.rotation.z = E.girar; a.disco.material.opacity = Math.min(0.28, E.vel * 0.4);
    a.g.position.set(E.x, E.y, 0);
    a.g.rotation.z += ((-E.vx * 0.09) - a.g.rotation.z) * Math.min(1, dt * 6);
    a.g.rotation.x += ((E.vy * 0.07) - a.g.rotation.x) * Math.min(1, dt * 6);
    const pisca = Math.sin(performance.now() / 300) > 0.6; a.luzes.forEach(l => l.material.opacity = pisca ? 1 : 0.35);
  }
  function atualizar(dt) {
    const E = est; E.t += dt;
    if (E.fase === 'pista') return fasePista(dt);
    if (E.fase === 'cruzeiro') return faseCruzeiro(dt);
    if (E.fase === 'pouso') return fasePouso(dt);
    if (E.fase === 'solo') return faseSolo(dt);
  }
  /* a) decolagem: segurando a seta para cima o avião corre na pista e sobe */
  function fasePista(dt) {
    const E = est, ay = eixoY();
    $('#vo-vel').hidden = false;
    const acel = ay > 0 ? 0.32 : -0.08;
    E.vel = Math.max(0, Math.min(1, E.vel + acel * dt));
    $('#vo-vel-i').style.width = (E.vel * 100) + '%';
    const vz = E.vel * 70;
    E.aeroIni.g.position.z += vz * dt;
    E.alt = 0; E.y = -1.8; E.x += (0 - E.x) * dt;
    if (E.vel > 0.05 && !E.disseCorre) { E.disseCorre = true; som('motor'); }
    if (E.vel >= 0.72) {
      E.fase = 'cruzeiro'; E.tSubida = 0; $('#vo-vel').hidden = true; $('#vo-status').textContent = 'Voando para ' + C.PAISES[E.k].so;
      copiloto(`Decolamos! Uhuu! Agora pilota até ${C.PAISES[E.k].nome}. Passa por dentro dos anéis dourados e desvia dos balões, das aves e dos raios!`, true);
      som('decolar');
    }
    E.vx = 0; E.vy = 0;
    animarAviao(dt, 0, 0); E.aviao.g.rotation.x = 0;
    moverMundo(vz, dt);
    E.chao.position.y = -500; /* no aeroporto o chão é a grama do aeroporto */
    E.aeroIni.g.position.y = -E.alt + E.y - 0.7 * 0.62 - 0.05;
  }
  /* b) voo de cruzeiro com obstáculos */
  function faseCruzeiro(dt) {
    const E = est;
    /* subida depois da decolagem: o aeroporto vai ficando lá embaixo */
    if (E.tSubida !== undefined && E.tSubida < 5) {
      E.tSubida += dt; const k = Math.min(1, E.tSubida / 5), s = 1 - Math.pow(1 - k, 2);
      E.alt = s * ALT; E.aeroIni.g.position.y = -E.alt - 1.8; E.aeroIni.g.position.z += 55 * dt;
      if (k >= 1) { scene.remove(E.aeroIni.g); delete E.tSubida; }
    } else E.alt = ALT;
    E.vel = Math.min(1, E.vel + dt * 0.25);
    const vBase = (34 + 10 * E.dif) * E.vel;
    /* pilotagem macia: o avião acelera para o lado que ela manda e vai voltando ao centro quando solta */
    const ax = eixoX(), ay = eixoY();
    let vento = 0;
    if (E.vento) { E.vento.t -= dt; vento = E.vento.lado * 5.5 * Math.min(1, E.vento.t); if (E.vento.t <= 0) E.vento = null; }
    E.vx += (ax * 11 + vento - E.vx) * Math.min(1, dt * 3.2);
    E.vy += (ay * 7 - E.vy) * Math.min(1, dt * 3.2);
    E.x = Math.max(-LIM.x, Math.min(LIM.x, E.x + E.vx * dt)); E.y = Math.max(LIM.yMin, Math.min(LIM.yMax, E.y + E.vy * dt));
    animarAviao(dt, ax, ay);
    moverMundo(vBase, dt);
    if (E.invul > 0) E.invul -= dt;
    E.semBater += dt; if (E.semBater > 12) { E.semBater = 0; E.dif = Math.min(1.5, E.dif + 0.08); }
    const prog = Math.min(1, (E.dist += dt) / E.dur);
    $('#mj-barra').style.width = (prog * 100) + '%';
    if (prog > 0.82 && !E.chegando) { E.chegando = true; copiloto(`Estamos chegando ${C.em(C.PAISES[E.k].nome)}! Vamos nos preparar para pousar o avião!`, true); som('aviso'); }
    /* efeitos de dentro da nuvem e da chuva */
    E.nuvemT = Math.max(0, E.nuvemT - dt); E.chuvaT = Math.max(0, E.chuvaT - dt);
    raiz.classList.toggle('na-nuvem', E.nuvemT > 0); raiz.classList.toggle('na-chuva', E.chuvaT > 0);
    E.proxSpawn -= dt;
    if (E.proxSpawn <= 0 && prog < 0.9) { criarObstaculo(); E.proxSpawn = (2.4 - E.dif * 0.7) * (0.7 + Math.random() * 0.6); }
    atualizarObstaculos(dt, vBase);
    if (prog >= 1 && !E.obst.some(o => o.g.position.z < 5)) iniciarPouso();
  }
  function atualizarObstaculos(dt, vBase) {
    const E = est;
    for (let i = E.obst.length - 1; i >= 0; i--) {
      const o = E.obst[i], g = o.g;
      g.position.z += vBase * o.vz * dt;
      if (o.malha) o.malha.rotation.z += dt * 0.6;
      if (o.tipo === 'balao') { o.flutua += dt; g.position.y += Math.sin(o.flutua) * dt * 0.4; }
      if (o.asas) { const f = Math.sin(E.t * 14) * 0.7; o.asas.forEach(p => p.rotation.z = p.userData.s * f); g.position.x += Math.sin(E.t * 1.3 + i) * dt * 1.2; }
      if (o.chuva) { const p = o.chuva.geometry.attributes.position; for (let j = 0; j < p.count; j++) { let yy = p.getY(j) - dt * 18; if (yy < -15) yy += 14; p.setY(j, yy); } p.needsUpdate = true;
        o.raio -= dt; if (o.raio <= 0) { o.raio = 1.4 + Math.random() * 1.8; o.relampago.material.opacity = 1; if (g.position.z > -160) flash(); } else o.relampago.material.opacity = Math.max(0, o.relampago.material.opacity - dt * 5); }
      const dx = g.position.x - E.x, dy = g.position.y - E.y, dz = g.position.z;
      if (!o.avisado && dz > -150) {
        o.avisado = true;
        if (o.tipo === 'vento') { E.vento = {lado: o.lado, t: 4.5}; copiloto(o.lado > 0 ? 'Vento forte vindo da esquerda! Segura o avião, comandante!' : 'Vento forte vindo da direita! Segura o avião, comandante!'); som('vento'); }
        else if (o.tipo === 'tempestade') copiloto('Olha a tempestade com raios! Vamos desviar!');
        else if (o.tipo === 'balao' && Math.hypot(dx, dy) < 4) copiloto('Cuidado com o balão!');
        else if (o.tipo === 'aves' && Math.hypot(dx, dy) < 4) copiloto('Passarinhos na frente! Desvia!');
        else if (o.tipo === 'anel' && E.aneis === 0) copiloto('Um anel dourado! Passa por dentro dele!');
      }
      if (Math.abs(dz) < 1.6 && !o.passou) {
        o.passou = true;
        const perto = Math.hypot(dx, dy);
        if (o.tipo === 'anel') { if (perto < 2.1) { E.aneis++; $('#vo-aneis').textContent = E.aneis; som('anel'); g.visible = false; } }
        else if (o.tipo === 'nuvem') { if (perto < 5) { E.nuvemT = 1.2; } }
        else if (o.tipo === 'tempestade') { if (perto < 5.5) E.chuvaT = 2.2; if (perto < o.r && E.invul <= 0) bateu('raio'); }
        else if (o.tipo !== 'vento' && perto < o.r + 0.9 && E.invul <= 0) bateu(o.tipo);
      }
      if (dz > 40) { removerObst(o); E.obst.splice(i, 1); }
    }
  }
  function flash() { const f = $('.vo-flash'); if (!f) return; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); som('trovao'); }
  function bateu(tipo) {
    const E = est;
    E.batidas++; E.invul = 1.4; E.treme = 0.5; E.vel = 0.55; E.semBater = 0; E.dif = Math.max(0.6, E.dif - 0.12);
    som('bate'); vibrar(120);
    copiloto(tipo === 'raio' ? 'Ai, que susto! O raio passou pertinho! Tudo bem, continua pilotando!' : tipo === 'balao' ? 'Opa, encostamos no balão! Tudo bem, ninguém se machucou!' : 'Ops, os passarinhos se assustaram! Tudo bem, vamos em frente!');
    raiz.classList.remove('bateu'); void raiz.offsetWidth; raiz.classList.add('bateu');
  }
  function vibrar(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

  /* c) pouso: o aeroporto aparece lá na frente; ela alinha o avião com a pista e desce devagar */
  function iniciarPouso() {
    const E = est;
    E.obst.forEach(removerObst); E.obst = []; E.vento = null;
    raiz.classList.remove('na-nuvem', 'na-chuva');
    if (!E.aero) { E.aero = criarAeroporto(E.k); scene.add(E.aero.g); }
    E.fase = 'pouso'; E.D0 = 560; E.distPista = E.D0; E.vPouso = 34; E.y = 0; E.x = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 3);
    E.aero.g.position.set(0, -ALT, -E.D0);
    scene.fog.far = 1100; scene.fog.near = 300;
    $('#vo-guia').hidden = false; $('#vo-status').textContent = 'Aeroporto ' + C.de(C.PAISES[E.k].nome).replace(/^(do|da|dos|de) /, m => m);
    copiloto(`Olha o aeroporto ${C.de(C.PAISES[E.k].nome)} lá na frente! Coloca o avião bem em cima da faixa do meio da pista e desce devagarinho!`, true);
    som('aviso');
  }
  function fasePouso(dt) {
    const E = est, ax = eixoX(), ay = eixoY();
    E.distPista -= E.vPouso * dt;
    const d = Math.max(0, E.distPista);
    /* rampa de descida ideal: bem alto longe da pista, quase no chão na cabeceira */
    const ideal = d * (ALT / E.D0);
    /* ela controla a altura (setas para cima e para baixo); o avião ajuda um pouco a seguir a rampa */
    E.vy += (ay * 6 - E.vy) * Math.min(1, dt * 3);
    E.y += E.vy * dt;
    E.y += (0 - E.y) * Math.min(1, dt * (ay ? 0.05 : 0.35));
    E.y = Math.max(-ideal, Math.min(8, E.y));
    E.vx += (ax * 9 - E.vx) * Math.min(1, dt * 3.2);
    E.x = Math.max(-14, Math.min(14, E.x + E.vx * dt));
    E.alt = Math.max(0, ideal + E.y);
    animarAviao(dt, ax, ay);
    E.aero.g.position.set(0, -E.alt - 1.05 + E.y, -d);
    E.chao.position.y = -E.alt - 1.2 + E.y;
    E.texC.offset.y += E.vPouso * dt / 400;
    E.enfeites.forEach(sp => sp.visible = false);
    E.aero.piscas.forEach((l, i) => l.material.opacity = (Math.floor(E.t * 8) % 8) === (7 - i) ? 1 : 0.25);
    E.aero.bandeira.geometry.attributes.position.array.forEach(() => {});
    /* guia na tela: lado da pista e luzes PAPI (2 brancas e 2 vermelhas = descida certinha) */
    const erroAlt = E.y, lado = E.x;
    const brancas = erroAlt > 3 ? 4 : erroAlt > 1 ? 3 : erroAlt > -1 ? 2 : erroAlt > -3 ? 1 : 0;
    $('#vg-papi').querySelectorAll('i').forEach((i, n) => i.classList.toggle('branca', n < brancas));
    E.aero.papi.forEach((l, n) => l.material.color.set(n < brancas ? 0xffffff : 0xff3030));
    $('#vg-lado').textContent = Math.abs(lado) < 1.4 ? '✓ Alinhado' : lado > 0 ? '◀ Mais para a esquerda' : 'Mais para a direita ▶';
    $('#vg-lado').classList.toggle('ok', Math.abs(lado) < 1.4);
    $('#vg-alt').textContent = brancas >= 3 ? '▼ Desce um pouco' : brancas <= 1 ? '▲ Sobe um pouco' : '✓ Descida certa';
    $('#vg-alt').classList.toggle('ok', brancas === 2);
    if (!E.falouMeio && d < E.D0 * 0.5) { E.falouMeio = true; copiloto(Math.abs(lado) < 2 ? 'Isso! Bem alinhado com a pista. Continua descendo!' : lado > 0 ? 'Vai um pouco para a esquerda para ficar em cima da pista!' : 'Vai um pouco para a direita para ficar em cima da pista!'); }
    if (!E.falouTrem && d < 140) { E.falouTrem = true; copiloto('Rodas prontas para o pouso! Devagarinho...'); }
    /* cabeceira da pista: tocou as rodas? */
    if (d <= 0) {
      if (Math.abs(E.x) < LARG_PISTA / 2 + 1.5) tocou();
      else arremeter();
    }
  }
  function arremeter() {
    const E = est; E.tentativas++;
    copiloto('Ops, a pista ficou do lado! Vamos subir e tentar de novo, comandante. Você consegue!', true);
    som('decolar');
    E.D0 = 560; E.distPista = E.D0; E.y = 2; E.x = E.x > 0 ? 4 : -4; E.falouMeio = false; E.falouTrem = false;
  }
  function tocou() {
    const E = est;
    E.fase = 'solo'; E.vSolo = E.vPouso; E.alt = 0; E.y = 0; E.tSolo = 0;
    $('#vo-guia').hidden = true;
    raiz.querySelectorAll('.mj-setas').forEach(s => s.classList.add('some'));
    raiz.classList.remove('bateu'); void raiz.offsetWidth; raiz.classList.add('bateu');
    som('toque');
    /* fumacinha das rodas tocando o asfalto */
    E.fumaca = [];
    for (let i = 0; i < 26; i++) {
      const sp = new T.Sprite(new T.SpriteMaterial({map: E.texFum || (E.texFum = texBrilho('rgba(235,235,240,1)')), transparent: true, depthWrite: false, opacity: 0.8}));
      sp.position.set(E.x + (Math.random() - 0.5) * 1.4, -0.7, (Math.random() - 0.5) * 1.2); sp.scale.setScalar(0.5); scene.add(sp);
      E.fumaca.push({sp, vx: (Math.random() - 0.5) * 2, vy: 0.5 + Math.random(), vz: 6 + Math.random() * 4, t: 0});
    }
    copiloto(`Pousamos ${C.em(C.PAISES[E.k].nome)}! Que pouso lindo, comandante ${piloto.nome}!`, true);
  }
  function faseSolo(dt) {
    const E = est; E.tSolo += dt;
    E.vSolo = Math.max(0, E.vSolo - dt * 9);
    E.x += (0 - E.x) * Math.min(1, dt * 1.2);
    E.vx = 0; E.vy = 0; E.vel = E.vSolo / 34;
    animarAviao(dt, 0, 0); E.aviao.g.rotation.x = 0; E.aviao.g.rotation.z = 0;
    E.aero.g.position.z += E.vSolo * dt;
    E.aero.g.position.y = -1.05;
    E.aviao.g.position.y = 0;
    (E.fumaca || []).forEach(f => { f.t += dt; f.sp.position.x += f.vx * dt; f.sp.position.y += f.vy * dt; f.sp.position.z += f.vz * dt; f.sp.scale.setScalar(0.5 + f.t * 2.2); f.sp.material.opacity = Math.max(0, 0.8 - f.t * 0.5); });
    if (E.vSolo <= 0 && !E.chegou) { E.chegou = true; setTimeout(chegada, 700); }
  }

  /* ---------- câmera atrás do avião (como nos jogos de pilotar) ---------- */
  function posicionarCamera(dt) {
    const E = est; if (!E) return;
    const sh = E.treme > 0 ? (E.treme -= dt, E.treme * 0.5) : 0;
    const tx = (Math.random() - 0.5) * sh, ty = (Math.random() - 0.5) * sh;
    const alto = E.fase === 'pista' || E.fase === 'solo' ? 2.4 : 2.9;
    const alvo = new T.Vector3(E.x * 0.7 + tx, E.y * 0.6 + alto + ty, 9.5);
    camera.position.lerp(alvo, Math.min(1, dt * 4) || 1);
    const olhaY = E.fase === 'pouso' ? E.y * 0.6 - 1.4 : E.y * 0.6 + 0.2;
    camera.lookAt(E.x * 0.6, olhaY, -22);
    camera.rotation.z += (E.aviao.g.rotation.z * 0.35);
  }

  /* ---------- chegada: cartão do país, pergunta da bandeira e estrelas ---------- */
  async function chegada() {
    const E = est; if (!E || !raiz) return;
    const D = dados(), k = E.k, p = C.PAISES[k];
    const estrelas = E.batidas <= 1 && E.tentativas === 0 ? 3 : E.batidas <= 4 ? 2 : 1;
    const antes = D.feitos[k];
    D.feitos[k] = {estrelas: Math.max(estrelas, antes ? antes.estrelas : 0), vezes: (antes ? antes.vezes : 0) + 1};
    D.de = k;
    const P = api.P(); P.mundo ||= {i: 0, paises: []}; if (!P.mundo.paises.includes(k)) P.mundo.paises.push(k); P.vistos['pais-' + k] = 1;
    api.salvar();
    try { api.ganharPena && api.ganharPena('geo', 'Voo para ' + p.so); } catch (e) {}
    const ops = mistura([k, ...mistura(C.ROTA.filter(x => x !== k && C.PAISES[x].cont !== p.cont)).slice(0, 2)]);
    raiz.insertAdjacentHTML('beforeend', `<div class="mj-premio vo-premio">
      <div class="mj-premio-topo"><img class="vo-band-grande" src="img/bandeiras/${k}.svg" alt="Bandeira ${C.de(p.nome)}">
      <span class="mj-estrelas grande">${[1, 2, 3].map(n => `<i class="${estrelas >= n ? 'on' : ''}"></i>`).join('')}</span></div>
      <h3>Bem-vindos ${C.em(p.nome).replace(/^em /, 'a ').replace(/^no /, 'ao ').replace(/^na /, 'à ').replace(/^nos /, 'aos ')}!</h3>
      <p id="vo-txt">${C.licaoPais(k)}</p><p class="vo-ola" lang="${p.lang}">${p.ola}${p.ler ? ` <i>(${p.ler})</i>` : ''}</p>
      <div class="mj-quiz" hidden>${ops.map(x => `<button class="mj-op vo-op" data-k="${x}">${band(x)}</button>`).join('')}</div>
      <div class="mj-brief-botoes"><button class="xp-bt xp-pousar" id="vo-outro">Voar para outro país</button><button class="xp-bt" id="vo-casa">Voltar ao jardim</button></div></div>`);
    $('#vo-outro').onclick = escolherPais; $('#vo-casa').onclick = fechar;
    api.confete(); api.sfx('festa');
    const txt = $('#vo-txt');
    await api.falar(C.licaoPais(k)); if (!$('#vo-txt')) return;
    await api.falar(C.F.mundoOla); if (!$('#vo-txt')) return;
    await api.falar(p.ola, p.lang); if (!$('#vo-txt')) return;
    const fato = `${C.Cap(p.nome)} ${p.fato}!`; txt.textContent = fato; await api.falar(fato); if (!$('#vo-txt')) return;
    const perg = `Agora me ensina, comandante ${piloto.nome}: qual é a bandeira ${C.de(p.nome)}?`;
    $('.vo-band-grande').style.visibility = 'hidden'; txt.textContent = perg; $('.mj-quiz').hidden = false; await api.falar(perg);
    raiz.querySelectorAll('.vo-op').forEach(b => b.onclick = async () => {
      if (b.dataset.k === k) { $('.vo-band-grande').style.visibility = ''; b.classList.add('certo'); api.confete(b); api.sfx('acerto'); const t = `Isso! Essa é a bandeira ${C.de(p.nome)}!`; txt.textContent = t; await api.falar(t); }
      else { b.classList.add('errado'); api.sfx('erro'); const t = `Essa é a bandeira ${C.de(C.PAISES[b.dataset.k].nome)}. ${C.F.tenta}`; txt.textContent = t; api.falar(t); }
    });
  }

  /* ---------- sons: motor, música calma e efeitos ---------- */
  function iniciarAudio() {
    try {
      if (!audio) { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const musica = ctx.createGain(), efeitos = ctx.createGain(); musica.connect(ctx.destination); efeitos.connect(ctx.destination); audio = {ctx, musica, efeitos, timers: []}; }
      audio.ctx.resume(); ajustarAudio();
      const acordes = [[261.6, 329.6, 392], [220, 277.2, 329.6], [246.9, 311.1, 370], [196, 246.9, 293.7]];
      let k = 0;
      const tocar = () => { const t0 = audio.ctx.currentTime; acordes[k++ % acordes.length].forEach((f, i) => { const o = audio.ctx.createOscillator(), g = audio.ctx.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.02, t0 + 1.5); g.gain.linearRampToValueAtTime(0, t0 + 5.5); o.connect(g).connect(audio.musica); o.start(t0); o.stop(t0 + 5.6); }); };
      tocar(); audio.timers.push(setInterval(tocar, 5000));
      /* ronco do motor a hélice: um zumbido grave que sobe com a velocidade */
      const o = audio.ctx.createOscillator(), o2 = audio.ctx.createOscillator(), g = audio.ctx.createGain(), fl = audio.ctx.createBiquadFilter();
      o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 48; o2.frequency.value = 96; fl.type = 'lowpass'; fl.frequency.value = 380; g.gain.value = 0.035;
      o.connect(fl); o2.connect(fl); fl.connect(g).connect(audio.efeitos); o.start(); o2.start(); audio.motor = [o, o2];
      audio.timers.push(setInterval(() => { if (!est || !audio) return; const v = est.vel || 0; audio.motor[0].frequency.setTargetAtTime(42 + v * 40, audio.ctx.currentTime, 0.3); audio.motor[1].frequency.setTargetAtTime(84 + v * 80, audio.ctx.currentTime, 0.3); }, 200));
    } catch (e) { audio = null; }
  }
  function ajustarAudio() { if (!audio) return; const D = dados(); audio.musica.gain.value = D.musica ? 1 : 0; audio.efeitos.gain.value = D.efeitos ? 1 : 0; }
  function pararAudio() { if (!audio) return; audio.timers.forEach(clearInterval); audio.timers = []; try { audio.motor && audio.motor.forEach(o => o.stop()); } catch (e) {} try { audio.ctx.close(); } catch (e) {} audio = null; }
  function som(tipo) {
    if (!audio || !dados().efeitos) return;
    const ctx = audio.ctx, t0 = ctx.currentTime;
    const nota = (f, ini, dur, onda = 'sine', vol = 0.12, f2) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = onda; o.frequency.setValueAtTime(f, t0 + ini); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + ini + dur); g.gain.setValueAtTime(0, t0 + ini); g.gain.linearRampToValueAtTime(vol, t0 + ini + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t0 + ini + dur); o.connect(g).connect(audio.efeitos); o.start(t0 + ini); o.stop(t0 + ini + dur + 0.05); };
    const ruido = (dur, vol, freq) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); fl.type = 'lowpass'; fl.frequency.value = freq; g.gain.value = vol; s.buffer = b; s.connect(fl).connect(g).connect(audio.efeitos); s.start(t0); };
    if (tipo === 'anel') { nota(784, 0, 0.25, 'triangle', 0.1); nota(1175, 0.08, 0.35, 'triangle', 0.08); }
    else if (tipo === 'bate') { nota(220, 0, 0.4, 'sine', 0.15, 110); ruido(0.3, 0.25, 900); }
    else if (tipo === 'trovao') ruido(1.4, 0.45, 260);
    else if (tipo === 'vento') ruido(1.6, 0.18, 1400);
    else if (tipo === 'aviso') { nota(880, 0, 0.12, 'square', 0.04); nota(880, 0.18, 0.12, 'square', 0.04); }
    else if (tipo === 'decolar') [392, 523, 659].forEach((f, i) => nota(f, i * 0.1, 0.4, 'triangle', 0.08));
    else if (tipo === 'toque') { ruido(0.35, 0.3, 600); nota(523, 0.2, 0.3, 'triangle', 0.08); nota(784, 0.35, 0.5, 'triangle', 0.08); }
    else if (tipo === 'motor') nota(90, 0, 0.6, 'sawtooth', 0.04, 140);
  }

  window.VooMundo = {abrir, _estado: () => est};
})();
