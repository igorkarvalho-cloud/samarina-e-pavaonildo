/* Missão Espacial: minigame de pilotar a nave com a Samarina e o Pavãonildo pelo Sistema Solar,
   desviando de asteroides, cometas, meteoroides, luas e planetas até chegar ao planeta da missão.
   Sem derrota: ao bater, o escudo protege, a nave desacelera um pouco e o Pavãonildo dá força. */
(function () {
  'use strict';
  const PLANETAS = ['mercurio', 'venus', 'terra', 'marte', 'jupiter', 'saturno', 'urano', 'netuno'];
  /* todos os astros onde a nave pode chegar, na ordem da viagem; depois de Netuno a viagem volta para o Sol */
  const ASTROS = ['sol', 'mercurio', 'venus', 'terra', 'lua', 'marte', 'jupiter', 'saturno', 'urano', 'netuno'];
  const proximo = id => ASTROS[(ASTROS.indexOf(id) + 1) % ASTROS.length];
  const POEIRA = {mercurio: 0x9a8f84, venus: 0xd9a55a, terra: 0xc8b48c, lua: 0xbdbdbd, marte: 0xc9794f};
  const TEX = {mercurio: 'mercurio.jpg', venus: 'venus.jpg', terra: 'terra.jpg', marte: 'marte.jpg', jupiter: 'jupiter.jpg', saturno: 'saturno.jpg', urano: 'urano.jpg', netuno: 'netuno.jpg', lua: 'lua.jpg', sol: 'sol.jpg'};
  const LIM = {x: 10, yMin: -6, yMax: 9}; /* recalculado conforme o tamanho da tela, para a nave chegar até as bordas */

  let api, C, M, T, raiz, cv, renderer, scene, camera, clock, raf = 0, aoSair = null;
  let est = null;           /* estado da missão em andamento */
  let audio = null;         /* música e efeitos */
  const $ = s => raiz.querySelector(s);
  const dados = () => { const P = api.P(); return (P.missaoEsp ||= {dif: 0.75, feitas: {}, musica: true, efeitos: true, camera: 3}); };
  const mini = id => `<img src="img/astros/${id}.png" alt="">`;

  /* ---------- falas do copiloto, sem exagerar ---------- */
  let ultimaFala = 0;
  function copiloto(t, forcar = false) {
    const agora = performance.now();
    if (!forcar && agora - ultimaFala < 7000) return;
    ultimaFala = agora;
    const b = $('#mj-fala'); if (b) { b.querySelector('p').textContent = t; b.classList.add('ativo'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('ativo'), 4500); }
    api.pararFala(); api.falar(t);
  }

  /* ---------- abrir / fechar ---------- */
  function abrir(_api, opcoes = {}) {
    api = _api; C = api.C; M = C.MISSAO; T = window.THREE; aoSair = opcoes.aoSair || null;
    document.body.classList.add('em-expedicao');
    raiz = document.createElement('div'); raiz.className = 'mj'; raiz.id = 'mj';
    document.body.appendChild(raiz);
    mapaMissoes();
  }
  function fechar() {
    pararJogo(); pararAudio(); api.pararFala();
    raiz && raiz.remove(); raiz = null; document.body.classList.remove('em-expedicao');
    if (aoSair) aoSair(); else api.inicio();
  }
  const casa = () => `<button class="ico xp-ico" id="mj-casa" aria-label="Voltar">${api.ICON_CASA}</button>`;

  /* ---------- 1. mapa das missões ---------- */
  function mapaMissoes() {
    pararJogo(); pararAudio();
    const D = dados();
    raiz.innerHTML = `<div class="mj-fundo"></div>
      <div class="xp-topo">${casa()}<h2>Missão espacial</h2></div>
      <div class="mj-lista">${ASTROS.map((id, i) => { const f = D.feitas[id];
        return `<button class="mj-planeta ${f ? 'feita' : ''}" data-id="${id}" style="--i:${i}">${mini(id)}<b>${C.CEU[id].so}</b>
          <span class="mj-estrelas" aria-label="${f ? f.estrelas + ' estrelas' : 'ainda não visitado'}">${[1, 2, 3].map(k => `<i class="${f && f.estrelas >= k ? 'on' : ''}"></i>`).join('')}</span>
          ${f ? '<span class="mj-distintivo" aria-label="Distintivo de exploradora"></span>' : ''}</button>`; }).join('')}</div>
      <p class="mj-dica">Escolha o destino da missão</p>`;
    $('#mj-casa').onclick = fechar;
    raiz.querySelectorAll('.mj-planeta').forEach(b => b.onclick = () => briefing(b.dataset.id));
  }

  /* ---------- 2. apresentação do destino ---------- */
  function briefing(id) {
    api.pararFala();
    raiz.innerHTML = `<div class="mj-fundo"></div>
      <div class="xp-topo">${casa()}<h2>Missão: ${C.CEU[id].so}</h2></div>
      <div class="mj-brief"><div class="mj-brief-astro">${mini(id)}</div>
        <div class="mj-brief-trip"><img src="img/sam-astronauta.webp" alt="Samarina"><img src="img/pav-astronauta.webp" alt="Pavãonildo"></div>
        <p>${M.destino[id]}</p>
        <div class="mj-brief-botoes"><button class="xp-bt" id="mj-voltar">‹ Outras missões</button><button class="xp-bt xp-pousar" id="mj-decolar">Decolar!</button></div></div>`;
    $('#mj-casa').onclick = fechar; $('#mj-voltar').onclick = mapaMissoes;
    $('#mj-decolar').onclick = () => iniciarJogo(id);
    (async () => { await api.falar(M.destino[id]); if (!dados().instrucaoOuvida) { dados().instrucaoOuvida = 1; api.salvar(); await api.falar(M.instrucao); } })();
  }

  /* ---------- 3. o jogo ---------- */
  function iniciarJogo(id) {
    pararJogo(); api.pararFala();
    const D = dados();
    raiz.innerHTML = `<canvas id="mj-cv"></canvas>
      <div class="mj-cabine" aria-hidden="true"><div class="mj-parabrisa"></div><div class="mj-painel"><i></i><i></i><i></i><span class="mj-radar"></span></div><img class="mj-copiloto" src="img/pav-astronauta.webp" alt=""></div>
      <div class="mj-hud">
        <div class="mj-hud-topo">
          <button class="xp-bt mj-pq" id="mj-mapa" aria-label="Voltar ao mapa das missões">${api.ICON_CASA}</button>
          <div class="mj-prog"><img src="img/astros/terra.png" alt=""><div class="mj-barra"><i id="mj-barra"></i><span class="mj-navezinha"></span></div>${mini(id)}</div>
          <div class="mj-escudo" id="mj-escudo" aria-label="Escudo protetor"><i></i><i></i><i></i></div>
        </div>
        <div class="mj-hud-lado">
          <button class="xp-bt mj-pq" id="mj-pausa" aria-label="Pausar">❚❚</button>
          <button class="xp-bt mj-pq" id="mj-cam" aria-label="Trocar câmera">${D.camera === 1 ? '3ª' : '1ª'}</button>
          <button class="xp-bt mj-pq ${D.musica ? '' : 'off'}" id="mj-musica" aria-label="Música">♪</button>
          <button class="xp-bt mj-pq ${D.efeitos ? '' : 'off'}" id="mj-efeitos" aria-label="Efeitos sonoros">🔊</button>
        </div>
        <p class="mj-destino">${C.CEU[id].so}</p>
      </div>
      <div class="mj-fala" id="mj-fala"><img src="img/pav-astronauta.webp" alt=""><p></p></div>
      <div class="mj-setas mj-cruz"><button class="c-cima" data-d="cima" aria-label="Cima">▲</button><button class="c-esq" data-d="esquerda" aria-label="Esquerda">◀</button><span class="c-meio" aria-hidden="true"></span><button class="c-dir" data-d="direita" aria-label="Direita">▶</button><button class="c-baixo" data-d="baixo" aria-label="Baixo">▼</button></div>
      <div class="mj-pausado" id="mj-pausado" hidden><button class="xp-bt xp-pousar" id="mj-continuar">▶ Continuar</button><button class="xp-bt" id="mj-sair">Voltar ao mapa</button></div>`;
    cv = $('#mj-cv');
    $('#mj-mapa').onclick = mapaMissoes;
    $('#mj-pausa').onclick = () => pausar(true);
    $('#mj-continuar').onclick = () => pausar(false);
    $('#mj-sair').onclick = mapaMissoes;
    $('#mj-cam').onclick = () => { D.camera = D.camera === 1 ? 3 : 1; api.salvar(); $('#mj-cam').textContent = D.camera === 1 ? '3ª' : '1ª'; aplicarCamera(); };
    $('#mj-musica').onclick = e => { D.musica = !D.musica; api.salvar(); e.currentTarget.classList.toggle('off', !D.musica); ajustarAudio(); };
    $('#mj-efeitos').onclick = e => { D.efeitos = !D.efeitos; api.salvar(); e.currentTarget.classList.toggle('off', !D.efeitos); ajustarAudio(); };
    ligarControles();
    try { montar3D(id); } catch (e) { console.warn(e); raiz.insertAdjacentHTML('beforeend', '<p class="mj-erro">Este aparelho não conseguiu abrir o jogo em 3D.</p>'); return; }
    iniciarAudio();
    aplicarCamera();
    copiloto(M.destino[id], true);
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

  /* ---------- controles: 4 direções, segurar para continuar; setas do teclado ---------- */
  const dir = {cima: false, baixo: false, esquerda: false, direita: false};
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
    addEventListener('keydown', teclaDown); addEventListener('keyup', teclaUp);
    document.addEventListener('visibilitychange', visibilidade);
  }
  function pausar(sim) {
    if (!est) return;
    est.pausado = sim; $('#mj-pausado').hidden = !sim;
    if (sim) { api.pararFala(); audio && audio.ctx.suspend(); } else { audio && audio.ctx.resume(); clock.getDelta(); }
  }

  /* ---------- cena 3D ---------- */
  function texBrilho(cor, forca = 1.4) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, cor); gr.addColorStop(0.25 / forca, cor); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texPena() {
    /* asa com desenho de pena de pavão */
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#5b2fa8'); gr.addColorStop(1, '#a678f0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    const olho = (x, y, s) => { [['#2fd1c8', 1], ['#e9c46a', 0.7], ['#2b4fd0', 0.45], ['#10183a', 0.22]].forEach(([cor, k]) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, 26 * s * k, 36 * s * k, 0, 0, 7); g.fill(); }); };
    olho(80, 64, 1); olho(170, 54, 0.8); olho(225, 80, 0.6);
    g.strokeStyle = '#e9c46a'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 122);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texNebulosa(cores) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const x = 60 + Math.random() * 136, y = 60 + Math.random() * 136, r = 50 + Math.random() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, cores[i % cores.length]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function tex(n) { const t = new T.TextureLoader().load('img/tex/' + n); t.colorSpace = T.SRGBColorSpace; return t; }
  function rostoSprite(arq, s) {
    const t = new T.TextureLoader().load(arq); t.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false})); sp.scale.setScalar(s); return sp;
  }
  function criarNave() {
    const g = new T.Group();
    const branco = new T.MeshStandardMaterial({color: 0xf3f0fa, roughness: 0.3, metalness: 0.25});
    const lilas = new T.MeshStandardMaterial({color: 0x8652c7, roughness: 0.35, metalness: 0.3, emissive: 0x2a0f55, emissiveIntensity: 0.4});
    const ouro = new T.MeshStandardMaterial({color: 0xe9c46a, roughness: 0.25, metalness: 0.8});
    const corpo = new T.Mesh(new T.CapsuleGeometry(0.85, 2.4, 10, 24), branco); corpo.rotation.x = Math.PI / 2; g.add(corpo);
    const faixa = new T.Mesh(new T.TorusGeometry(0.87, 0.07, 8, 40), ouro); faixa.position.z = 0.2; g.add(faixa);
    const faixa2 = new T.Mesh(new T.TorusGeometry(0.8, 0.09, 8, 40), lilas); faixa2.position.z = 1.1; g.add(faixa2);
    /* cabine transparente com os dois astronautas */
    const cabine = new T.Mesh(new T.SphereGeometry(0.78, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({color: 0x9fd8ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false}));
    cabine.scale.set(1, 0.9, 1.5); cabine.position.set(0, 0.45, -0.55); g.add(cabine);
    const sam = rostoSprite('img/sam-astronauta.webp', 0.72); sam.position.set(-0.3, 0.86, -0.55); g.add(sam);
    const pav = rostoSprite('img/pav-astronauta.webp', 0.66); pav.position.set(0.32, 0.84, -0.4); g.add(pav);
    /* asas com penas de pavão */
    const forma = new T.Shape(); forma.moveTo(0, 0); forma.lineTo(2.4, -0.6); forma.lineTo(2.6, -1.1); forma.lineTo(0.2, -1.4); forma.lineTo(0, -1.2);
    const geoAsa = new T.ExtrudeGeometry(forma, {depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 2});
    geoAsa.computeBoundingBox(); const bb = geoAsa.boundingBox, uv = geoAsa.attributes.uv, pos = geoAsa.attributes.position;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    const matAsa = new T.MeshStandardMaterial({map: texPena(), roughness: 0.4, metalness: 0.2});
    const asaD = new T.Mesh(geoAsa, matAsa); asaD.rotation.set(-Math.PI / 2, 0, 0); asaD.position.set(0.55, -0.15, 0.2); g.add(asaD);
    const asaE = asaD.clone(); asaE.scale.x = -1; asaE.position.x = -0.55; g.add(asaE);
    const leme = new T.Mesh(geoAsa, matAsa); leme.scale.set(0.45, 0.6, 1); leme.rotation.set(0, Math.PI / 2, Math.PI / 2); leme.position.set(0.04, 0.55, 1.6); g.add(leme);
    /* propulsores com fogo animado */
    const motores = [];
    for (const x of [-0.35, 0.35]) {
      const m = new T.Mesh(new T.CylinderGeometry(0.26, 0.32, 0.6, 20), lilas); m.rotation.x = Math.PI / 2; m.position.set(x, -0.1, 1.95); g.add(m);
      const anel = new T.Mesh(new T.TorusGeometry(0.29, 0.05, 8, 24), ouro); anel.position.set(x, -0.1, 2.25); g.add(anel);
      const fogo = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(150,120,255,1)', 1.2), blending: T.AdditiveBlending, transparent: true, depthWrite: false}));
      fogo.position.set(x, -0.1, 2.6); fogo.scale.set(1.1, 1.1, 1); g.add(fogo);
      const nucleo = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(220,245,255,1)', 2), blending: T.AdditiveBlending, transparent: true, depthWrite: false}));
      nucleo.position.set(x, -0.1, 2.4); nucleo.scale.setScalar(0.6); g.add(nucleo);
      motores.push(fogo, nucleo);
    }
    const luzes = new T.Mesh(new T.BoxGeometry(0.9, 0.08, 0.5), new T.MeshBasicMaterial({color: 0xd38cff})); luzes.position.set(0, -0.72, 0.4); g.add(luzes);
    const escudo = new T.Mesh(new T.SphereGeometry(2.2, 32, 20), new T.MeshBasicMaterial({color: 0x7fe7ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false}));
    g.add(escudo);
    return {g, motores, escudo, rostos: [sam, pav], cabine};
  }
  function geoAsteroide(seed) {
    const geo = new T.IcosahedronGeometry(1, 2); const p = geo.attributes.position, v = new T.Vector3();
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const bumps = Array.from({length: 6}, () => ({d: new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), k: 0.12 + rnd() * 0.2}));
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let f = 1; for (const b of bumps) f -= b.k * Math.max(0, v.dot(b.d)) ** 3; f += (rnd() - 0.5) * 0.08; v.multiplyScalar(f); p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); return geo;
  }
  function montar3D(id) {
    try { renderer = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
    catch (e) { renderer = new T.WebGLRenderer({canvas: cv, antialias: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false}); }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    scene = new T.Scene(); scene.background = new T.Color(0x03020c);
    camera = new T.PerspectiveCamera(62, 1, 0.1, 3000);
    clock = new T.Clock();
    scene.add(new T.AmbientLight(0x8080a0, 0.55));
    const sol = new T.DirectionalLight(0xfff2dd, 2.4); sol.position.set(-40, 30, 20); scene.add(sol);
    /* fundo: estrelas, nebulosas coloridas e o planeta de destino crescendo lá na frente */
    const fundo = new T.Mesh(new T.SphereGeometry(1500, 32, 16), new T.MeshBasicMaterial({map: tex('estrelas.jpg'), side: T.BackSide, color: 0x8a8aa0})); scene.add(fundo);
    for (const [x, y, s, cores] of [[-600, 250, 900, ['rgba(160,80,255,.55)', 'rgba(64,201,198,.35)', 'rgba(233,120,200,.4)']], [700, -200, 1000, ['rgba(64,140,255,.45)', 'rgba(181,139,232,.45)', 'rgba(233,196,106,.25)']]]) {
      const n = new T.Sprite(new T.SpriteMaterial({map: texNebulosa(cores), transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending})); n.scale.setScalar(s); n.position.set(x, y, -1200); scene.add(n);
    }
    const nEst = 1600, gp = new Float32Array(nEst * 3);
    for (let i = 0; i < nEst; i++) { gp[i * 3] = (Math.random() - 0.5) * 220; gp[i * 3 + 1] = (Math.random() - 0.5) * 140; gp[i * 3 + 2] = -Math.random() * 400; }
    const geoEst = new T.BufferGeometry(); geoEst.setAttribute('position', new T.BufferAttribute(gp, 3));
    const estrelas = new T.Points(geoEst, new T.PointsMaterial({color: 0xffffff, size: 0.35, sizeAttenuation: true, transparent: true, opacity: 0.9}));
    scene.add(estrelas);
    const destino = new T.Mesh(new T.SphereGeometry(1, 64, 40), id === 'sol' ? new T.MeshBasicMaterial({map: tex(TEX[id])}) : new T.MeshStandardMaterial({map: tex(TEX[id]), roughness: 1}));
    if (id === 'sol') { const halo = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(255,190,90,1)', 1.6), blending: T.AdditiveBlending, transparent: true, depthWrite: false})); halo.scale.setScalar(3.4); destino.add(halo); }
    destino.position.set(30, 8, -900); destino.scale.setScalar(14); scene.add(destino);
    if (id === 'saturno') {
      const gr = new T.RingGeometry(1.25, 2.3, 120, 1); const pos = gr.attributes.position, uv = gr.attributes.uv, v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - 1.25) / 1.05, 0.5); }
      const an = new T.Mesh(gr, new T.MeshBasicMaterial({map: tex('aneis.png'), transparent: true, side: T.DoubleSide, depthWrite: false})); an.rotation.x = -Math.PI / 2 + 0.45; destino.add(an);
    }
    const nave = criarNave(); scene.add(nave.g);
    /* modelos dos obstáculos (reaproveitados) */
    const geos = [geoAsteroide(7), geoAsteroide(99), geoAsteroide(1234)];
    const matRocha = [new T.MeshStandardMaterial({color: 0x8d8174, roughness: 1, flatShading: true}), new T.MeshStandardMaterial({color: 0x6e6258, roughness: 1, flatShading: true}), new T.MeshStandardMaterial({color: 0xa08a70, roughness: 1, flatShading: true})];
    const matMeteoro = new T.MeshStandardMaterial({color: 0x9a5a3a, roughness: 0.9, emissive: 0x4a1a08, emissiveIntensity: 0.6, flatShading: true});
    const matCometa = new T.MeshStandardMaterial({color: 0xdff4ff, roughness: 0.6, emissive: 0x6fb8ff, emissiveIntensity: 0.6});
    const texCauda = texBrilho('rgba(150,220,255,1)', 1.1);
    const D = dados();
    est = {id, nave, destino, estrelas, geos, matRocha, matMeteoro, matCometa, texCauda,
      x: 0, y: 0, vx: 0, vy: 0, t: 0, dur: 40 + Math.max(0, PLANETAS.indexOf(id)) * 5, dif: Math.max(0.6, Math.min(1.6, D.dif || 0.75)),
      vel: 1, obst: [], proxSpawn: 2.5, escudo: 3, recarga: 0, invul: 0, treme: 0, batidas: 0, desvios: 0, semBater: 0, avisouCometa: false, chegando: false, pausado: false, fim: false};
    ajustar(); addEventListener('resize', ajustar);
  }
  function ajustar() {
    if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 74 : 62; camera.updateProjectionMatrix();
    if (est) { est.nave.g.scale.setScalar(camera.aspect < 1 ? 0.68 : 1); calcularLimites(); }
  }
  /* até onde a nave pode ir: o máximo possível sem sair da tela (procura o limite em cada direção) */
  function calcularLimites() {
    const n = est.nave.g, partes = n.children.filter(c => c !== est.nave.escudo && !c.isSprite);
    const caixa = new T.Box3(), v = new T.Vector3(), cam = camera.clone();
    const cabe = (x, y) => {
      n.position.set(x, y, 0); n.rotation.set(0, 0, 0); n.updateMatrixWorld(true);
      cam.position.set(x * 0.5, y * 0.5 + 1.5, 9.5); cam.lookAt(cam.position.x, cam.position.y - 0.9, -18); cam.updateMatrixWorld(true);
      caixa.makeEmpty(); partes.forEach(p => caixa.expandByObject(p));
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? caixa.max.x : caixa.min.x, i & 2 ? caixa.max.y : caixa.min.y, i & 4 ? caixa.max.z : caixa.min.z).project(cam);
        if (v.x < -0.96 || v.x > 0.96 || v.y > 0.8 || v.y < -0.94) return false;
      }
      return true;
    };
    const busca = (fx, fy) => { let lo = 0, hi = 30; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (cabe(fx * m, fy * m)) lo = m; else hi = m; } return lo; };
    LIM.x = Math.max(2, busca(1, 0)); LIM.yMax = Math.max(1.5, busca(0, 1)); LIM.yMin = -Math.max(1.5, busca(0, -1));
    n.position.set(est.x, est.y, 0);
    est.x = Math.max(-LIM.x, Math.min(LIM.x, est.x)); est.y = Math.max(LIM.yMin, Math.min(LIM.yMax, est.y));
  }
  function aplicarCamera() {
    const p1 = dados().camera === 1;
    raiz.classList.toggle('primeira', p1);
    if (est) est.nave.g.visible = !p1;
  }

  /* ---------- obstáculos ---------- */
  function sortearTipo() {
    const r = Math.random(), d = est.dif;
    if (r < 0.05) return 'planeta';
    if (r < 0.14 && d > 0.7) return 'cometa';
    if (r < 0.36) return 'meteoroide';
    if (r < 0.5) return 'fragmentos';
    return 'asteroide';
  }
  /* tempo que um obstáculo leva do fundo até a nave (para mirar onde a nave está) */
  const tempoChegada = (E, vz) => 230 / ((22 + 10 * E.dif) * Math.max(0.5, E.vel) * vz);
  /* sorteia o próximo desafio: um obstáculo que vem na direção da nave, uma "parede" com uma passagem
     longe da nave (obriga a mudar de lado ou de altura) ou pedras espalhadas pela tela toda */
  function novoDesafio() {
    const E = est, r = Math.random();
    if (E.t > 6 && r < 0.22) return criarParede();
    criarObstaculo(r < 0.72 ? 'mira' : 'solto');
    if (E.t > 10 && Math.random() < 0.35) criarObstaculo('solto');
  }
  function criarParede() {
    const E = est, horizontal = Math.random() < 0.6, z = -230;
    /* a passagem fica sempre longe de onde a nave está agora */
    const lim = horizontal ? [-LIM.x, LIM.x] : [LIM.yMin, LIM.yMax], pos = horizontal ? E.x : E.y, larg = lim[1] - lim[0];
    let gap; do { gap = lim[0] + 1.5 + Math.random() * (larg - 3); } while (Math.abs(gap - pos) < larg * 0.32);
    const abre = horizontal ? 4.6 : 4.2;
    for (let v = lim[0] - 1; v <= lim[1] + 1; v += 2.6) {
      if (Math.abs(v - gap) < abre / 2 + 0.9) continue;
      const o = {tipo: 'asteroide', g: new T.Group(), r: 1.05 + Math.random() * 0.3, vz: 1, vx: 0, vy: 0, mx: 0, my: 0, spin: new T.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.8), avisado: true, passou: false};
      const m = new T.Mesh(E.geos[Math.floor(Math.random() * 3)], E.matRocha[Math.floor(Math.random() * 3)]); m.scale.setScalar(o.r); o.g.add(m); o.malha = m;
      o.g.position.set(horizontal ? v : E.x + (Math.random() - 0.5) * 1.2, horizontal ? E.y + (Math.random() - 0.5) * 1.2 : v, z + (Math.random() - 0.5) * 3);
      scene.add(o.g); E.obst.push(o);
    }
    copiloto(horizontal ? (gap > E.x ? M.alerta.direita : M.alerta.esquerda) : (gap > E.y ? M.alerta.cima : M.alerta.baixo));
    E.proxSpawn += 1.2;
  }
  function criarObstaculo(jeito = 'mira') {
    const tipo = sortearTipo(), E = est;
    const o = {tipo, g: new T.Group(), r: 1, vz: 1, vx: 0, vy: 0, mx: 0, my: 0, spin: new T.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.8), avisado: false, passou: false};
    /* nasce em qualquer ponto da tela (bordas incluídas); os que miram vêm em diagonal na direção de onde a nave está */
    const mira = jeito === 'mira' && tipo !== 'planeta' && tipo !== 'cometa';
    let x = (Math.random() - 0.5) * LIM.x * 2.6;
    let y = LIM.yMin - 1 + Math.random() * (LIM.yMax - LIM.yMin + 2);
    const z = -230;
    if (tipo === 'asteroide') { o.r = 0.9 + Math.random() * 1.2 * Math.min(1.3, E.dif); const m = new T.Mesh(E.geos[Math.floor(Math.random() * 3)], E.matRocha[Math.floor(Math.random() * 3)]); m.scale.setScalar(o.r); o.g.add(m); o.malha = m; }
    else if (tipo === 'meteoroide') { o.r = 0.45 + Math.random() * 0.3; o.vz = 1.5; const m = new T.Mesh(E.geos[1], E.matMeteoro); m.scale.setScalar(o.r); o.g.add(m); o.malha = m;
      const rastro = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(255,150,80,1)'), blending: T.AdditiveBlending, transparent: true, opacity: 0.8, depthWrite: false})); rastro.scale.set(o.r * 3, o.r * 3, 1); rastro.position.z = -o.r * 1.6; o.g.add(rastro); }
    else if (tipo === 'fragmentos') { o.r = 0.9; for (let i = 0; i < 5; i++) { const m = new T.Mesh(E.geos[i % 3], E.matRocha[i % 3]); m.scale.setScalar(0.18 + Math.random() * 0.22); m.position.set((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.6); o.g.add(m); } }
    else if (tipo === 'cometa') { o.r = 0.8; o.vz = 1.2; o.vx = (x > 0 ? -1 : 1) * (1.2 + Math.random()); x = x > 0 ? LIM.x + 6 : -LIM.x - 6;
      const m = new T.Mesh(new T.IcosahedronGeometry(o.r, 2), E.matCometa); o.g.add(m); o.malha = m;
      const halo = new T.Sprite(new T.SpriteMaterial({map: E.texCauda, blending: T.AdditiveBlending, transparent: true, depthWrite: false})); halo.scale.setScalar(4); o.g.add(halo);
      for (let i = 1; i <= 7; i++) { const c = new T.Sprite(new T.SpriteMaterial({map: E.texCauda, blending: T.AdditiveBlending, transparent: true, opacity: 0.75 - i * 0.09, depthWrite: false})); c.scale.setScalar(3.4 - i * 0.25); c.position.set(-Math.sign(o.vx) * i * 1.3, 0.15 * i, -i * 1.6); o.g.add(c); } }
    else if (tipo === 'lua') { o.r = 2.6 + Math.random() * 1.4; o.vz = 0.8; const m = new T.Mesh(new T.SphereGeometry(o.r, 40, 24), new T.MeshStandardMaterial({map: tex('lua.jpg'), roughness: 1})); o.g.add(m); o.malha = m; }
    else { const outros = PLANETAS.filter(p => p !== E.id); const p = outros[Math.floor(Math.random() * outros.length)]; o.r = 5 + Math.random() * 3; o.vz = 0.7;
      x = (Math.random() < 0.5 ? -1 : 1) * (LIM.x * 0.6 + o.r * 0.5); y = LIM.yMin + Math.random() * (LIM.yMax - LIM.yMin);
      const m = new T.Mesh(new T.SphereGeometry(o.r, 48, 32), new T.MeshStandardMaterial({map: tex(TEX[p]), roughness: 1})); o.g.add(m); o.malha = m; o.spin.set(0, 0.15, 0); }
    x = Math.max(-LIM.x - 8, Math.min(LIM.x + 8, x)); y = Math.max(LIM.yMin - 1, Math.min(LIM.yMax + 1, y));
    if (mira) {
      const tc = tempoChegada(E, o.vz); o.mira = true; o.mx = (E.x - x) / tc; o.my = (E.y - y) / tc;
      /* brilho vermelho piscando: "esse está vindo em você!" */
      o.alerta = new T.Sprite(new T.SpriteMaterial({map: E.texAlerta || (E.texAlerta = texBrilho('rgba(255,70,70,1)', 1.1)), blending: T.AdditiveBlending, transparent: true, opacity: 0.6, depthWrite: false}));
      o.alerta.scale.setScalar(o.r * 4.2); o.g.add(o.alerta);
    }
    o.g.position.set(x, y, z); scene.add(o.g); E.obst.push(o);
  }
  function removerObst(o) { scene.remove(o.g); o.g.traverse(m => { if (m.isMesh && m.geometry && !est.geos.includes(m.geometry)) m.geometry.dispose(); }); }

  /* ---------- quadro a quadro ---------- */
  function quadro() {
    raf = requestAnimationFrame(quadro);
    if (!est || !renderer) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!est.pausado && !est.fim) atualizar(dt);
    if (est.pouso) atualizarPouso(dt);
    else if (est.fim) atualizarChegada(dt);
    if (!est.pouso) posicionarCamera(dt);
    renderer.render(scene, camera);
  }
  function atualizar(dt) {
    const E = est;
    E.t += dt;
    /* dificuldade adaptativa: sobe aos pouquinhos quando ela desvia bem, desce quando bate */
    E.semBater += dt;
    if (E.semBater > 10) { E.semBater = 0; E.dif = Math.min(1.8, E.dif + 0.08); }
    E.vel = Math.min(1, E.vel + dt * 0.35);
    const vBase = (22 + 10 * E.dif) * E.vel;
    /* nave: segue os botões com suavidade */
    const ax = (dir.direita ? 1 : 0) - (dir.esquerda ? 1 : 0), ay = (dir.cima ? 1 : 0) - (dir.baixo ? 1 : 0);
    E.vx += (ax * LIM.x * 1.6 - E.vx) * Math.min(1, dt * 10); E.vy += (ay * (LIM.yMax - LIM.yMin) * 0.8 - E.vy) * Math.min(1, dt * 10);
    E.x = Math.max(-LIM.x, Math.min(LIM.x, E.x + E.vx * dt)); E.y = Math.max(LIM.yMin, Math.min(LIM.yMax, E.y + E.vy * dt));
    const n = E.nave;
    n.g.position.set(E.x, E.y, 0);
    n.g.rotation.z += (-E.vx * 0.06 - n.g.rotation.z) * Math.min(1, dt * 8);
    n.g.rotation.x += (E.vy * 0.045 - n.g.rotation.x) * Math.min(1, dt * 8);
    const pulso = 0.85 + Math.sin(E.t * 30) * 0.15;
    n.motores.forEach((m, i) => { const s = (i % 2 ? 0.6 : 1.1) * pulso * (0.7 + E.vel * 0.5); m.scale.set(s, s, 1); });
    if (E.invul > 0) { E.invul -= dt; n.escudo.material.opacity = Math.max(0, E.invul / 1.2) * 0.55; } else n.escudo.material.opacity = 0;
    /* escudo recarrega devagar */
    if (E.escudo < 3) { E.recarga += dt; if (E.recarga > 7) { E.recarga = 0; E.escudo++; mostrarEscudo(); } }
    /* estrelas passando: sensação de velocidade */
    const p = E.estrelas.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let z = p.getZ(i) + vBase * dt * 1.6; if (z > 8) z -= 400; p.setZ(i, z); }
    p.needsUpdate = true;
    /* destino cresce conforme a viagem avança */
    const prog = Math.min(1, E.t / E.dur);
    $('#mj-barra').style.width = (prog * 100) + '%';
    E.destino.scale.setScalar(14 + prog * prog * 90); E.destino.rotation.y += dt * 0.05;
    if (prog > 0.8 && !E.chegando) { E.chegando = true; copiloto(M.chegando[E.id], true); }
    /* obstáculos */
    E.proxSpawn -= dt;
    if (E.proxSpawn <= 0 && prog < 0.9) { novoDesafio(); E.proxSpawn = (2.2 - E.dif * 0.8) * (0.7 + Math.random() * 0.6); }
    for (let i = E.obst.length - 1; i >= 0; i--) {
      const o = E.obst[i], g = o.g;
      /* os que miram perseguem a nave até ficarem perto; daí seguem reto e dá tempo de desviar */
      if (o.mira && !o.bateu && g.position.z < -55 && vBase > 0) {
        const tr = Math.max(0.3, -g.position.z / (vBase * o.vz));
        o.mx += ((E.x - g.position.x) / tr - o.mx) * Math.min(1, dt * 3); o.my += ((E.y - g.position.y) / tr - o.my) * Math.min(1, dt * 3);
      }
      if (o.alerta) o.alerta.material.opacity = o.bateu ? 0 : 0.35 + Math.abs(Math.sin(E.t * 8)) * 0.45;
      g.position.z += vBase * o.vz * dt; g.position.x += o.vx * dt * 4 + o.mx * dt; g.position.y += o.vy * dt + o.my * dt;
      if (o.malha) { o.malha.rotation.x += o.spin.x * dt; o.malha.rotation.y += o.spin.y * dt; }
      else g.rotation.y += dt;
      const dx = g.position.x - E.x, dy = g.position.y - E.y, dz = g.position.z;
      /* aviso do copiloto quando algo grande vem bem na direção da nave */
      if (!o.avisado && dz > -95 && dz < -55) {
        o.avisado = true;
        if (o.tipo === 'cometa' && !E.avisouCometa) { E.avisouCometa = true; copiloto(M.cometa); }
        else if (Math.abs(dx) < o.r + 1.4 && Math.abs(dy) < o.r + 1.2 && o.tipo === 'asteroide') {
          let d = dx > 0 ? 'esquerda' : 'direita';
          if ((d === 'esquerda' && E.x < -LIM.x + 1.5) || (d === 'direita' && E.x > LIM.x - 1.5)) d = dy > 0 ? 'baixo' : 'cima';
          copiloto(M.alerta[d]); som('aviso');
        }
      }
      /* colisão: escudo protege, sem explosão */
      if (E.invul <= 0 && Math.abs(dz) < o.r + 1.2 && Math.hypot(dx, dy) < o.r + 1.05) bateu(o);
      if (!o.passou && dz > 2) { o.passou = true; if (!o.bateu) { E.desvios++; som('passa'); if (E.desvios % 7 === 0) copiloto(M.bem); } }
      if (dz > 30) { removerObst(o); E.obst.splice(i, 1); }
    }
    if (prog >= 1) chegar();
  }
  function bateu(o) {
    const E = est;
    o.bateu = true; E.batidas++; E.invul = 1.2; E.treme = 0.45; E.vel = 0.45; E.semBater = 0;
    E.dif = Math.max(0.55, E.dif - 0.12);
    E.escudo = Math.max(0, E.escudo - 1); E.recarga = 0; mostrarEscudo();
    E.nave.escudo.material.opacity = 0.6;
    o.vx += (o.g.position.x - E.x) * 0.4; o.vy += (o.g.position.y - E.y) * 2;
    som('escudo'); vibrar(140);
    copiloto(M.escudo);
    raiz.classList.remove('bateu'); void raiz.offsetWidth; raiz.classList.add('bateu');
  }
  /* vibração ao bater: Android usa navigator.vibrate; no iPhone (iOS 18+) um "switch" escondido dá um toque de vibração.
     O iPad não tem motor de vibração. */
  function vibrar(ms) {
    try { if (navigator.vibrate && navigator.vibrate(ms)) return; } catch (e) {}
    try { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.appendChild(i); l.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-99px'; document.body.appendChild(l); l.click(); setTimeout(() => l.remove(), 50); } catch (e) {}
  }
  function mostrarEscudo() { const e = $('#mj-escudo'); if (e) e.querySelectorAll('i').forEach((i, k) => i.classList.toggle('vazio', k >= est.escudo)); }
  function posicionarCamera(dt) {
    const E = est;
    const sh = E.treme > 0 ? (E.treme -= dt, E.treme * 0.6) : 0;
    const tx = (Math.random() - 0.5) * sh, ty = (Math.random() - 0.5) * sh;
    if (dados().camera === 1) {
      camera.position.set(E.x + tx, E.y + 0.35 + ty, -0.6);
      camera.lookAt(E.x * 0.9, E.y * 0.9 + 0.2, -60);
      camera.rotation.z += E.nave.g.rotation.z * 0.6;
    } else {
      const alvo = new T.Vector3(E.x * 0.5 + tx, E.y * 0.5 + 1.5 + ty, 9.5);
      camera.position.lerp(alvo, Math.min(1, dt * 5) || 1);
      camera.lookAt(camera.position.x, camera.position.y - 0.9, -18);
    }
  }

  /* ---------- 4. chegada ao planeta e recompensas ---------- */
  function chegar() {
    const E = est; E.fim = true; E.tFim = 0;
    E.obst.forEach(removerObst); E.obst = [];
    raiz.querySelectorAll('.mj-setas').forEach(s => s.classList.add('some'));
    E.destino.position.set(0, -2, -120);
    som('chegada');
  }
  function atualizarChegada(dt) {
    const E = est; E.tFim += dt;
    const k = Math.min(1, E.tFim / 3.2), s = 1 - Math.pow(1 - k, 3);
    E.destino.scale.setScalar(20 + s * 60); E.destino.rotation.y += dt * 0.08;
    E.destino.position.z = -120 + s * 30;
    E.nave.g.position.lerp(new T.Vector3(0, 1.5, -4 - s * 6), Math.min(1, dt * 1.5));
    E.nave.g.rotation.z = Math.sin(E.tFim * 2) * 0.1;
    const p = E.estrelas.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let z = p.getZ(i) + 20 * (1 - k) * dt; if (z > 8) z -= 400; p.setZ(i, z); }
    p.needsUpdate = true;
    if (E.tFim > 3.4 && !E.recompensa) { E.recompensa = true; recompensas(); }
  }
  async function recompensas() {
    const E = est, D = dados(), id = E.id;
    const estrelas = E.batidas <= 1 ? 3 : E.batidas <= 4 ? 2 : 1;
    const antes = D.feitas[id];
    D.feitas[id] = {data: new Date().toISOString().slice(0, 10), estrelas: Math.max(estrelas, antes ? antes.estrelas : 0), vezes: (antes ? antes.vezes : 0) + 1};
    D.dif = Math.max(0.6, Math.min(1.5, E.dif - 0.05));
    api.salvar();
    try { api.ganharPena && api.ganharPena('astro', 'Missão espacial: ' + C.CEU[id].so); } catch (e) {}
    const op = mistura([id, ...mistura(PLANETAS.filter(p => p !== id)).slice(0, 2)]);
    raiz.insertAdjacentHTML('beforeend', `<div class="mj-premio">
      <div class="mj-premio-topo"><span class="mj-pena-esp" aria-label="Pena espacial"></span><span class="mj-dist" aria-label="Distintivo de exploradora">${mini(id)}</span>
      <span class="mj-estrelas grande">${[1, 2, 3].map(k => `<i class="${estrelas >= k ? 'on' : ''}"></i>`).join('')}</span></div>
      <h3>Missão cumprida!</h3><p id="mj-premio-txt">${M.cumprida}</p>
      <div class="mj-quiz" hidden>${op.map(p => `<button class="mj-op" data-p="${p}">${mini(p)}</button>`).join('')}</div>
      ${botoesViagem(id, true)}</div>`);
    ligarBotoesViagem(id);
    api.confete(); api.sfx('festa');
    await api.falar(M.cumprida);
    const txt = $('#mj-premio-txt'); if (!txt) return;
    txt.textContent = C.CEU[id].livro; await api.falar(C.CEU[id].livro);
    if (!$('#mj-premio-txt')) return;
    txt.textContent = M.pergunta[id]; $('.mj-quiz').hidden = false; await api.falar(M.pergunta[id]);
    raiz.querySelectorAll('.mj-op').forEach(b => b.onclick = async () => {
      if (b.dataset.p === id) { b.classList.add('certo'); api.confete(b); api.sfx('acerto'); txt.textContent = M.certo; await api.falar(M.certo); }
      else { b.classList.add('errado'); api.sfx('erro'); txt.textContent = C.F.tenta; api.falar(C.F.tenta); }
    });
  }

  /* ---------- 5. continuar a viagem: pousar, seguir em frente ou escolher outro destino ---------- */
  function botoesViagem(id, comPouso) {
    const prox = proximo(id), pousa = C.EXPED.astros[id] && C.EXPED.astros[id].pousa;
    return `<div class="mj-brief-botoes mj-viagem">
      ${comPouso ? `<button class="xp-bt xp-pousar" id="mj-pousar">${id === 'sol' ? 'Chegar perto' : pousa ? 'Pousar' : 'Flutuar nas nuvens'}</button>` : ''}
      <button class="xp-bt mj-seguir" id="mj-seguir">Seguir em frente ${mini(prox)} <span>${C.CEU[prox].so}</span></button>
      <button class="xp-bt" id="mj-outro">Outro destino</button></div>`;
  }
  function ligarBotoesViagem(id) {
    const b = $('#mj-pousar'); if (b) b.onclick = () => pousar();
    $('#mj-seguir').onclick = () => seguirViagem(proximo(id));
    $('#mj-outro').onclick = escolherDestino;
  }
  async function seguirViagem(id) {
    api.pararFala();
    iniciarJogo(id);
  }
  function escolherDestino() {
    api.pararFala();
    raiz.querySelector('.mj-escolher')?.remove();
    const atual = est && est.id;
    raiz.insertAdjacentHTML('beforeend', `<div class="mj-escolher"><h3>Para onde vamos agora?</h3>
      <div class="mj-escolher-lista">${ASTROS.filter(a => a !== atual).map(a => `<button class="mj-planeta" data-id="${a}">${mini(a)}<b>${C.CEU[a].so}</b></button>`).join('')}</div>
      <button class="xp-bt" id="mj-escolher-volta">‹ Voltar</button></div>`);
    raiz.querySelectorAll('.mj-escolher .mj-planeta').forEach(b => b.onclick = () => seguirViagem(b.dataset.id));
    $('#mj-escolher-volta').onclick = () => raiz.querySelector('.mj-escolher')?.remove();
  }
  /* chão de verdade no pouso (Lua, Mercúrio e Marte): relevo 3D com crateras de borda alta, fundo escuro,
     pedras espalhadas e a curva do astro. Malha leve (cerca de 20 mil pontos) para rodar no iPad antigo. */
  const TERRENO = {
    lua: {tex: 'lua.jpg', cor: 0xb9b6b0, crateras: 40, prof: 0.24, pedras: 34, corPedra: 0x8d8a85, terraCeu: true},
    mercurio: {tex: 'mercurio.jpg', cor: 0xa8998a, crateras: 46, prof: 0.24, pedras: 30, corPedra: 0x7d7064},
    marte: {tex: 'marte.jpg', cor: 0xd08a62, crateras: 12, prof: 0.16, pedras: 46, corPedra: 0x7a3a22},
    venus: {tex: 'marte.jpg', cor: 0xb8763c, crateras: 4, prof: 0.1, pedras: 60, corPedra: 0x3e2418}
  };
  function criarTerreno(id, chao, R) {
    const K = TERRENO[id]; if (!K) return null;
    let sem = 1234567; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    const g = new T.Group();
    const TAM = 120, SEG = 140, zc = -8;
    const geo = new T.PlaneGeometry(TAM, TAM, SEG, SEG); geo.rotateX(-Math.PI / 2);
    /* crateras: muitas pequenas e poucas grandes; nenhuma embaixo da nave */
    const cr = [];
    /* algumas crateras bem à vista, na frente e dos lados da nave */
    for (const [x, z, r] of [[-3.6, -11, 2.4], [4.8, -17, 3.6], [-6.5, -27, 5], [3, -40, 6.5], [-4.6, -3.6, 1.4], [3.6, 1.5, 0.9], [-3.4, 3.4, 1.1]]) cr.push({x, z, r, d: r * K.prof * 1.25, novo: false});
    for (let i = 0; i < K.crateras; i++) {
      const r = 0.4 + Math.pow(rnd(), 2.6) * 2.4;
      /* a maioria dentro do que a câmera enxerga (na frente da nave) */
      const z = -rnd() * 60 + 10, x = (rnd() - 0.5) * (rnd() < 0.75 ? 0.9 * (16 - z) : 90);
      if (Math.hypot(x, z) < 3.5 + r || z > 4 || cr.some(o => Math.hypot(o.x - x, o.z - z) < (o.r + r) * 0.9)) continue;
      cr.push({x, z, r, d: r * K.prof, novo: rnd() < 0.15});
    }
    const pos = geo.attributes.position, cores = new Float32Array(pos.count * 3), base = new T.Color(K.cor);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const perto = Math.min(1, Math.max(0, (Math.hypot(x, z) - 3) / 6));
      let h = (Math.sin(x * 0.11) * Math.cos(z * 0.09) * 0.25 + Math.sin(x * 0.37 + z * 0.23) * 0.12 + Math.sin(x * 1.3 - z * 1.1) * 0.03) * perto;
      let luz = 1;
      for (const c of cr) {
        const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) > c.r * 2.4 || Math.abs(dz) > c.r * 2.4) continue;
        const k = Math.hypot(dx, dz) / c.r;
        /* dentro do buraco: a parede do lado do Sol fica na sombra, a do outro lado fica clara */
        if (k < 1) { h += c.d * (k * k - 1) + c.d * 0.35 * Math.pow(k, 6); luz *= (0.55 + 0.45 * k) * (1 - 0.45 * Math.max(0, -dx / c.r)) * (1 + 0.25 * Math.max(0, dx / c.r)); }
        else { const b = Math.exp(-Math.pow((k - 1) / 0.45, 2)); h += c.d * 0.35 * b; luz *= 1 + 0.2 * b; if (c.novo && k < 2.4) luz *= 1 + 0.18 * (1 - (k - 1) / 1.4); }
      }
      /* a curva do astro: o chão vai descendo até sumir no horizonte */
      const y = chao + h - (x * x + z * z) / (2 * R);
      pos.setY(i, y);
      const v = 0.9 + rnd() * 0.12;
      cores[i * 3] = base.r * luz * v; cores[i * 3 + 1] = base.g * luz * v; cores[i * 3 + 2] = base.b * luz * v;
    }
    geo.setAttribute('color', new T.BufferAttribute(cores, 3)); geo.computeVertexNormals(); geo.translate(0, 0, zc);
    const t = tex(K.tex); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3);
    const mat = new T.MeshStandardMaterial({map: t, vertexColors: true, roughness: 1, metalness: 0, transparent: true, opacity: 0});
    const solo = new T.Mesh(geo, mat); g.add(solo);
    /* pedras de vários tamanhos */
    const geoPedra = new T.IcosahedronGeometry(1, 0), matPedra = new T.MeshStandardMaterial({color: K.corPedra, roughness: 1, flatShading: true, transparent: true, opacity: 0});
    for (let i = 0; i < K.pedras; i++) {
      const z = 3 - rnd() * 48, x = (rnd() - 0.5) * 0.9 * (16 - z); if (Math.hypot(x, z) < 3.5) continue;
      const s = (0.08 + Math.pow(rnd(), 2.5) * 0.7) * Math.min(1, (14 - z) / 14);
      const m = new T.Mesh(geoPedra, matPedra); m.scale.set(s * (0.8 + rnd() * 0.6), s * (0.5 + rnd() * 0.4), s * (0.8 + rnd() * 0.6));
      m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      m.position.set(x, chao + 0.05 - (x * x + z * z) / (2 * R), z + zc); g.add(m);
    }
    const mats = [mat, matPedra];
    /* na Lua, a Terra lá em cima no céu preto */
    if (K.terraCeu) {
      const tm = new T.MeshStandardMaterial({map: tex('terra.jpg'), roughness: 1, transparent: true, opacity: 0});
      const terra = new T.Mesh(new T.SphereGeometry(3.2, 32, 20), tm); terra.position.set(-13, 15, -62); terra.rotation.set(0.4, 2.2, 0); g.add(terra);
      const halo = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(120,180,255,1)', 1), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0}));
      halo.scale.setScalar(10); halo.position.copy(terra.position); g.add(halo);
      mats.push(tm, halo.material);
    }
    g.userData.mats = mats;
    return g;
  }
  /* a nave chega pertinho do astro e desce devagar com jatos de ar embaixo; ao tocar o chão, levanta poeira */
  function pousar() {
    const E = est; if (!E || E.pouso) return;
    raiz.querySelector('.mj-premio')?.remove(); raiz.querySelector('.mj-escolher')?.remove();
    api.pararFala();
    const info = C.EXPED.astros[E.id] || {}, tipo = E.id === 'sol' ? 'sol' : info.pousa ? 'chao' : 'gas';
    const R = tipo === 'sol' ? 70 : 320, chao = -1.6;
    const centro = tipo === 'sol' ? new T.Vector3(0, 2, -110) : new T.Vector3(0, chao - R, -8);
    E.destino.children.forEach(c => { if (!c.isSprite) c.visible = false; });
    const n = E.nave;
    const jatos = [];
    if (tipo !== 'sol') for (const [x, z, s] of [[-0.55, 0.4, 1], [0.55, 0.4, 1], [0, -0.6, 0.85]]) {
      const j = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(215,245,255,1)', 1.3), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9}));
      j.center.set(0.5, 1); j.position.set(x, -0.75, z); j.scale.set(0.55 * s, 2.4 * s, 1); n.g.add(j); jatos.push(j);
    }
    E.pouso = {t: 0, tipo, R, chao, centro, posIni: E.destino.position.clone(), escIni: E.destino.scale.x, naveIni: n.g.position.clone(), jatos, poeira: [], tocou: false, camIni: camera.position.clone(), rotIni: E.destino.rotation.x};
    if (tipo === 'chao') { const ter = criarTerreno(E.id, chao, R); if (ter) { scene.add(ter); E.pouso.terreno = ter; } }
    /* o mundo de cada astro em volta da nave: céu, água, plantas, bichos, montanhas, nuvens... (js/mundos.js) */
    if (tipo !== 'sol' && window.MundosPouso) {
      try {
        const mundo = MundosPouso.criar(T, E.id, {chao, R, terreno: E.pouso.terreno || null, tex, texBrilho});
        scene.add(mundo.g); E.pouso.mundo = mundo;
        if (mundo.nevoa) scene.fog = new T.Fog(mundo.nevoa.cor, 9000, 20000);
        /* as nebulosas coloridas do espaço somem quando entra o céu do planeta */
        E.pouso.nebulas = mundo.semEstrelas ? scene.children.filter(c => c.isSprite && c.scale.x > 500) : [];
        /* nos planetas de gás, as faixas de nuvens ficam mais perto e vão andando com o vento */
        if (mundo.manterAstro && E.destino.material.map) { const mp = E.destino.material.map; mp.wrapS = mp.wrapT = T.RepeatWrapping; mp.repeat.set(9, 9); mp.needsUpdate = true; E.pouso.faixas = mp; }
      } catch (e) { console.warn('mundo do pouso', e); }
    }
    /* sem bolha do escudo em volta da nave depois de pousar */
    if (tipo !== 'sol') n.escudo.material.opacity = 0;
    n.g.rotation.set(0, 0, 0);
    if (tipo === 'sol') n.escudo.material.opacity = 0.45;
    { const f = $('#mj-fala'); if (f) { f.querySelector('p').textContent = M.pousando; f.classList.add('ativo'); clearTimeout(f._t); f._t = setTimeout(() => f.classList.remove('ativo'), 4000); } }
    som('chegada');
  }
  const lerpN = (a, b, k) => a + (b - a) * k;
  function atualizarPouso(dt) {
    const E = est, Q = E.pouso, n = E.nave; Q.t += dt;
    const ease = k => 1 - Math.pow(1 - Math.min(1, k), 3);
    /* 1) o astro cresce até virar o chão lá embaixo */
    const a = ease(Q.t / 3);
    E.destino.position.lerpVectors(Q.posIni, Q.centro, a);
    E.destino.scale.setScalar(Q.escIni + (Q.R - Q.escIni) * a);
    if (!Q.tocou) E.destino.rotation.y += dt * 0.02 * (1 - a);
    /* gira o astro para a nave descer perto do equador (e não no polo gelado) */
    if (Q.tipo !== 'sol') E.destino.rotation.x = Q.rotIni + (Math.PI / 2 - Q.rotIni) * a;
    /* o chão com crateras aparece quando o astro já virou chão; depois a bola some para não aparecer pelos buracos */
    if (Q.terreno) {
      const f = Math.min(1, Math.max(0, (Q.t - 1.6) / 1.4));
      Q.terreno.userData.mats.forEach(m => { m.opacity = m.isSpriteMaterial ? f * 0.5 : f; if (f >= 1 && m.transparent && !m.isSpriteMaterial) { m.transparent = false; m.needsUpdate = true; } });
      if (f >= 1 && E.destino.visible && !(Q.mundo && Q.mundo.manterAstro)) E.destino.visible = false;
    }
    if (Q.mundo) {
      const M2 = Q.mundo, f = Math.min(1, Math.max(0, (Q.t - 1.6) / 1.4));
      if (!Q.mundoPronto) { M2.fade(f); if (f >= 1) { Q.mundoPronto = true; if (!M2.manterAstro) E.destino.visible = false; } }
      if (M2.nevoa && scene.fog) { scene.fog.near = lerpN(9000, M2.nevoa.perto, f); scene.fog.far = lerpN(20000, M2.nevoa.longe, f); }
      if (M2.semEstrelas && E.estrelas) E.estrelas.material.opacity = 0.9 * (1 - f);
      if (Q.nebulas) Q.nebulas.forEach(n => { n.material.opacity = 0.8 * (1 - f); n.visible = f < 1; });
      if (Q.faixas) Q.faixas.offset.x += dt * 0.004;
      M2.anim(dt);
    }
    /* 2) a nave desce devagar; os jatos vão encurtando perto do chão */
    const alvoY = Q.tipo === 'chao' ? Q.chao + 0.85 : Q.tipo === 'gas' ? Q.chao + 2.6 : 1.5;
    const d = ease(Math.max(0, Q.t - 0.6) / 4.4);
    const yIni = 7;
    if (Q.t < 0.6) n.g.position.lerp(new T.Vector3(0, yIni, -8), Math.min(1, dt * 3));
    else n.g.position.set(0, yIni + (alvoY - yIni) * d + (Q.tipo !== 'chao' && d >= 1 ? Math.sin(Q.t * 1.6) * 0.25 : 0), -8);
    n.g.rotation.z = Math.sin(Q.t * 2.2) * 0.04 * (1 - d);
    const pulso = 0.85 + Math.sin(Q.t * 38) * 0.15;
    Q.jatos.forEach((j, i) => { const alto = (Q.tocou ? 0 : 2.4 - d * 1.6) * pulso; j.scale.set((i === 2 ? 0.47 : 0.55) * (0.9 + pulso * 0.1), Math.max(0.01, alto), 1); j.material.opacity = Q.tocou ? Math.max(0, j.material.opacity - dt * 2) : 0.9; });
    n.motores.forEach(m => m.scale.setScalar(0.4 * pulso));
    /* câmera atrás e um pouco acima, olhando a nave descer */
    camera.position.lerp(new T.Vector3(0, 2.6, 4.5), Math.min(1, dt * 2));
    camera.lookAt(0, n.g.position.y * 0.5, -10);
    /* 3) tocou o chão: poeira subindo para os lados */
    if (Q.tipo === 'chao' && d >= 1 && !Q.tocou) {
      Q.tocou = true; som('escudo');
      raiz.classList.remove('bateu'); void raiz.offsetWidth; raiz.classList.add('bateu');
      const cor = POEIRA[E.id] || 0xd0c8bc;
      for (let i = 0; i < 46; i++) {
        const sp = new T.Sprite(new T.SpriteMaterial({map: texBrilho('rgba(255,255,255,1)', 1), color: cor, transparent: true, depthWrite: false, opacity: 0.75}));
        const ang = Math.random() * Math.PI * 2, v = 1.2 + Math.random() * 3.2;
        sp.position.set((Math.random() - 0.5) * 2.4, Q.chao + 0.15, -8 + (Math.random() - 0.5) * 3);
        sp.scale.setScalar(0.6 + Math.random() * 0.6); scene.add(sp);
        Q.poeira.push({sp, vx: Math.cos(ang) * v, vz: Math.sin(ang) * v * 0.6, vy: 0.4 + Math.random() * 1.2, vida: 1.6 + Math.random() * 1.2, t: 0});
      }
    }
    for (let i = Q.poeira.length - 1; i >= 0; i--) {
      const p = Q.poeira[i]; p.t += dt; const k = p.t / p.vida;
      p.sp.position.x += p.vx * dt; p.sp.position.z += p.vz * dt; p.sp.position.y += p.vy * dt; p.vx *= 0.97; p.vz *= 0.97; p.vy *= 0.96;
      p.sp.scale.setScalar(p.sp.scale.x + dt * 1.6); p.sp.material.opacity = 0.75 * (1 - k);
      if (k >= 1) { scene.remove(p.sp); p.sp.material.dispose(); Q.poeira.splice(i, 1); }
    }
    if (!Q.falou && d >= 1) {
      Q.falou = true;
      const info = C.EXPED.astros[E.id];
      setTimeout(async () => {
        if (!est || est !== E || !raiz) return;
        raiz.insertAdjacentHTML('beforeend', `<div class="mj-pousado"><p>${info ? info.pouso : ''}</p>${botoesViagem(E.id, false)}</div>`);
        ligarBotoesViagem(E.id);
        if (info) { api.pararFala(); await api.falar(info.pouso); }
      }, Q.tipo === 'chao' ? 900 : 300);
    }
  }
  const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- música espacial suave e efeitos ---------- */
  function iniciarAudio() {
    try {
      if (!audio) {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const musica = ctx.createGain(), efeitos = ctx.createGain(); musica.connect(ctx.destination); efeitos.connect(ctx.destination);
        audio = {ctx, musica, efeitos, timers: []};
      }
      audio.ctx.resume(); ajustarAudio();
      /* acordes lentos e calmos */
      const acordes = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
      let k = 0;
      const tocar = () => {
        const t0 = audio.ctx.currentTime;
        acordes[k++ % acordes.length].forEach((f, i) => {
          for (const det of [-3, 3]) {
            const o = audio.ctx.createOscillator(), g = audio.ctx.createGain(), fl = audio.ctx.createBiquadFilter();
            o.type = i === 0 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = det;
            fl.type = 'lowpass'; fl.frequency.value = 900;
            g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.022, t0 + 2); g.gain.linearRampToValueAtTime(0, t0 + 6.4);
            o.connect(fl).connect(g).connect(audio.musica); o.start(t0); o.stop(t0 + 6.5);
          }
        });
        const brilho = audio.ctx.createOscillator(), gb = audio.ctx.createGain(); brilho.type = 'sine'; brilho.frequency.value = acordes[(k - 1) % acordes.length][2] * 2;
        gb.gain.setValueAtTime(0, t0 + 1); gb.gain.linearRampToValueAtTime(0.012, t0 + 1.4); gb.gain.exponentialRampToValueAtTime(0.0005, t0 + 4); brilho.connect(gb).connect(audio.musica); brilho.start(t0 + 1); brilho.stop(t0 + 4.2);
      };
      tocar(); audio.timers.push(setInterval(tocar, 6000));
      /* ronco suave do motor */
      const buf = audio.ctx.createBuffer(1, audio.ctx.sampleRate * 2, audio.ctx.sampleRate), d = buf.getChannelData(0); let ult = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; ult = (ult + 0.02 * w) / 1.02; d[i] = ult * 3; }
      const ruido = audio.ctx.createBufferSource(); ruido.buffer = buf; ruido.loop = true;
      const fm = audio.ctx.createBiquadFilter(); fm.type = 'lowpass'; fm.frequency.value = 260; const gm = audio.ctx.createGain(); gm.gain.value = 0.05;
      ruido.connect(fm).connect(gm).connect(audio.efeitos); ruido.start(); audio.motor = ruido;
    } catch (e) { audio = null; }
  }
  function ajustarAudio() { if (!audio) return; const D = dados(); audio.musica.gain.value = D.musica ? 1 : 0; audio.efeitos.gain.value = D.efeitos ? 1 : 0; }
  function pararAudio() { if (!audio) return; audio.timers.forEach(clearInterval); audio.timers = []; try { audio.motor && audio.motor.stop(); } catch (e) {} try { audio.ctx.close(); } catch (e) {} audio = null; }
  function som(tipo) {
    if (!audio || !dados().efeitos) return;
    const ctx = audio.ctx, t0 = ctx.currentTime;
    const nota = (f, ini, dur, onda = 'sine', vol = 0.12, f2) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = onda; o.frequency.setValueAtTime(f, t0 + ini); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + ini + dur); g.gain.setValueAtTime(0, t0 + ini); g.gain.linearRampToValueAtTime(vol, t0 + ini + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t0 + ini + dur); o.connect(g).connect(audio.efeitos); o.start(t0 + ini); o.stop(t0 + ini + dur + 0.05); };
    if (tipo === 'escudo') { nota(320, 0, 0.5, 'sine', 0.16, 180); nota(640, 0, 0.35, 'triangle', 0.08, 420); }
    else if (tipo === 'passa') nota(500 + Math.random() * 200, 0, 0.25, 'sine', 0.035, 260);
    else if (tipo === 'aviso') { nota(880, 0, 0.12, 'square', 0.04); nota(880, 0.18, 0.12, 'square', 0.04); }
    else if (tipo === 'chegada') [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.12, 0.5, 'triangle', 0.1));
  }

  window.MissaoEspacial = {abrir, _estado: () => est};
})();
