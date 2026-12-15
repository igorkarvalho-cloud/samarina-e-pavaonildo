/* Expedição Espacial: Samarina e Pavãonildo viram astronautas.
   Mapa 3D do Sistema Solar (tocar num astro faz a câmera voar até ele), astro em foco que dá para
   girar com o dedo e aproximar, nave espacial, pousos com o ambiente de cada astro e a parada
   "Além do Sistema Solar" com as ideias dos livros, contadas para crianças. */
(function () {
  'use strict';
  const ORDEM = ['sol', 'mercurio', 'venus', 'terra', 'lua', 'marte', 'jupiter', 'saturno', 'urano', 'netuno'];
  /* no mapa os astros ficam maiores (e a Lua bem visível) para a criança conseguir escolher */
  const ESC_MAPA = {sol: 1.15, mercurio: 3.1, venus: 2.4, terra: 2.25, lua: 1.9, marte: 2.6, jupiter: 1.75, saturno: 1.55, urano: 2.1, netuno: 2.1};
  const DADOS = {
    sol: {r: 6, d: 0, per: 1, tex: 'sol.jpg'},
    mercurio: {r: 1.3, d: 15, per: 0.24, tex: 'mercurio.jpg', a0: 0.6},
    venus: {r: 2.0, d: 24, per: 0.62, tex: 'venus.jpg', atm: '#ffd9a0', a0: 2.4},
    terra: {r: 2.2, d: 34, per: 1, tex: 'terra.jpg', atm: '#7fb8ff', a0: 4.1},
    lua: {r: 0.6, d: 5.4, per: 3, tex: 'lua.jpg', pai: 'terra', a0: 1},
    marte: {r: 1.7, d: 45, per: 1.88, tex: 'marte.jpg', atm: '#ffaa80', a0: 5.3},
    jupiter: {r: 4.6, d: 56, per: 11.9, tex: 'jupiter.jpg', a0: 1.2},
    saturno: {r: 3.6, d: 67, per: 29.4, tex: 'saturno.jpg', aneis: true, a0: 3.3},
    urano: {r: 2.7, d: 75, per: 84, tex: 'urano.jpg', atm: '#bff4ff', inclina: 1.7, a0: 0.2},
    netuno: {r: 2.6, d: 84, per: 165, tex: 'netuno.jpg', atm: '#7fa6ff', a0: 2.0}
  };
  /* ambiente de cada pouso: céu, o que aparece no céu, chão, partículas e gravidade (Terra = 1) */
  const AMB = {
    sol: {tipo: 'sol'},
    mercurio: {tipo: 'chao', ceu: 'radial-gradient(130% 90% at 78% 12%, #2a1e10 0%, #050507 45%, #000 100%)', estrelas: true, sol: {tam: 34, x: 78, y: 16}, chao: 'mercurio', tom: 'rgba(40,30,20,.25)', crateras: true, grav: 0.38, poeira: '#bdb4a8'},
    venus: {tipo: 'chao', ceu: 'linear-gradient(180deg,#a8661f 0%,#d79a43 40%,#efc070 75%,#f5d08a 100%)', sol: {tam: 16, x: 70, y: 14, fraco: true}, chao: 'venus-chao', tom: 'rgba(110,50,10,.35)', nevoa: 'rgba(245,200,110,.55)', raios: true, vulcao: '#7a3a14', grav: 0.9, poeira: '#c58a4a'},
    terra: {tipo: 'terra'},
    lua: {tipo: 'chao', ceu: 'linear-gradient(180deg,#000 0%,#05060c 70%,#0b0c12 100%)', estrelas: true, terraNoCeu: true, sol: {tam: 10, x: 14, y: 12}, chao: 'lua', tom: 'rgba(0,0,0,.15)', crateras: true, grav: 0.17, pegadas: true, poeira: '#cfcfcf'},
    marte: {tipo: 'chao', ceu: 'linear-gradient(180deg,#9c6a55 0%,#c98c6c 45%,#e2a985 80%,#e7b391 100%)', sol: {tam: 9, x: 68, y: 18, azul: true}, chao: 'marte', tom: 'rgba(90,30,10,.2)', vulcao: '#8a4a32', rochas: true, grav: 0.38, vento: 'rgba(200,110,70,.55)', poeira: '#c8643c'},
    jupiter: {tipo: 'gas', tex: 'jupiter.jpg', ceu: 'linear-gradient(180deg,#2b1d14 0%,#6b4a32 35%,#c59a6e 70%,#e9d2b0 100%)', luas: true, raios: true, mancha: true},
    saturno: {tipo: 'gas', tex: 'saturno.jpg', ceu: 'linear-gradient(180deg,#1a140c 0%,#5e4a2c 35%,#c8aa72 75%,#ecdcb0 100%)', aneisNoCeu: true},
    urano: {tipo: 'gas', tex: 'urano.jpg', ceu: 'linear-gradient(180deg,#0d2a33 0%,#3e8c99 40%,#9adbe2 80%,#c4eef1 100%)', neve: true},
    netuno: {tipo: 'gas', tex: 'netuno.jpg', ceu: 'linear-gradient(180deg,#050b2e 0%,#173c9a 45%,#3f72d8 80%,#6b97ea 100%)', vento: 'rgba(200,225,255,.7)', neve: true}
  };
  const ALEM = ['cosmos', 'galaxia', 'velocidade', 'buraco', 'universo', 'bigbang', 'ciclos'];

  let api, C, T, raiz, cv, renderer, scene, camera, clock, raf = 0, modo = 'mapa', foco = null;
  const objs = {}, alvos = [], rotulos = {};
  let tempo = 0, azim = 0, distMapa = 1, zoomMapa = 1, camAnim = null, focoDist = 1, rotVel = {x: 0, y: 0}, ultimoToque = 0;
  const ptrs = new Map(); let gesto = null;

  const $ = s => raiz.querySelector(s);
  const P = () => api.P();
  const selos = () => (P().selos ||= {});

  let tBalao = 0;
  async function falar(t) { api.pararFala(); balao(t); clearTimeout(tBalao); const r = await api.falar(t); tBalao = setTimeout(() => { const f = raiz && raiz.querySelector('.xp-fala'); f && f.classList.remove('ativo'); }, 4000); return r; }
  const ROSTO = {pav: ['img/pav-astronauta.webp', 'Pavãonildo'], get sam() { return ['img/sam-astronauta.webp', window.ASTRO === 'nicolas' ? 'Nicolas' : 'Samarina']; }, et: ['img/cena/amandex-rosto.webp', 'Amandex']};
  function balao(t, quem = 'pav') { const b = $('#xp-balao'); if (b) { b.textContent = t; b.parentElement.classList.add('ativo'); b.parentElement.dataset.quem = quem; const im = b.parentElement.querySelector('img'); if (im && im.getAttribute('src') !== ROSTO[quem][0]) { im.src = ROSTO[quem][0]; im.alt = ROSTO[quem][1]; } } }

  /* ---------- montar a tela ---------- */
  function abrir(_api) {
    api = _api; C = api.C; T = window.THREE;
    document.body.classList.add('em-expedicao');
    raiz = document.createElement('div'); raiz.className = 'xp'; raiz.id = 'xp';
    raiz.innerHTML = `
      <canvas id="xp-cv" aria-label="Sistema Solar em 3D. Toque num astro para ir até ele."></canvas>
      <div class="xp-rot" id="xp-rot" aria-hidden="true"></div>
      <div class="xp-topo">
        <button class="ico xp-ico" id="xp-casa" aria-label="Voltar ao jardim">${api.ICON_CASA}</button>
        <h2>Expedição espacial</h2>
        <div class="xp-selos" id="xp-selos" aria-label="Passaporte espacial"></div>
      </div>
      <div class="xp-fala"><img src="img/pav-astronauta.webp" alt="Pavãonildo"><p id="xp-balao"></p></div>
      <div class="xp-baixo" id="xp-baixo"></div>
      <div class="xp-pouso" id="xp-pouso" hidden></div>`;
    document.body.appendChild(raiz);
    cv = $('#xp-cv');
    $('#xp-casa').onclick = fechar;
    montarSelos();
    try { if (!T) throw new Error('THREE não carregou'); iniciar3D(); } catch (e) { console.warn('3D indisponível', e); semWebGL(e); return; }
    painelMapa();
    falar(C.EXPED.intro);
  }
  function fechar(semInicio) {
    encerrarCena(); api.pararFala(); cancelAnimationFrame(raf); raf = 0;
    try { renderer && renderer.dispose(); } catch (e) {}
    removeEventListener('resize', ajustar);
    raiz && raiz.remove(); raiz = null; document.body.classList.remove('em-expedicao');
    modo = 'mapa'; foco = null; piloto = null; pilotoEl = null;
    if (!semInicio) api.inicio();
  }
  function reiniciar() {
    const a = api; encerrarCena(); try { sairVoo(); } catch (e) {}
    fechar(true); window.Expedicao.abrir(a);
  }
  function semWebGL(e) {
    $('#xp-baixo').innerHTML = `<div class="xp-painel"><p class="xp-nome" style="font-size:22px">Este aparelho não conseguiu abrir o espaço em 3D.</p><p style="color:#cfc6ee;font:600 13px Nunito,sans-serif;margin:6px 0 0">Detalhe para o papai: ${String((e && e.message) || e || '').replace(/[<>&]/g, '').slice(0, 160)} · ${navigator.userAgent.replace(/[<>&]/g, '').slice(0, 140)}</p></div>`;
  }
  const mini = id => `<img src="img/astros/${id}.png" alt="">`;
  function montarSelos() {
    const s = selos();
    $('#xp-selos').innerHTML = ORDEM.map(id => `<span class="selo ${s[id] ? 'tem' : ''}" title="${C.CEU[id].so}">${mini(id)}</span>`).join('');
  }

  /* ---------- 3D ---------- */
  function texCanvasBrilho(cor, forca = 1) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, cor); gr.addColorStop(0.25 / forca, cor); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function iniciar3D() {
    alvos.length = 0; for (const k in objs) delete objs[k]; for (const k in rotulos) delete rotulos[k];
    /* iPads mais antigos às vezes recusam o 3D com antialias: tenta de novo com o modo mais simples */
    try { renderer = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
    catch (e) { renderer = new T.WebGLRenderer({canvas: cv, antialias: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false}); }
    const fraco = (navigator.deviceMemory && navigator.deviceMemory <= 2) || /iPad|iPhone/.test(navigator.userAgent) && Math.max(screen.width, screen.height) <= 1112;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, fraco ? 1.25 : 1.75));
    /* se o iPad ficar sem memória de vídeo, o 3D é refeito sozinho (antes a tela ficava branca) */
    cv.addEventListener('webglcontextlost', ev => {
      ev.preventDefault(); console.warn('3D perdido; refazendo');
      clearTimeout(cv._refaz); cv._refaz = setTimeout(() => { if (raiz && renderer && renderer.getContext().isContextLost()) reiniciar(); }, 1200);
    });
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(45, 1, 0.05, 3000);
    clock = new T.Clock();
    const carregador = new T.TextureLoader();
    const tex = (n, srgb = true) => { const t = carregador.load('img/tex/' + n); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

    const fundo = new T.Mesh(new T.SphereGeometry(1200, 48, 24), new T.MeshBasicMaterial({map: tex('estrelas.jpg'), side: T.BackSide, color: 0x9a9aa8}));
    scene.add(fundo);
    scene.add(new T.AmbientLight(0x404058, 0.35));
    const luz = new T.PointLight(0xffffff, 3.2, 0, 0); scene.add(luz);

    for (const id of ORDEM) {
      const d = DADOS[id];
      const grupo = new T.Group();
      let mat;
      if (id === 'sol') mat = new T.MeshBasicMaterial({map: tex(d.tex)});
      else mat = new T.MeshStandardMaterial({map: tex(d.tex), roughness: 0.95, metalness: 0});
      if (id === 'terra') { mat.roughnessMap = tex('terra-brilho.jpg', false); mat.roughness = 1; mat.normalMap = tex('terra-relevo.jpg', false); mat.normalScale = new T.Vector2(0.6, 0.6); }
      const malha = new T.Mesh(new T.SphereGeometry(d.r, 96, 64), mat);
      const giro = new T.Group(); giro.add(malha);
      if (d.inclina) giro.rotation.z = d.inclina; else giro.rotation.z = 0.25;
      grupo.add(giro);
      if (id === 'terra') {
        const nuv = new T.Mesh(new T.SphereGeometry(d.r * 1.012, 96, 64), new T.MeshStandardMaterial({map: tex('nuvens.png'), transparent: true, depthWrite: false, roughness: 1}));
        giro.add(nuv); objs.nuvens = nuv;
      }
      if (d.aneis) {
        const g = new T.RingGeometry(d.r * 1.24, d.r * 2.3, 160, 1);
        const pos = g.attributes.position, uv = g.attributes.uv, v = new T.Vector3();
        for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - d.r * 1.24) / (d.r * 1.06), 0.5); }
        const t = tex('aneis.png');
        const anel = new T.Mesh(g, new T.MeshBasicMaterial({map: t, transparent: true, side: T.DoubleSide, depthWrite: false, color: 0xd8d2c4}));
        anel.rotation.x = -Math.PI / 2 + 0.47; grupo.add(anel);
      }
      if (d.atm) {
        const s = new T.Sprite(new T.SpriteMaterial({map: texCanvasBrilho(d.atm, 1.6), blending: T.AdditiveBlending, transparent: true, opacity: 0.45, depthWrite: false}));
        s.scale.setScalar(d.r * 2.9); grupo.add(s);
      }
      if (id === 'sol') {
        const s1 = new T.Sprite(new T.SpriteMaterial({map: texCanvasBrilho('rgba(255,200,90,1)', 1.2), blending: T.AdditiveBlending, transparent: true, opacity: 0.9, depthWrite: false}));
        s1.scale.setScalar(d.r * 5.2); grupo.add(s1);
        const s2 = new T.Sprite(new T.SpriteMaterial({map: texCanvasBrilho('rgba(255,140,40,1)', 2.5), blending: T.AdditiveBlending, transparent: true, opacity: 0.55, depthWrite: false}));
        s2.scale.setScalar(d.r * 11); grupo.add(s2);
      }
      /* alvo de toque maior que o astro, para dedos pequenos */
      const alvo = new T.Mesh(new T.SphereGeometry(Math.max(d.r * 1.8, id === 'lua' ? 1.1 : 2.4), 12, 8), new T.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false}));
      alvo.userData.id = id; grupo.add(alvo); alvos.push(alvo);
      objs[id] = {grupo, malha, giro, d};
      if (d.pai) objs[d.pai].grupo.add(grupo); else scene.add(grupo);
      if (d.d && !d.pai) {
        const pts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * d.d, 0, Math.sin(a) * d.d)); }
        const linha = new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: 0xcfd8ff, transparent: true, opacity: 0.16}));
        scene.add(linha); objs[id].orbita = linha;
      }
      const r = document.createElement('span'); r.textContent = C.CEU[id].so; $('#xp-rot').appendChild(r); rotulos[id] = r;
    }
    posicionar(0);
    ajustar(); addEventListener('resize', ajustar);
    camera.position.copy(poseMapa().pos); camera.lookAt(0, 0, 0);
    ligarGestos();
    raf = requestAnimationFrame(quadro);
  }
  function ajustar() {
    if (!renderer || !raiz) return;
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (voo) { voo.cam.aspect = w / h; voo.cam.updateProjectionMatrix(); }
    const meia = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    distMapa = 90 / (meia * Math.min(camera.aspect, 1)) * 0.98;
  }
  function poseMapa() {
    const dd = distMapa * zoomMapa, inc = 1.12; /* olhando quase de cima, como a tela do iPhone */
    return {pos: new T.Vector3(Math.sin(azim) * Math.cos(inc) * dd, Math.sin(inc) * dd, Math.cos(azim) * Math.cos(inc) * dd), alvo: new T.Vector3(0, 0, 0)};
  }
  function posicionar(t) {
    for (const id of ORDEM) {
      const o = objs[id], d = o.d;
      if (d.d) { const a = d.a0 + t * 0.35 / Math.sqrt(d.per); o.grupo.position.set(Math.cos(a) * d.d, 0, -Math.sin(a) * d.d); }
    }
  }
  const mundoPos = id => objs[id].malha.getWorldPosition(new T.Vector3());
  function poseFoco(id, dist) {
    const p = mundoPos(id);
    if (id === 'sol') return {pos: new T.Vector3(0, dist * 0.25, dist), alvo: p};
    const doSol = p.clone().normalize();
    const lado = new T.Vector3(-doSol.z, 0, doSol.x); /* de lado: aparece o dia e um pouco da noite */
    const dir = doSol.clone().multiplyScalar(-0.78).add(lado.multiplyScalar(0.55)).add(new T.Vector3(0, id === 'saturno' ? 0.75 : 0.28, 0)).normalize();
    return {pos: p.clone().add(dir.multiplyScalar(dist)), alvo: p};
  }
  const suave = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  function voar(destino, dur, fim) {
    const alvoAtual = new T.Vector3(); camera.getWorldDirection(alvoAtual);
    camAnim = {de: camera.position.clone(), deAlvo: camera.position.clone().add(alvoAtual.multiplyScalar(camera.position.distanceTo(destino.alvo))), para: destino, t: 0, dur, fim};
  }
  function quadro() {
    raf = requestAnimationFrame(quadro);
    const dtReal = Math.min(clock.getDelta(), 0.25), dt = Math.min(dtReal, 0.05);
    if (modo === 'mapa') { tempo += dt; posicionar(tempo); }
    for (const id of ORDEM) { const o = objs[id]; if (!(modo === 'foco' && foco === id)) o.malha.rotation.y += dt * (id === 'sol' ? 0.05 : 0.18); }
    if (objs.nuvens) objs.nuvens.rotation.y += dt * 0.02;
    for (const id of ORDEM) { const o = objs[id]; const alvo = (modo === 'mapa' || (modo === 'voando' && !foco)) ? (ESC_MAPA[id] || 1.8) : 1; const sc = o.grupo.scale.x + (alvo - o.grupo.scale.x) * Math.min(1, dt * 4); o.grupo.scale.setScalar(sc); }
    if (camAnim) {
      camAnim.t += dtReal / camAnim.dur; const k = suave(Math.min(camAnim.t, 1));
      camera.position.lerpVectors(camAnim.de, camAnim.para.pos, k);
      camera.lookAt(new T.Vector3().lerpVectors(camAnim.deAlvo, camAnim.para.alvo, k));
      if (camAnim.t >= 1) { const f = camAnim.fim; camAnim = null; f && f(); }
    } else if (modo === 'mapa') {
      const p = poseMapa(); camera.position.lerp(p.pos, 0.12); camera.lookAt(p.alvo);
    } else if (modo === 'foco' && foco) {
      const o = objs[foco];
      if (!gesto) { rotVel.x *= 0.94; rotVel.y *= 0.94; if (Math.abs(rotVel.y) < 0.0004 && performance.now() - ultimoToque > 2500) rotVel.y = 0.0016; }
      girarAstro(o, rotVel.x, rotVel.y);
      const p = poseFoco(foco, focoDist); camera.position.lerp(p.pos, 0.15); camera.lookAt(p.alvo);
    }
    const mostrar = modo === 'mapa' && !camAnim;
    for (const id of ORDEM) {
      const r = rotulos[id]; if (!mostrar) { r.style.opacity = 0; continue; }
      const v = mundoPos(id); v.y -= objs[id].d.r * 1.25 * escalaMundo(id); v.project(camera);
      r.style.opacity = 1; r.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px,${(-v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%,0)`;
    }
    if (modo === 'voo' && voo) { atualizarVoo(dtReal); renderer.render(voo.cena, voo.cam); }
    else if (modo !== 'pouso' && modo !== 'alem') renderer.render(scene, camera);
  }
  function girarAstro(o, dx, dy) {
    const q = new T.Quaternion();
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), dy); o.giro.quaternion.premultiply(q);
    q.setFromAxisAngle(new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), dx); o.giro.quaternion.premultiply(q);
  }

  /* ---------- gestos: tocar, arrastar e pinçar ---------- */
  function ligarGestos() {
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY}); ultimoToque = performance.now();
      gesto = ptrs.size === 2 ? {pinca: dist2(), zoom: modo === 'foco' ? focoDist : zoomMapa} : {moveu: false}; rotVel = {x: 0, y: 0}; });
    cv.addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId); if (!p || !gesto) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; ultimoToque = performance.now();
      if (gesto.pinca) { const k = gesto.pinca / Math.max(dist2(), 1); if (modo === 'foco') focoDist = limitarDist(gesto.zoom * k); else zoomMapa = Math.min(1.35, Math.max(0.45, gesto.zoom * k)); return; }
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 8) gesto.moveu = true;
      if (!gesto.moveu) return;
      if (modo === 'foco') { rotVel = {x: dy * 0.008, y: dx * 0.008}; girarAstro(objs[foco], rotVel.x, rotVel.y); }
      else if (modo === 'mapa') azim -= dx * 0.006;
    });
    const fim = e => {
      const g = gesto; ptrs.delete(e.pointerId);
      if (ptrs.size === 0) { if (g && !g.pinca && !g.moveu) tocar(e); gesto = null; }
      else gesto = {moveu: true};
    };
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
    cv.addEventListener('wheel', e => { e.preventDefault(); const k = Math.exp(e.deltaY * 0.0012); if (modo === 'foco') focoDist = limitarDist(focoDist * k); else zoomMapa = Math.min(1.35, Math.max(0.45, zoomMapa * k)); }, {passive: false});
  }
  const dist2 = () => { const [a, b] = [...ptrs.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 1; };
  const limitarDist = d => { const r = objs[foco].d.r; const min = foco === 'saturno' ? r * 3 : r * 1.7, max = r * 12; return Math.min(max, Math.max(min, d)); };
  /* no foco, a criança pode levar a nave com o dedo até o planeta (ou só tocar na nave) */
  function sobrePlaneta(x, y) {
    if (!foco || !objs[foco]) return false;
    const r0 = cv.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((x - r0.left) / r0.width * 2 - 1, -(y - r0.top) / r0.height * 2 + 1), camera);
    if (ray.intersectObject(objs[foco].grupo, true).length) return true;
    const t = telaDe(foco); return Math.hypot(t.x - x, t.y - y) < t.r + 24;
  }
  function descerNoPlaneta(nv, x, y) {
    const b = nv.getBoundingClientRect(), [tx, ty] = nv._pos || [0, 0];
    nv.style.animation = 'none'; nv.style.transition = 'transform .7s cubic-bezier(.5,0,.8,.4), opacity .7s';
    nv.style.transform = `translate(${tx + x - b.left - b.width / 2}px,${ty + y - b.top - b.height / 2}px) scale(.25)`; nv.style.opacity = '0';
    api.sfx('whoosh'); modo = 'descendo'; setTimeout(() => { modo = 'foco'; visitar(); }, 700);
  }
  function arrastarParada(nv) {
    if (!nv) return;
    const DX = 22, DY = -44; let arr = null;
    nv.addEventListener('pointerdown', e => {
      if (modo !== 'foco' || camAnim) return;
      e.preventDefault(); e.stopPropagation(); try { nv.setPointerCapture(e.pointerId); } catch (_) {}
      const b = nv.getBoundingClientRect();
      arr = {x0: e.clientX, y0: e.clientY, cx: b.left + b.width / 2, cy: b.top + b.height / 2, movido: false};
      nv.style.animation = 'none'; nv.style.transition = 'transform .12s ease-out';
    });
    nv.addEventListener('pointermove', e => {
      if (!arr) return;
      if (!arr.movido && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 10) return;
      if (!arr.movido) { arr.movido = true; api.sfx('pop'); setTimeout(() => { nv.style.transition = 'none'; }, 120); }
      const tx = e.clientX + DX - arr.cx, ty = e.clientY + DY - arr.cy; nv._pos = [tx, ty];
      nv.style.transform = `translate(${tx}px,${ty}px)`;
      nv.classList.toggle('sobre', sobrePlaneta(e.clientX + DX, e.clientY + DY));
    });
    const solta = e => {
      if (!arr) return; const a = arr; arr = null; nv.classList.remove('sobre');
      if (!a.movido) { visitar(); return; }
      const [tx, ty] = nv._pos || [0, 0], x = a.cx + tx, y = a.cy + ty;
      if (sobrePlaneta(x, y)) { descerNoPlaneta(nv, x, y); return; }
      nv.style.transition = 'transform .5s cubic-bezier(.3,1.4,.5,1)'; nv.style.transform = ''; nv._pos = null;
      setTimeout(() => { nv.style.animation = ''; nv.style.transition = ''; }, 520);
    };
    nv.addEventListener('pointerup', solta); nv.addEventListener('pointercancel', solta);
  }
  function tocar(e) {
    if (camAnim) return;
    if (modo === 'foco' && foco) {
      /* no planeta em foco, um toque nele faz a nave descer para a atmosfera */
      const r0 = cv.getBoundingClientRect(), ray0 = new T.Raycaster();
      ray0.setFromCamera(new T.Vector2((e.clientX - r0.left) / r0.width * 2 - 1, -(e.clientY - r0.top) / r0.height * 2 + 1), camera);
      if (ray0.intersectObject(objs[foco].grupo, true).length) {
        const nv = raiz.querySelector('.nave.parada');
        if (nv) { const b = nv.getBoundingClientRect(); nv.style.animation = 'none'; nv.style.transition = 'transform .7s cubic-bezier(.5,0,.8,.4), opacity .7s'; nv.style.transform = `translate(${e.clientX - b.left - b.width / 2}px,${e.clientY - b.top - b.height / 2}px) scale(.25)`; nv.style.opacity = '0'; }
        api.sfx('whoosh'); modo = 'descendo'; setTimeout(() => { modo = 'foco'; visitar(); }, 700);
      }
      return;
    }
    if (modo !== 'mapa') return;
    const r = cv.getBoundingClientRect();
    const m = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    const ray = new T.Raycaster(); ray.setFromCamera(m, camera);
    const hits = ray.intersectObjects(alvos, false);
    if (hits.length) { hits.sort((a, b) => (a.object.userData.id === 'lua' ? -1 : 0) - (b.object.userData.id === 'lua' ? -1 : 0)); focar(hits[0].object.userData.id); }
  }

  /* ---------- mapa e foco ---------- */
  /* ---------- nave pilotada com o dedo no mapa ---------- */
  let piloto = null, pilotoEl = null, ultimoVisitado = null;
  function montarPiloto() {
    raiz.querySelector('.nave.piloto')?.remove();
    raiz.insertAdjacentHTML('beforeend', naveHTML('piloto'));
    const el = pilotoEl = raiz.querySelector('.nave.piloto');
    if (!piloto) piloto = {x: Math.min(innerWidth * 0.2, 220), y: innerHeight * 0.72, tilt: 0, lado: 1};
    piloto.x = Math.min(Math.max(piloto.x, 60), innerWidth - 60); piloto.y = Math.min(Math.max(piloto.y, 110), innerHeight - 120);
    posPiloto();
    let arr = null;
    el.addEventListener('pointerdown', e => { e.stopPropagation(); el.setPointerCapture(e.pointerId); arr = {dx: piloto.x - e.clientX, dy: piloto.y - e.clientY}; el.classList.add('voando'); api.sfx('pop'); });
    el.addEventListener('pointermove', e => {
      if (!arr || modo !== 'mapa' || camAnim) return;
      const nx = Math.min(Math.max(e.clientX + arr.dx, 40), innerWidth - 40), ny = Math.min(Math.max(e.clientY + arr.dy, 90), innerHeight - 60);
      const vx = nx - piloto.x, vy = ny - piloto.y;
      if (Math.hypot(vx, vy) > 2) { if (Math.abs(vx) > 2) piloto.lado = vx >= 0 ? 1 : -1; piloto.tilt = Math.max(-0.6, Math.min(0.6, Math.atan2(vy, Math.abs(vx) + 0.001))); }
      piloto.x = nx; piloto.y = ny; posPiloto(); checarChegada();
    });
    const fim = () => { arr = null; el.classList.remove('voando'); piloto.tilt = 0; posPiloto(); };
    el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
  }
  function posPiloto() {
    if (!pilotoEl) return;
    pilotoEl.style.transform = `translate(${piloto.x}px,${piloto.y}px) translate(-50%,-50%) scaleX(${piloto.lado}) rotate(${piloto.tilt}rad)`;
  }
  let _esc = null;
  function escalaMundo(id) { _esc = _esc || new T.Vector3(); return objs[id].grupo.getWorldScale(_esc).x; }
  function telaDe(id) {
    const c = mundoPos(id), v = c.clone().project(camera);
    const dir = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(objs[id].d.r * escalaMundo(id));
    const b = c.clone().add(dir).project(camera);
    const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
    return {x, y, r: Math.hypot((b.x - v.x) * 0.5 * innerWidth, (b.y - v.y) * 0.5 * innerHeight)};
  }
  function checarChegada() {
    /* escolhe o astro mais perto da nave (assim a Lua não fica "escondida" atrás da Terra) */
    let melhor = null, menor = Infinity;
    for (const id of ORDEM) {
      const t = telaDe(id), d = Math.hypot(t.x - piloto.x, t.y - piloto.y);
      if (id === ultimoVisitado) { if (d > t.r + 90) ultimoVisitado = null; continue; }
      const lim = Math.max(t.r, 18) + 44;
      if (d < lim && d / lim < menor) { menor = d / lim; melhor = id; }
    }
    if (melhor) { ultimoVisitado = melhor; api.sfx('acerto'); focar(melhor, true); }
  }
  function painelMapa() {
    montarPiloto();
    $('#xp-baixo').innerHTML = `<div class="xp-painel xp-mapa">
      <p class="xp-dica"><span class="xp-dedo" aria-hidden="true"></span>Leve a nave com o dedo até um planeta</p>
      <div class="xp-acoes"><button class="xp-bt xp-alem" id="xp-missao"><img src="img/nave-capacete.webp" alt=""><span>Missão espacial</span></button>
      <button class="xp-bt xp-alem" id="xp-alem"><img src="img/astros/galaxia.png" alt=""><span>Além do Sistema Solar</span></button></div></div>`;
    $('#xp-alem').onclick = alem;
    $('#xp-missao').onclick = () => { const a = api; fechar(true); a.abrirMissao(() => window.Expedicao.abrir(a)); };
  }
  /* nave com a Samarina e o Pavãonildo (imagens do papai); na Terra eles estão sem capacete */
  const naveHTML = (extra = '', semCapacete = false) => `<div class="nave ${extra} ${semCapacete ? 'sem' : ''}" aria-hidden="true"><i class="chama"></i><img src="img/${semCapacete ? 'nave-sem-capacete' : 'nave-capacete'}.webp" alt="" draggable="false"></div>`;
  function focar(id, pilotado = false) {
    foco = id; modo = 'voando'; api.sfx('whoosh'); ultimoVisitado = id;
    $('#xp-baixo').innerHTML = ''; balao(''); $('.xp-fala').classList.remove('ativo');
    if (pilotoEl) { const el = pilotoEl; pilotoEl = null; el.classList.add('entrando'); setTimeout(() => el.remove(), 700); }
    if (!pilotado) { raiz.insertAdjacentHTML('beforeend', naveHTML('voa')); const nv = raiz.querySelector('.nave.voa'); setTimeout(() => nv && nv.remove(), 1900); }
    focoDist = distInicial(id);
    voar(poseFoco(id, focoDist), 1.9, () => { modo = 'foco'; painelFoco(); });
  }
  function painelFoco() {
    const id = foco, k = ORDEM.indexOf(id), info = C.EXPED.astros[id], pousa = info.pousa;
    $('#xp-baixo').innerHTML = `<div class="xp-painel xp-foco">
      <div class="xp-linha-nome"><button class="xp-seta" id="xp-ant" aria-label="Astro anterior">‹</button><p class="xp-nome">${C.CEU[id].so}</p><button class="xp-seta" id="xp-prox" aria-label="Próximo astro">›</button></div>
      <div class="xp-acoes">
        <button class="xp-bt" id="xp-tudo" aria-label="Ver o Sistema Solar inteiro"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="#F7CF55"/><circle cx="12" cy="12" r="7" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/><circle cx="12" cy="12" r="10.5" fill="none" stroke="#fff" stroke-width="1.6" opacity=".45"/><circle cx="19" cy="12" r="1.8" fill="#7fb8ff"/></svg><span>Ver tudo</span></button>
        <button class="xp-bt" id="xp-menos" aria-label="Afastar">−</button><button class="xp-bt" id="xp-mais" aria-label="Aproximar">+</button>
        <button class="xp-bt" id="xp-rep" aria-label="Repetir">${api.ICON_SOM}<span>Repetir</span></button>
        <button class="xp-bt xp-pousar" id="xp-pousar">${naveMini()}<span>${id === 'sol' ? 'Chegar perto' : 'Visitar'}</span></button>
      </div></div>`;
    raiz.insertAdjacentHTML('beforeend', naveHTML('parada'));
    arrastarParada(raiz.querySelector('.nave.parada'));
    $('#xp-ant').onclick = () => trocar(-1); $('#xp-prox').onclick = () => trocar(1);
    $('#xp-tudo').onclick = verTudo; $('#xp-rep').onclick = () => falar(C.CEU[id].livro);
    $('#xp-mais').onclick = () => { focoDist = limitarDist(focoDist * 0.78); }; $('#xp-menos').onclick = () => { focoDist = limitarDist(focoDist * 1.28); };
    $('#xp-pousar').onclick = visitar;
    (async () => { await falar(C.CEU[id].livro); if (foco === id && !P().dicaGiro) { P().dicaGiro = 1; api.salvar(); falar(C.EXPED.gira); } })();
  }
  const distInicial = id => DADOS[id].r * (id === 'saturno' ? 5.2 : id === 'sol' ? 3.6 : 3.4) * (camera.aspect < 1 ? Math.max(1, 0.8 / camera.aspect) : 1);
  const naveMini = () => `<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M6 12 Q6 5 18 4 L28 4 Q38 6 39 12 Q38 18 28 20 L18 20 Q6 19 6 12Z" fill="#fff"/><circle cx="26" cy="11" r="4" fill="#40C9C6"/><path d="M6 12 Q0 9 1 12 Q0 15 6 12Z" fill="#F7A440"/></svg>`;
  function limparNave() { raiz.querySelectorAll('.nave:not(.piloto)').forEach(n => n.remove()); }
  function trocar(dir) {
    const k = (ORDEM.indexOf(foco) + dir + ORDEM.length) % ORDEM.length; api.pararFala(); limparNave();
    const id = ORDEM[k]; foco = id; modo = 'voando'; $('#xp-baixo').innerHTML = ''; api.sfx('whoosh');
    focoDist = distInicial(id);
    voar(poseFoco(id, focoDist), 1.5, () => { modo = 'foco'; painelFoco(); });
  }
  function verTudo() {
    api.pararFala(); limparNave(); $('#xp-baixo').innerHTML = ''; modo = 'voando'; foco = null; $('.xp-fala').classList.remove('ativo');
    voar(poseMapa(), 1.6, () => { modo = 'mapa'; painelMapa(); });
  }

  /* ---------- pousos ---------- */
  /* ---------- voo pela atmosfera de cada astro (3D): o chão ou o mar de nuvens passa embaixo da nave ---------- */
  const VOO = {
    sol: {ceu: ['#c2410c', '#ff8a2a', '#ffd27a'], chao: 'sol.jpg', rep: [3, 3], brilhaChao: true, nevoa: '#ff9d3c', dens: 0.0022, nuvem: {cor: '#ffd27a', n: 26, op: 0.55, alt: [4, 60]}, part: 'brasas', labaredas: true, solCeu: null},
    mercurio: {ceu: ['#000000', '#040407', '#15110c'], chao: 'mercurio.jpg', rep: [5, 5], nevoa: '#15110c', dens: 0.0009, nuvem: null, estrelas: true, solCeu: {tam: 520, cor: '#fff7da'}, crateras3d: true, semAr: true, tomCratera: 0xd8cfc2, tomPedra: 0x8f8273},
    venus: {ceu: ['#6b3a10', '#c98a3a', '#f2c779'], chao: 'marte.jpg', tom: 0xd89048, rep: [4, 4], nevoa: '#e3ab5e', dens: 0.0075, nuvem: {cor: '#f3cf7d', n: 46, op: 0.75, alt: [10, 120]}, raios: true, vulcoes: '#6e3a1a', solCeu: {tam: 220, cor: '#ffe9b0', fraco: true}},
    terra: {ceu: ['#1f5fc8', '#6fa8ee', '#d4e9ff'], chao: 'terra.jpg', rep: [3, 0.32], ofY: 0.36, nevoa: '#c4ddf6', dens: 0.0009, nuvem: {cor: '#ffffff', n: 40, op: 0.9, alt: [20, 110]}, solCeu: {tam: 140, cor: '#fffbe8'}},
    lua: {ceu: ['#000000', '#020205', '#0b0c12'], chao: 'lua.jpg', rep: [4, 1.2], ofY: 0.3, nevoa: '#0b0c12', dens: 0.0007, nuvem: null, estrelas: true, terraCeu: true, solCeu: {tam: 110, cor: '#ffffff'}, crateras3d: true, semAr: true},
    marte: {ceu: ['#8d5a40', '#c98c6c', '#e8b48e'], chao: 'marte.jpg', rep: [4, 1.2], ofY: 0.3, nevoa: '#dca07c', dens: 0.004, nuvem: {cor: '#e8b090', n: 18, op: 0.35, alt: [10, 80]}, part: 'poeira', vulcoes: '#8a4a32', solCeu: {tam: 70, cor: '#e6f0ff', azul: true}},
    jupiter: {ceu: ['#2b1d14', '#8a6646', '#dcc29a'], chao: 'jupiter.jpg', rep: [1.6, 1], nevoa: '#cfae84', dens: 0.0045, nuvem: {cor: '#f3e3c6', n: 50, op: 0.8, alt: [-20, 120]}, raios: true, luas: true, solCeu: {tam: 50, cor: '#fff3d0'}},
    saturno: {ceu: ['#2c2416', '#a08858', '#ead7a8'], chao: 'saturno.jpg', rep: [1.6, 1], nevoa: '#dcc694', dens: 0.0042, nuvem: {cor: '#f6e8c4', n: 44, op: 0.75, alt: [-20, 110]}, aneisCeu: true, solCeu: {tam: 40, cor: '#fff3d0'}},
    urano: {ceu: ['#0b3640', '#4fa6b3', '#c3eef2'], chao: 'urano.jpg', rep: [1.6, 1], nevoa: '#ace4ea', dens: 0.006, nuvem: {cor: '#e6fbff', n: 40, op: 0.7, alt: [-20, 110]}, part: 'neve', solCeu: {tam: 26, cor: '#ffffff'}},
    netuno: {ceu: ['#040a2e', '#173c9a', '#5c8ee8'], chao: 'netuno.jpg', rep: [1.6, 1], nevoa: '#5381d8', dens: 0.0055, nuvem: {cor: '#e8f1ff', n: 40, op: 0.75, alt: [-20, 110], esticada: true}, part: 'vento', solCeu: {tam: 18, cor: '#ffffff'}}
  };
  let voo = null;
  function texNuvem() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    for (let i = 0; i < 14; i++) {
      const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 22 + Math.random() * 34;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texCeu(cores) {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, cores[0]); gr.addColorStop(0.55, cores[1]); gr.addColorStop(1, cores[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function criarVoo(id) {
    const V = VOO[id], car = new T.TextureLoader();
    const tex = (n, rep) => { const t = car.load('img/tex/' + n); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; };
    const cena = new T.Scene();
    cena.fog = new T.FogExp2(new T.Color(V.nevoa), V.dens);
    const cam = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.5, 12000);
    cam.position.set(0, 46, 60); cam.lookAt(0, 20, -300);
    /* céu em degradê */
    const ceu = new T.Mesh(new T.SphereGeometry(6000, 32, 16), new T.MeshBasicMaterial({map: texCeu(V.ceu), side: T.BackSide, fog: false}));
    cena.add(ceu);
    if (V.estrelas) { const e = new T.Mesh(new T.SphereGeometry(5800, 32, 16), new T.MeshBasicMaterial({map: tex('estrelas.jpg'), side: T.BackSide, fog: false, transparent: true, opacity: 0.9, blending: T.AdditiveBlending})); cena.add(e); }
    cena.add(new T.AmbientLight(0xffffff, id === 'lua' || id === 'mercurio' ? 0.25 : 0.7));
    const sol = new T.DirectionalLight(0xffffff, id === 'mercurio' ? 3.2 : 2.2); sol.position.set(-300, 260, -400); cena.add(sol);
    /* chão (ou topo das nuvens): textura real do astro, rolando embaixo da nave */
    const tc = tex(V.chao, V.rep); if (V.ofY) tc.offset.y = V.ofY;
    const chaoMat = V.brilhaChao ? new T.MeshBasicMaterial({map: tc}) : new T.MeshStandardMaterial({map: tc, roughness: 1, color: V.tom || 0xffffff});
    const chao = new T.Mesh(new T.PlaneGeometry(6000, 6000, 1, 1), chaoMat); chao.rotation.x = -Math.PI / 2; cena.add(chao);
    const objsVoo = [];
    const add = (o, vel = 1) => { o.userData.vel = vel; cena.add(o); objsVoo.push(o); return o; };
    /* coisas no céu */
    const brilho = (cor, s, x, y, z, op = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({map: texCanvasBrilho(cor, 1.4), blending: T.AdditiveBlending, transparent: true, opacity: op, fog: false, depthWrite: false})); sp.scale.setScalar(s); sp.position.set(x, y, z); cena.add(sp); return sp; };
    if (V.solCeu) { brilho(V.solCeu.cor, V.solCeu.tam * (V.solCeu.fraco ? 2.4 : 1), 520, 520, -2200, V.solCeu.fraco ? 0.45 : 1); if (!V.solCeu.fraco) brilho(V.solCeu.azul ? 'rgba(150,190,255,1)' : 'rgba(255,220,150,1)', V.solCeu.tam * 3.2, 520, 520, -2210, 0.35); }
    if (V.terraCeu) { const t = new T.Sprite(new T.SpriteMaterial({map: car.load('img/astros/terra.png'), fog: false, transparent: true})); t.material.map.colorSpace = T.SRGBColorSpace; t.scale.setScalar(380); t.position.set(-620, 640, -2300); cena.add(t); }
    if (V.luas) for (const [x, y, s] of [[-700, 520, 60], [-300, 700, 38], [800, 760, 46]]) { const l = new T.Sprite(new T.SpriteMaterial({map: car.load('img/astros/lua.png'), fog: false, transparent: true, color: 0xf2e2c0})); l.material.map.colorSpace = T.SRGBColorSpace; l.scale.setScalar(s); l.position.set(x, y, -2400); cena.add(l); }
    if (V.aneisCeu) {
      /* os anéis vistos de dentro da atmosfera de Saturno: um arco enorme atravessando o céu */
      const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
      const img = new Image(); img.src = 'img/tex/aneis.png';
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      img.onload = () => {
        for (let k = 0; k < 220; k++) {
          const f = k / 220, sx = Math.floor(f * img.width);
          g.save(); g.translate(1024, 1250); g.scale(1, 0.5);
          g.beginPath(); g.arc(0, 0, 700 + f * 800, Math.PI, Math.PI * 2);
          g.lineWidth = 800 / 220 + 1.5; g.strokeStyle = 'rgba(0,0,0,0)';
          const cc = document.createElement('canvas'); cc.width = 1; cc.height = 1; const gg = cc.getContext('2d'); gg.drawImage(img, sx, Math.floor(img.height / 2), 1, 1, 0, 0, 1, 1);
          const d = gg.getImageData(0, 0, 1, 1).data; g.strokeStyle = `rgba(${d[0]},${d[1]},${d[2]},${(d[3] / 255) * 0.9})`;
          g.stroke(); g.restore();
        }
        t.needsUpdate = true;
      };
      const an = new T.Mesh(new T.PlaneGeometry(7000, 3500), new T.MeshBasicMaterial({map: t, transparent: true, fog: false, depthWrite: false}));
      an.position.set(0, 1700, -3200); an.rotation.z = 0.08; cena.add(an);
    }
    if (V.labaredas) for (let i = 0; i < 5; i++) {
      const arco = new T.Mesh(new T.TorusGeometry(40 + Math.random() * 50, 7, 10, 40, Math.PI), new T.MeshBasicMaterial({color: 0xffb24a, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, fog: false}));
      arco.position.set(-1200 + i * 600, 0, -400 - Math.random() * 900); add(arco, 1);
    }
    if (V.vulcoes) for (let i = 0; i < 3; i++) {
      const s = 1 + Math.random(); const vu = new T.Mesh(new T.ConeGeometry(170 * s, 120 * s, 40, 1, true), new T.MeshStandardMaterial({map: tex(V.chao, [1, 1]), color: new T.Color(V.vulcoes), roughness: 1}));
      vu.position.set(-1600 + i * 1300, 55 * s, -900 - i * 250); add(vu, 1);
    }
    /* chão sem ar (Lua e Mercúrio): crateras com borda iluminada e pedregulhos espalhados */
    if (V.crateras3d) {
      const tcr = texCratera();
      for (let i = 0; i < 34; i++) {
        const z = -30 - Math.pow(Math.random(), 0.8) * 1300, s = 40 + Math.random() * 180 + (-z) * 0.05;
        const cr = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({map: tcr, transparent: true, depthWrite: false, color: new T.Color(V.tomCratera || 0xffffff)}));
        cr.rotation.x = -Math.PI / 2; cr.rotation.z = Math.random() * 0.3; cr.position.set((Math.random() - 0.5) * 3000, 0.4 + i * 0.01, z); add(cr, 1);
      }
      const matPedra = new T.MeshStandardMaterial({color: V.tomPedra || 0x9a9a9a, roughness: 1, flatShading: true});
      for (let i = 0; i < 46; i++) {
        const g = new T.DodecahedronGeometry(1, 1), pos = g.attributes.position;
        for (let k = 0; k < pos.count; k++) { const f = 0.75 + Math.sin(k * 12.9898 + i * 7.1) * 0.5 * 0.5; pos.setXYZ(k, pos.getX(k) * f, pos.getY(k) * f * 0.7, pos.getZ(k) * f); }
        g.computeVertexNormals();
        const s = 2 + Math.random() * (Math.random() < 0.2 ? 16 : 6), pe = new T.Mesh(g, matPedra);
        pe.scale.setScalar(s); pe.rotation.set(Math.random() * 3, Math.random() * 3, 0);
        pe.position.set((Math.random() - 0.5) * 3000, s * 0.35, -20 - Math.random() * 900); add(pe, 1);
      }
    }
    /* nuvens em várias profundidades: as de perto passam rápido, as de longe devagar */
    if (V.nuvem) {
      const tn = texNuvem();
      for (let i = 0; i < V.nuvem.n; i++) {
        const sp = new T.Sprite(new T.SpriteMaterial({map: tn, color: new T.Color(V.nuvem.cor), transparent: true, opacity: V.nuvem.op * (0.6 + Math.random() * 0.4), depthWrite: false}));
        const z = -40 - Math.random() * 1400, s = 60 + Math.random() * 160 + (-z) * 0.12;
        sp.scale.set(s * (V.nuvem.esticada ? 3.2 : 2), s, 1);
        sp.position.set((Math.random() - 0.5) * 2400, V.nuvem.alt[0] + Math.random() * (V.nuvem.alt[1] - V.nuvem.alt[0]), z);
        add(sp, 1);
      }
      /* nuvens bem pertinho, passando na frente: a sensação de estar dentro da atmosfera */
      for (let i = 0; i < 6; i++) {
        const sp = new T.Sprite(new T.SpriteMaterial({map: tn, color: new T.Color(V.nuvem.cor), transparent: true, opacity: V.nuvem.op * 0.55, depthWrite: false}));
        sp.scale.set(90, 45, 1); sp.position.set(-1500 + i * 500 + Math.random() * 200, 30 + Math.random() * 22, -10 - Math.random() * 40); add(sp, 1.6);
      }
    }
    return {id, V, cena, cam, chao, tc, objsVoo, t: 0, vel: id === 'netuno' ? 130 : 80};
  }
  function texCratera() {
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    /* a luz vem da esquerda: a parede de dentro do lado esquerdo fica na sombra e a borda da direita brilha */
    const fundo = g.createRadialGradient(N * 0.56, N * 0.5, N * 0.05, N / 2, N / 2, N * 0.36); fundo.addColorStop(0, 'rgba(70,70,74,.75)'); fundo.addColorStop(0.7, 'rgba(40,40,44,.75)'); fundo.addColorStop(1, 'rgba(40,40,44,0)');
    g.fillStyle = fundo; g.beginPath(); g.arc(N / 2, N / 2, N * 0.36, 0, 7); g.fill();
    const sombra = g.createLinearGradient(N * 0.15, 0, N * 0.6, 0); sombra.addColorStop(0, 'rgba(0,0,0,.75)'); sombra.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sombra; g.beginPath(); g.arc(N / 2, N / 2, N * 0.34, 0, 7); g.fill();
    g.lineWidth = N * 0.07; g.strokeStyle = 'rgba(235,235,230,.85)'; g.beginPath(); g.arc(N / 2, N / 2, N * 0.37, -1.2, 1.2); g.stroke();
    g.strokeStyle = 'rgba(20,20,22,.5)'; g.beginPath(); g.arc(N / 2, N / 2, N * 0.37, 1.9, 4.4); g.stroke();
    const borda = g.createRadialGradient(N / 2, N / 2, N * 0.38, N / 2, N / 2, N * 0.5); borda.addColorStop(0, 'rgba(200,200,195,.35)'); borda.addColorStop(1, 'rgba(200,200,195,0)');
    g.fillStyle = borda; g.beginPath(); g.arc(N / 2, N / 2, N * 0.5, 0, 7); g.arc(N / 2, N / 2, N * 0.38, 0, 7, true); g.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function atualizarVoo(dt) {
    const v = voo; v.t += dt;
    const d = v.vel * dt;
    v.tc.offset.x += d / (6000 / v.V.rep[0]);
    for (const o of v.objsVoo) {
      o.position.x -= d * o.userData.vel;
      if (o.position.x < -1500) o.position.x += 3000;
      if (o.geometry && o.geometry.type === 'TorusGeometry') o.material.opacity = 0.55 + 0.35 * Math.sin(v.t * 1.5 + o.position.z);
    }
    posNaveVoo(dt);
    v.cam.position.y = 46 + Math.sin(v.t * 0.6) * 2;
    v.cam.rotation.z = Math.sin(v.t * 0.4) * 0.015;
  }
  function visitar() {
    const id = foco, info = C.EXPED.astros[id];
    api.pararFala(); limparNave(); modo = 'voo'; api.sfx('whoosh');
    voo = criarVoo(id); voo.cam.aspect = innerWidth / innerHeight; voo.cam.updateProjectionMatrix();
    const pz = $('#xp-pouso'); pz.hidden = false; pz.className = 'xp-pouso tipo-voo em-' + id;
    pz.innerHTML = `<div class="voo-nave"><div class="vn-sacode">${naveHTML('voando-ar', id === 'terra')}${id === 'terra' ? '' : '<img class="vn-sam" src="img/nave-sam.webp" alt=""><img class="vn-pav" src="img/nave-pav.webp" alt="">'}</div></div><canvas class="part"></canvas><div class="clarao"></div>`;
    const pousa = info.pousa;
    $('#xp-baixo').innerHTML = `<div class="xp-painel xp-foco"><div class="xp-acoes">
      <button class="xp-bt" id="xp-rep2">${api.ICON_SOM}<span>Repetir</span></button>
      ${id !== 'sol' ? `<button class="xp-bt xp-descer" id="xp-descer">${naveMini()}<span>${pousa ? 'Pousar' : 'Flutuar nas nuvens'}</span></button>` : ''}
      <button class="xp-bt xp-pousar" id="xp-decolar">${naveMini()}<span>${VOO[id].semAr ? 'Voltar pro espaço' : 'Sair da atmosfera'}</span></button></div></div>`;
    const fala = pousa ? info.extra : info.pouso;
    $('#xp-rep2').onclick = () => falar(fala);
    $('#xp-decolar').onclick = () => { const quente = $('#xp-pouso').classList.contains('quente'); pararDesvio(); decolar(); if (quente) setTimeout(() => falar(C.EXPED.alivio), 1300); };
    if (id !== 'sol') $('#xp-descer').onclick = () => { pararDesvio(); sairVoo(); pousar(); };
    arrastarNaveVoo(pz.querySelector('.voo-nave'));
    const parts = {brasas: {tipo: 'sol'}, poeira: {vento: 'rgba(210,130,90,.55)'}, neve: {neve: true}, vento: {vento: 'rgba(210,230,255,.75)', neve: true}};
    iniciarParticulas(pz, {...(parts[voo.V.part] || {}), raios: voo.V.raios, tipo: voo.V.part === 'brasas' ? 'sol' : 'voo'});
    (async () => {
      await new Promise(r => setTimeout(r, 700));
      if (id !== 'sol') { iniciarDesvio(id); }
      await falar(fala);
      await ganharSelo(id);
      if (id === 'sol' && modo === 'voo') calorDoSol();
      else if (modo === 'voo' && desvio && !P().dicaDesvio) { P().dicaDesvio = 1; api.salvar(); falar(C.EXPED.desvio); }
    })();
    if (id === 'sol') { pz.insertAdjacentHTML('beforeend', `<div class="termometro" aria-label="Temperatura"><i></i><span>🌡</span></div>`); }
  }
  /* perto do Sol esquenta: o termômetro sobe, o Pavãonildo sua e pede para a Samarina tirar a nave dali */
  function calorDoSol() {
    const pz = $('#xp-pouso'); if (!pz || modo !== 'voo') return;
    pz.classList.add('quente');
    pz.insertAdjacentHTML('beforeend', `<div class="sam-calor" aria-hidden="true"><div class="retrato"><img src="img/sam-astronauta.webp" alt=""><i class="boca"></i><i class="rubor"></i></div><i class="gota g1"></i><i class="gota g3"></i></div><div class="pav-calor" aria-hidden="true"><div class="retrato"><div class="vira"><img src="img/pav-astronauta.webp" alt=""><i class="boca-escura"></i><img class="mandibula" src="img/pav-astronauta.webp" alt=""></div><i class="rubor"></i></div><i class="gota g1"></i><i class="gota g2"></i><i class="gota g3"></i><i class="gota g4"></i><span class="calor-onda"></span></div>`);
    /* vão esquentando e ficando vermelhos aos pouquinhos (uns 12 segundos até o máximo) */
    const sac = pz.querySelector('.vn-sacode');
    if (sac && !sac.querySelector('.rubor')) { pz.querySelector('.vn-sam')?.insertAdjacentHTML('afterend', '<i class="rubor rubor-sam"></i>'); pz.querySelector('.vn-pav')?.insertAdjacentHTML('afterend', '<i class="rubor rubor-pav"></i>'); }
    const t0 = performance.now();
    const sobe = () => { if (!pz.isConnected || !pz.classList.contains('quente')) return; const q = Math.min(1, (performance.now() - t0) / 12000); pz.style.setProperty('--q', (q * q * (3 - 2 * q)).toFixed(3)); if (q < 1) requestAnimationFrame(sobe); };
    requestAnimationFrame(sobe);
    const bt = $('#xp-decolar'); bt && bt.classList.add('pisca-sair');
    (async () => { await falar(C.EXPED.calor); if (modo === 'voo' && pz.classList.contains('quente')) falarQuem('sam', C.SAM.calor); })();
  }
  /* ---------- jogo de desvio durante o voo pela atmosfera ---------- */
  const OBST = {
    terra: ['passaro', 'balao', 'tempestade', 'raio', 'furacao', 'nuvem', 'satelite', 'cometa', 'ovni'],
    marte: ['redemoinho', 'rocha', 'meteoro', 'satelite', 'cometa', 'ovni'],
    venus: ['raio', 'brasa', 'nuvem', 'furacao', 'cometa', 'satelite', 'ovni'],
    lua: ['meteoro', 'cometa', 'satelite', 'ovni'], mercurio: ['meteoro', 'cometa', 'satelite', 'ovni'],
    jupiter: ['raio', 'vortice', 'granizo', 'furacao', 'nuvem', 'cometa', 'satelite', 'ovni'],
    saturno: ['gelo', 'vortice', 'raio', 'furacao', 'nuvem', 'cometa', 'satelite', 'ovni'],
    urano: ['cristal', 'vortice', 'furacao', 'nuvem', 'cometa', 'satelite', 'ovni'],
    netuno: ['cristal', 'vortice', 'furacao', 'nuvem', 'cometa', 'satelite', 'ovni']
  };
  let desvio = null;
  function iniciarDesvio(id) {
    const pz = $('#xp-pouso'); if (!pz) return;
    pz.insertAdjacentHTML('beforeend', `<canvas class="desvio-cv"></canvas><div class="desvio-prog"><span>${VOO[id] && VOO[id].semAr ? 'Descendo até o chão' : 'Atravessando a atmosfera'}</span><div><i id="desvio-barra"></i></div></div>`);
    const cv2 = pz.querySelector('.desvio-cv'), g = cv2.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    const tam = () => { cv2.width = innerWidth * dpr; cv2.height = innerHeight * dpr; }; tam();
    desvio = {id, pz, cv: cv2, g, dpr, obs: [], t: 0, prox: 1.6, dur: 28, batidas: 0, desvios: 0, invul: 0, ultimo: performance.now(), raf: 0, fim: false, vel: 0.34};
    desvio.tecla = e => { if (e.key.startsWith('Arrow') && naveVoo) { e.preventDefault(); naveVoo.teclas[e.key] = e.type === 'keydown'; } };
    addEventListener('keydown', desvio.tecla); addEventListener('keyup', desvio.tecla);
    desvio.raf = requestAnimationFrame(passoDesvio);
  }
  function pararDesvio() { if (!desvio) return; cancelAnimationFrame(desvio.raf); removeEventListener('keydown', desvio.tecla); removeEventListener('keyup', desvio.tecla); desvio = null; }
  function criarObst() {
    const D = desvio, tipos = OBST[D.id], tipo = tipos[Math.floor(Math.random() * tipos.length)];
    const nv = D.pz.querySelector('.voo-nave .nave img').getBoundingClientRect();
    const alvoY = Math.random() < 0.7 ? nv.top + nv.height / 2 + (Math.random() - 0.5) * nv.height : innerHeight * (0.18 + Math.random() * 0.6);
    const TAM = {tempestade: 0.2, vortice: 0.2, redemoinho: 0.2, balao: 0.16, furacao: 0.27, nuvem: 0.26, ovni: 0.13, satelite: 0.1, cometa: 0.11};
    const VEL = {meteoro: 1.35, raio: 1.35, cometa: 1.55, ovni: 1.1, nuvem: 0.75, furacao: 0.85};
    const s = Math.min(innerWidth, innerHeight) * (TAM[tipo] || 0.12) * (0.85 + Math.random() * 0.4);
    D.obs.push({tipo, v: Math.floor(Math.random() * 3), x: innerWidth + s, y: Math.max(innerHeight * 0.14, Math.min(innerHeight * 0.82, alvoY)), s, vx: (D.vel + Math.random() * 0.08) * innerWidth * (VEL[tipo] || 1), vy: tipo === 'meteoro' ? innerHeight * 0.05 : tipo === 'cometa' ? innerHeight * 0.07 : tipo === 'cristal' || tipo === 'granizo' ? innerHeight * 0.03 : 0, rot: Math.random() * 6, fase: Math.random() * 6, onda: tipo === 'ovni' ? innerHeight * (0.12 + Math.random() * 0.1) : 0});
  }
  function passoDesvio(agora) {
    const D = desvio; if (!D) return;
    D.raf = requestAnimationFrame(passoDesvio);
    const dt = Math.min((agora - D.ultimo) / 1000, 0.05); D.ultimo = agora;
    if (D.fim) return;
    D.t += dt; D.invul -= dt;
    const prog = Math.min(1, D.t / D.dur);
    const barra = $('#desvio-barra'); if (barra) barra.style.width = (prog * 100) + '%';
    /* já começa movimentado e vai ficando mais rápido; desacelera um pouco quando ela bate */
    D.vel = Math.min(0.62, D.vel + dt * 0.008);
    D.prox -= dt;
    if (D.prox <= 0 && prog < 0.92) { criarObst(); if (D.t > 6 && Math.random() < 0.3) criarObst(); D.prox = 1.05 - Math.min(0.5, D.t * 0.02) + Math.random() * 0.45; }
    const g = D.g, k = D.dpr; g.clearRect(0, 0, D.cv.width, D.cv.height);
    const img = D.pz.querySelector('.voo-nave .nave img'); const r = img && img.getBoundingClientRect();
    const cx = r ? r.left + r.width * 0.55 : 0, cy = r ? r.top + r.height * 0.55 : 0, rx = r ? r.width * 0.4 : 0, ry = r ? r.height * 0.3 : 0;
    for (let i = D.obs.length - 1; i >= 0; i--) {
      const o = D.obs[i];
      o.x -= o.vx * dt; o.y += o.vy * dt; o.rot += dt * (o.tipo === 'furacao' ? 4 : 2); o.fase += dt * 8;
      if (o.onda) o.y = Math.max(innerHeight * 0.12, Math.min(innerHeight * 0.85, o.y + Math.cos(o.fase * 0.28) * o.onda * dt * 2.2));
      desenharObst(g, o, k);
      if (!o.bateu && r && D.invul <= 0) { const nx = (o.x - cx) / (rx + o.s * 0.4), ny = (o.y - cy) / (ry + o.s * 0.4); if (nx * nx + ny * ny < 1) bateuVoo(o, cx, cy); }
      if (!o.passou && o.x < cx - rx) { o.passou = true; if (!o.bateu) { D.desvios++; if (D.desvios === 6 || D.desvios === 16) falar(C.MISSAO.bem); } }
      if (o.x < -o.s * 2) D.obs.splice(i, 1);
    }
    if (D.faiscas) for (let i = D.faiscas.length - 1; i >= 0; i--) { const f = D.faiscas[i]; f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t <= 0) { D.faiscas.splice(i, 1); continue; } g.fillStyle = `rgba(255,${200 + Math.round(f.t * 90)},120,${f.t / 0.6})`; g.beginPath(); g.arc(f.x * k, f.y * k, (2 + f.t * 6) * k, 0, 7); g.fill(); }
    if (prog >= 1 && !D.fim) atravessou();
  }
  function bateuVoo(o, cx, cy) {
    const D = desvio; o.bateu = true; D.batidas++; D.invul = 1.2; D.vel = Math.max(0.2, D.vel - 0.04);
    o.vx = -o.vx * 0.6; o.vy = (o.y < cy ? -1 : 1) * innerHeight * 0.5;
    const nv = D.pz.querySelector('.voo-nave'); ['escudo-on', 'chacoalha'].forEach(c => nv.classList.remove(c)); void nv.offsetWidth; nv.classList.add('escudo-on', 'chacoalha');
    for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; D.faiscas = D.faiscas || []; D.faiscas.push({x: (o.x + cx) / 2, y: (o.y + cy) / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.6}); }
    D.pz.classList.remove('tremeu'); void D.pz.offsetWidth; D.pz.classList.add('tremeu');
    api.sfx('pop');
    if (D.batidas === 1 || D.batidas % 4 === 0) falar(C.MISSAO.escudo);
  }
  async function atravessou() {
    const D = desvio; D.fim = true; D.obs = []; D.g.clearRect(0, 0, D.cv.width, D.cv.height);
    D.pz.querySelector('.desvio-prog')?.classList.add('completo');
    api.sfx('festa'); api.confete();
    await falar(VOO[D.id] && VOO[D.id].semAr ? C.EXPED.chegouChao : C.EXPED.atravessou);
    if (modo !== 'voo' || !desvio || desvio !== D) return;
    if (D.id !== 'sol') { pararDesvio(); sairVoo(); pousar(); }
  }
  function naveVooMover(dx, dy) { const el = $('#xp-pouso .voo-nave'); if (el && el._mover) el._mover(dx, dy); }
  /* obstáculos desenhados uma vez em alta definição (com sombra, brilho e textura) e reaproveitados */
  const SPR = {};
  function rnd(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function spriteRocha(seed, c1, c2, c3, opc = {}) {
    const N = 256, [c, g] = tela(N, N), r = rnd(seed), R = N * 0.4;
    const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; pts.push([N / 2 + Math.cos(a) * R * (0.78 + r() * 0.24), N / 2 + Math.sin(a) * R * (0.78 + r() * 0.24)]); }
    const forma = () => { g.beginPath(); pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % pts.length]; const mx = (x + nx) / 2, my = (y + ny) / 2; i ? g.quadraticCurveTo(x, y, mx, my) : g.moveTo(mx, my); }); g.closePath(); };
    if (opc.brilho) { const gb = g.createRadialGradient(N / 2, N / 2, R * 0.6, N / 2, N / 2, N / 2); gb.addColorStop(0, opc.brilho); gb.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gb; g.fillRect(0, 0, N, N); }
    g.save(); forma(); g.clip();
    const gr = g.createRadialGradient(N * 0.38, N * 0.34, R * 0.1, N / 2, N / 2, R * 1.1); gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c3);
    g.fillStyle = gr; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.05 + r() * 0.08})`; g.beginPath(); g.arc(N * 0.15 + r() * N * 0.7, N * 0.15 + r() * N * 0.7, 1 + r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < (opc.crateras ?? 6); i++) {
      const x = N * 0.28 + r() * N * 0.44, y = N * 0.28 + r() * N * 0.44, rr = 6 + r() * 16;
      const gc = g.createRadialGradient(x - rr * 0.25, y - rr * 0.25, 0, x, y, rr); gc.addColorStop(0, 'rgba(0,0,0,.35)'); gc.addColorStop(0.75, 'rgba(0,0,0,.15)'); gc.addColorStop(0.86, 'rgba(255,255,255,.22)'); gc.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gc; g.beginPath(); g.ellipse(x, y, rr, rr * 0.8, r(), 0, 7); g.fill();
    }
    if (opc.rachaduras) { g.strokeStyle = opc.rachaduras; g.lineWidth = 3; g.shadowColor = opc.rachaduras; g.shadowBlur = 10; for (let i = 0; i < 5; i++) { g.beginPath(); let x = N / 2 + (r() - 0.5) * R, y = N / 2 + (r() - 0.5) * R; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } g.shadowBlur = 0; }
    const sombra = g.createLinearGradient(N * 0.3, N * 0.3, N * 0.85, N * 0.85); sombra.addColorStop(0, 'rgba(0,0,0,0)'); sombra.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = sombra; g.fillRect(0, 0, N, N);
    g.restore();
    g.save(); forma(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([60, 400]); g.lineDashOffset = 10; g.stroke(); g.restore();
    return c;
  }
  function spriteGelo(seed) {
    const N = 256, [c, g] = tela(N, N), r = rnd(seed), R = N * 0.38, n = 7, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * 0.3; pts.push([N / 2 + Math.cos(a) * R * (0.75 + r() * 0.3), N / 2 + Math.sin(a) * R * (0.75 + r() * 0.3)]); }
    const gb = g.createRadialGradient(N / 2, N / 2, R * 0.5, N / 2, N / 2, N / 2); gb.addColorStop(0, 'rgba(160,230,255,.45)'); gb.addColorStop(1, 'rgba(160,230,255,0)'); g.fillStyle = gb; g.fillRect(0, 0, N, N);
    pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % n]; const l = 0.55 + 0.45 * Math.cos(i * 1.7 + 1); g.fillStyle = `rgb(${Math.round(170 + l * 85)},${Math.round(215 + l * 40)},255)`; g.beginPath(); g.moveTo(N / 2 + (r() - 0.5) * 18, N / 2 + (r() - 0.5) * 18); g.lineTo(x, y); g.lineTo(nx, ny); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(N * 0.42, N * 0.38, 14, 7, -0.6, 0, 7); g.fill();
    return c;
  }
  function spriteCristal() {
    const N = 256, [c, g] = tela(N, N);
    g.translate(N / 2, N / 2); g.shadowColor = '#bfefff'; g.shadowBlur = 16; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); const gr = g.createLinearGradient(0, 0, 0, N * 0.44); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#9fdcff'); g.strokeStyle = gr; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, N * 0.42); g.stroke(); g.lineWidth = 7; for (const k of [0.2, 0.3]) { g.beginPath(); g.moveTo(0, N * k); g.lineTo(N * 0.09, N * (k + 0.08)); g.moveTo(0, N * k); g.lineTo(-N * 0.09, N * (k + 0.08)); g.stroke(); } }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill();
    return c;
  }
  function spriteRaio() {
    const W = 200, H = 320, [c, g] = tela(W, H);
    const gb = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); gb.addColorStop(0, 'rgba(255,245,180,.55)'); gb.addColorStop(1, 'rgba(255,245,180,0)'); g.fillStyle = gb; g.fillRect(0, 0, W, H);
    g.shadowColor = '#fff6b0'; g.shadowBlur = 24; g.fillStyle = '#fffbe0'; g.strokeStyle = '#f7c948'; g.lineWidth = 5; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(118, 18); g.lineTo(62, 150); g.lineTo(104, 150); g.lineTo(70, 302); g.lineTo(150, 128); g.lineTo(108, 128); g.lineTo(148, 18); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 4; g.strokeStyle = '#fff6b0'; g.beginPath(); g.moveTo(80, 200); g.lineTo(40, 230); g.lineTo(50, 260); g.stroke();
    return c;
  }
  function spriteNuvemTempestade(seed) {
    const W = 320, H = 240, [c, g] = tela(W, H), r = rnd(seed);
    const bolas = []; for (let i = 0; i < 9; i++) bolas.push([60 + r() * 200, 80 + r() * 50, 38 + r() * 34]);
    for (const [x, y, rr] of bolas) { const gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.5, rr * 0.1, x, y, rr); gr.addColorStop(0, '#9aa0b8'); gr.addColorStop(0.6, '#5a6078'); gr.addColorStop(1, '#3a3e52'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,32,48,.55)'; g.beginPath(); g.ellipse(W / 2, 140, 130, 26, 0, 0, 7); g.fill();
    g.shadowColor = '#fff6b0'; g.shadowBlur = 18; g.strokeStyle = '#fff3a0'; g.lineWidth = 7; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(160, 150); g.lineTo(140, 190); g.lineTo(166, 190); g.lineTo(146, 236); g.stroke();
    return c;
  }
  function spriteVortice(cor1, cor2) {
    const N = 300, [c, g] = tela(N, N);
    g.translate(N / 2, N / 2);
    const gb = g.createRadialGradient(0, 0, 0, 0, 0, N / 2); gb.addColorStop(0, cor1); gb.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gb; g.beginPath(); g.arc(0, 0, N / 2, 0, 7); g.fill();
    for (let b = 0; b < 3; b++) { g.rotate(Math.PI * 2 / 3); for (let i = 0; i < 60; i++) { const t = i / 60, a = t * 5.5, rr = 12 + t * N * 0.42; g.fillStyle = cor2.replace('A', (0.8 * (1 - t)).toFixed(2)); g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 3 + t * 16, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
    return c;
  }
  function spriteRedemoinho() {
    const W = 220, H = 320, [c, g] = tela(W, H);
    for (let i = 0; i < 26; i++) { const t = i / 26, y = 20 + t * 280, w = 100 - t * 80, alt = 9 + (1 - t) * 6; g.fillStyle = `rgba(${170 + Math.round(t * 40)},${95 + Math.round(t * 30)},${60 + Math.round(t * 20)},${0.35 + t * 0.35})`; g.beginPath(); g.ellipse(W / 2 + Math.sin(t * 9) * 10, y, w, alt, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,220,190,.5)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = 40 + i * 30, w = 90 - i * 8; g.beginPath(); g.ellipse(W / 2, y, w, 8, 0, 0.2, 2.8); g.stroke(); }
    return c;
  }
  function spritePassaro(fase) {
    const W = 240, H = 160, [c, g] = tela(W, H), asa = fase ? -38 : 34;
    g.translate(W / 2, H / 2); g.fillStyle = '#2f3a4f';
    g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-60, asa - 10, -112, asa); g.quadraticCurveTo(-60, asa * 0.4 + 10, -6, 12); g.fill();
    g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(60, asa - 10, 112, asa); g.quadraticCurveTo(60, asa * 0.4 + 10, 6, 12); g.fill();
    const gb = g.createLinearGradient(0, -14, 0, 18); gb.addColorStop(0, '#4b5a78'); gb.addColorStop(1, '#e8eef6'); g.fillStyle = gb;
    g.beginPath(); g.ellipse(0, 6, 34, 14, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(-30, 0, 12, 0, 7); g.fill(); g.fillStyle = '#f7b733'; g.beginPath(); g.moveTo(-41, -2); g.lineTo(-56, 2); g.lineTo(-41, 5); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(-33, -3, 2.6, 0, 7); g.fill();
    g.fillStyle = '#2f3a4f'; g.beginPath(); g.moveTo(30, 4); g.lineTo(56, -6); g.lineTo(56, 18); g.fill();
    return c;
  }
  function spriteBalao(seed) {
    const W = 220, H = 300, [c, g] = tela(W, H), r = rnd(seed), cores = [['#e5484d', '#F7CF55'], ['#40C9C6', '#8652C7'], ['#ff8a3d', '#2f6fd6']][Math.floor(r() * 3)];
    g.save(); g.beginPath(); g.moveTo(W / 2, 220); g.bezierCurveTo(10, 170, 0, 20, W / 2, 14); g.bezierCurveTo(W, 20, W - 10, 170, W / 2, 220); g.clip();
    for (let i = 0; i < 8; i++) { g.fillStyle = cores[i % 2]; g.fillRect(i * W / 8, 0, W / 8 + 1, 230); }
    const gs = g.createRadialGradient(W * 0.36, 70, 10, W / 2, 110, 140); gs.addColorStop(0, 'rgba(255,255,255,.45)'); gs.addColorStop(0.5, 'rgba(255,255,255,0)'); gs.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gs; g.fillRect(0, 0, W, 230);
    g.restore();
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 22, 216); g.lineTo(W / 2 - 18, 256); g.moveTo(W / 2 + 22, 216); g.lineTo(W / 2 + 18, 256); g.stroke();
    const gc = g.createLinearGradient(0, 256, 0, 292); gc.addColorStop(0, '#b07a44'); gc.addColorStop(1, '#6b4422'); g.fillStyle = gc; g.fillRect(W / 2 - 22, 256, 44, 34);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let y = 262; y < 290; y += 7) { g.beginPath(); g.moveTo(W / 2 - 22, y); g.lineTo(W / 2 + 22, y); g.stroke(); }
    return c;
  }
  function spriteMeteoro(seed) {
    const W = 520, H = 220, [c, g] = tela(W, H);
    const gr = g.createLinearGradient(140, 0, W, 0); gr.addColorStop(0, 'rgba(255,200,120,.9)'); gr.addColorStop(0.4, 'rgba(255,120,50,.5)'); gr.addColorStop(1, 'rgba(255,90,40,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(130, 70); g.quadraticCurveTo(330, 90, W, 110); g.quadraticCurveTo(330, 130, 130, 150); g.closePath(); g.fill();
    const fogo = g.createRadialGradient(110, 110, 20, 110, 110, 100); fogo.addColorStop(0, 'rgba(255,220,150,.9)'); fogo.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = fogo; g.beginPath(); g.arc(110, 110, 100, 0, 7); g.fill();
    g.drawImage(spriteRocha(seed, '#c9b8a3', '#7d6b5a', '#3a2e24', {crateras: 4}), 10, 10, 200, 200);
    return c;
  }
  function spriteCometa(seed) {
    const W = 600, H = 220, [c, g] = tela(W, H), r = rnd(seed);
    /* cauda de gás azulada e cauda de poeira dourada, apontando para trás */
    const ca = g.createLinearGradient(120, 0, W, 0); ca.addColorStop(0, 'rgba(200,240,255,.95)'); ca.addColorStop(0.35, 'rgba(120,200,255,.55)'); ca.addColorStop(1, 'rgba(90,160,255,0)');
    g.fillStyle = ca; g.beginPath(); g.moveTo(110, 80); g.quadraticCurveTo(360, 70, W, 60); g.lineTo(W, 120); g.quadraticCurveTo(360, 150, 110, 140); g.closePath(); g.fill();
    const cp = g.createLinearGradient(120, 0, W * 0.8, 0); cp.addColorStop(0, 'rgba(255,240,200,.7)'); cp.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = cp; g.beginPath(); g.moveTo(110, 110); g.quadraticCurveTo(300, 140, W * 0.8, 200); g.lineTo(W * 0.75, 215); g.quadraticCurveTo(300, 165, 110, 125); g.closePath(); g.fill();
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(140 + r() * 380, 80 + r() * 60, 1 + r() * 2.5, 0, 7); g.fill(); }
    const halo = g.createRadialGradient(110, 110, 10, 110, 110, 100); halo.addColorStop(0, 'rgba(255,255,255,1)'); halo.addColorStop(0.35, 'rgba(200,240,255,.8)'); halo.addColorStop(1, 'rgba(140,210,255,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(110, 110, 100, 0, 7); g.fill();
    g.drawImage(spriteGelo(seed + 5), 50, 50, 120, 120);
    return c;
  }
  function spriteSatelite() {
    const W = 400, H = 180, [c, g] = tela(W, H);
    g.translate(W / 2, H / 2);
    const painel = x => {
      const gp = g.createLinearGradient(0, -50, 0, 50); gp.addColorStop(0, '#3b6fd8'); gp.addColorStop(1, '#16307a'); g.fillStyle = gp;
      g.fillRect(x, -44, 120, 88); g.strokeStyle = '#9fc4ff'; g.lineWidth = 2;
      for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + i * 20, -44); g.lineTo(x + i * 20, 44); g.stroke(); }
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, -44 + i * 22); g.lineTo(x + 120, -44 + i * 22); g.stroke(); }
      g.strokeStyle = '#c9d3e0'; g.lineWidth = 4; g.strokeRect(x, -44, 120, 88);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x, -44); g.lineTo(x + 50, -44); g.lineTo(x, 10); g.fill();
    };
    g.fillStyle = '#9aa4b2'; g.fillRect(-80, -5, 160, 10);
    painel(-196); painel(76);
    const gc = g.createLinearGradient(-40, -40, 40, 40); gc.addColorStop(0, '#ffe08a'); gc.addColorStop(0.5, '#d9a33a'); gc.addColorStop(1, '#8a5a14'); g.fillStyle = gc;
    g.fillRect(-40, -38, 80, 76); g.strokeStyle = 'rgba(90,50,0,.5)'; g.lineWidth = 2; for (let i = -30; i < 40; i += 14) { g.beginPath(); g.moveTo(-40, i); g.lineTo(40, i + 6); g.stroke(); }
    g.fillStyle = '#e8edf3'; g.beginPath(); g.ellipse(0, -52, 30, 12, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#8a96a6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -52); g.lineTo(0, -38); g.stroke();
    g.fillStyle = '#ff5a5a'; g.shadowColor = '#ff5a5a'; g.shadowBlur = 12; g.beginPath(); g.arc(0, -64, 5, 0, 7); g.fill();
    return c;
  }
  function spriteFuracao(seed) {
    const N = 360, [c, g] = tela(N, N), r = rnd(seed);
    g.translate(N / 2, N / 2);
    const fundo = g.createRadialGradient(0, 0, 10, 0, 0, N / 2); fundo.addColorStop(0, 'rgba(60,66,84,.9)'); fundo.addColorStop(0.5, 'rgba(150,158,176,.55)'); fundo.addColorStop(1, 'rgba(200,205,215,0)');
    g.fillStyle = fundo; g.beginPath(); g.arc(0, 0, N / 2, 0, 7); g.fill();
    for (let b = 0; b < 4; b++) { g.rotate(Math.PI / 2); for (let i = 0; i < 70; i++) { const t = i / 70, a = t * 6, rr = 22 + t * N * 0.3; const l = 200 + Math.round(r() * 50); g.fillStyle = `rgba(${l},${l},${l + 5},${(0.85 * (1 - t * 0.7)).toFixed(2)})`; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 6 + t * 20, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(30,34,48,.95)'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke();
    for (let i = 0; i < 8; i++) { const a = r() * 7, rr = 50 + r() * 80; g.fillStyle = r() < 0.5 ? '#6b4a2a' : '#3e6b3a'; g.save(); g.translate(Math.cos(a) * rr, Math.sin(a) * rr); g.rotate(a); g.fillRect(-6, -3, 12, 6); g.restore(); }
    return c;
  }
  function spriteNuvemDensa(seed) {
    const W = 440, H = 280, [c, g] = tela(W, H), r = rnd(seed);
    const bolas = []; for (let i = 0; i < 16; i++) bolas.push([70 + r() * 300, 90 + r() * 110, 44 + r() * 46]);
    for (const [x, y, rr] of bolas) { const gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.5, rr * 0.1, x, y, rr); gr.addColorStop(0, '#d9dde6'); gr.addColorStop(0.55, '#8e94a6'); gr.addColorStop(1, '#5b6072'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(60,64,80,.5)'; g.beginPath(); g.ellipse(W / 2, 215, 180, 34, 0, 0, 7); g.fill();
    return c;
  }
  function spriteOvni(luz) {
    const W = 320, H = 220, [c, g] = tela(W, H);
    g.translate(W / 2, 120);
    /* cúpula de vidro com um alienígena verde simpático */
    const vd = g.createRadialGradient(-14, -56, 6, 0, -36, 70); vd.addColorStop(0, 'rgba(240,255,252,.45)'); vd.addColorStop(1, 'rgba(120,220,210,.14)');
    g.fillStyle = '#7ee06a'; g.beginPath(); g.ellipse(0, -44, 22, 26, 0, 0, 7); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.ellipse(-9, -48, 7, 10, -0.3, 0, 7); g.ellipse(9, -48, 7, 10, 0.3, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -52, 2.4, 0, 7); g.arc(11, -52, 2.4, 0, 7); g.fill();
    g.strokeStyle = '#7ee06a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, -68); g.lineTo(-16, -84); g.moveTo(8, -68); g.lineTo(16, -84); g.stroke(); g.fillStyle = '#c8ff7a'; g.beginPath(); g.arc(-16, -86, 4, 0, 7); g.arc(16, -86, 4, 0, 7); g.fill();
    g.fillStyle = vd; g.beginPath(); g.ellipse(0, -30, 62, 58, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.stroke();
    /* disco metálico */
    const dm = g.createLinearGradient(0, -34, 0, 30); dm.addColorStop(0, '#f2f5f9'); dm.addColorStop(0.45, '#a9b3c2'); dm.addColorStop(1, '#4e5868');
    g.fillStyle = dm; g.beginPath(); g.ellipse(0, -8, 150, 36, 0, 0, 7); g.fill(); g.strokeStyle = '#3a4250'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#5e6878'; g.beginPath(); g.ellipse(0, 14, 70, 16, 0, 0, Math.PI); g.fill();
    const cores = ['#ff4d6d', '#ffd23f', '#3ae0ff', '#8cff5a'];
    for (let i = 0; i < 9; i++) { const x = -120 + i * 30, cor = cores[(i + luz) % 4]; g.shadowColor = cor; g.shadowBlur = 14; g.fillStyle = cor; g.beginPath(); g.arc(x, -4 + Math.abs(x) * 0.06, 7, 0, 7); g.fill(); }
    g.shadowBlur = 0;
    return c;
  }
  function spriteDe(tipo, v) {
    const k = tipo + v; if (SPR[k]) return SPR[k];
    let s;
    switch (tipo) {
      case 'rocha': s = spriteRocha(v + 3, '#e0a080', '#a0482a', '#4a1a0c'); break;
      case 'brasa': s = spriteRocha(v + 7, '#ffcf7a', '#b03a10', '#3a0a02', {rachaduras: '#ffb030', brilho: 'rgba(255,130,40,.55)', crateras: 2}); break;
      case 'meteoro': s = spriteMeteoro(v + 11); break;
      case 'gelo': case 'granizo': s = spriteGelo(v + 13); break;
      case 'cristal': s = spriteCristal(); break;
      case 'raio': s = spriteRaio(); break;
      case 'tempestade': s = spriteNuvemTempestade(v + 17); break;
      case 'vortice': s = spriteVortice('rgba(255,255,255,.35)', 'rgba(255,255,255,A)'); break;
      case 'redemoinho': s = spriteRedemoinho(); break;
      case 'balao': s = spriteBalao(v + 19); break;
      case 'passaro': s = [spritePassaro(0), spritePassaro(1)]; break;
      case 'cometa': s = spriteCometa(v + 23); break;
      case 'satelite': s = spriteSatelite(); break;
      case 'furacao': s = spriteFuracao(v + 29); break;
      case 'nuvem': s = spriteNuvemDensa(v + 31); break;
      case 'ovni': s = [spriteOvni(0), spriteOvni(1)]; break;
    }
    return SPR[k] = s;
  }
  function desenharObst(g, o, k) {
    const spr = spriteDe(o.tipo, o.v), img = Array.isArray(spr) ? spr[Math.sin(o.fase) > 0 ? 0 : 1] : spr;
    const w = o.s * k * (img.width / Math.min(img.width, img.height)), h = o.s * k * (img.height / Math.min(img.width, img.height));
    g.save(); g.translate(o.x * k, o.y * k);
    if (['rocha', 'brasa', 'gelo', 'granizo', 'cristal', 'vortice', 'furacao'].includes(o.tipo)) g.rotate(o.rot);
    if (o.tipo === 'meteoro') g.rotate(-0.22);
    if (o.tipo === 'cometa') g.rotate(-0.28);
    if (o.tipo === 'satelite') g.rotate(Math.sin(o.rot * 0.6) * 0.35);
    if (o.tipo === 'ovni') g.rotate(Math.sin(o.fase * 0.3) * 0.12);
    if (o.tipo === 'balao' || o.tipo === 'tempestade' || o.tipo === 'nuvem') g.translate(0, Math.sin(o.fase * 0.3) * 6 * k);
    g.drawImage(img, o.tipo === 'meteoro' || o.tipo === 'cometa' ? -o.s * k * 0.45 : -w / 2, -h / 2, w, h);
    g.restore();
  }
  function sairVoo() { const pzq = $('#xp-pouso'); pzq && pzq.style.removeProperty('--q'); pararDesvio(); pararParticulas(); if (voo) { voo.cena.traverse(o => { o.geometry && o.geometry.dispose(); const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }); }); if (voo.cena.background && voo.cena.background.isTexture) voo.cena.background.dispose(); voo = null; try { renderer.renderLists.dispose(); } catch (e) {} } }
  /* a nave do voo: menor, segue o dedo em qualquer lugar da tela (arrasto relativo) e anda suave */
  let naveVoo = null;
  function arrastarNaveVoo(el) {
    const pz = $('#xp-pouso');
    naveVoo = {el, x: innerWidth * 0.3, y: innerHeight * 0.52, tx: innerWidth * 0.3, ty: innerHeight * 0.52, teclas: {}};
    let arr = null;
    pz.addEventListener('pointerdown', e => {
      if (e.target.closest('button') && !e.target.closest('.voo-nave')) return;
      arr = {id: e.pointerId, x: e.clientX, y: e.clientY}; try { pz.setPointerCapture(e.pointerId); } catch (_) {}
      el.classList.add('segura');
    });
    pz.addEventListener('pointermove', e => {
      if (!arr || e.pointerId !== arr.id) return;
      naveVoo.tx += (e.clientX - arr.x) * 1.15; naveVoo.ty += (e.clientY - arr.y) * 1.15; arr.x = e.clientX; arr.y = e.clientY; limitarNaveVoo();
    });
    const fim = () => { arr = null; el.classList.remove('segura'); };
    pz.addEventListener('pointerup', fim); pz.addEventListener('pointercancel', fim);
    el._mover = (dx, dy) => { naveVoo.tx += dx; naveVoo.ty += dy; limitarNaveVoo(); };
    posNaveVoo(0);
  }
  function limitarNaveVoo() {
    const w = naveVoo.el.offsetWidth || 200, h = naveVoo.el.offsetHeight || 110;
    naveVoo.tx = Math.max(w * 0.5 + 6, Math.min(innerWidth - w * 0.5 - 6, naveVoo.tx));
    naveVoo.ty = Math.max(150 + h * 0.4, Math.min(innerHeight - 120 - h * 0.4, naveVoo.ty));
  }
  function posNaveVoo(dt) {
    if (!naveVoo) return;
    const N = naveVoo, k = dt ? Math.min(1, dt * 14) : 1;
    const t = N.teclas, vel = 520 * (dt || 0);
    if (t.ArrowLeft) N.tx -= vel; if (t.ArrowRight) N.tx += vel; if (t.ArrowUp) N.ty -= vel; if (t.ArrowDown) N.ty += vel;
    if (t.ArrowLeft || t.ArrowRight || t.ArrowUp || t.ArrowDown) limitarNaveVoo();
    const dy = N.ty - N.y;
    N.x += (N.tx - N.x) * k; N.y += dy * k;
    const incl = Math.max(-14, Math.min(14, dy * 0.25));
    N.el.style.transform = `translate(${N.x}px,${N.y}px) translate(-50%,-50%) rotate(${incl}deg)`;
  }
  async function ganharSelo(id) {
    if (selos()[id]) return;
    selos()[id] = 1; api.salvar(); montarSelos();
    const s = raiz.querySelectorAll('.selo')[ORDEM.indexOf(id)]; s && s.classList.add('novo'); api.sfx('festa'); api.confete(s);
    await falar(C.EXPED.selo);
    if (ORDEM.every(k => selos()[k])) { api.confete(); await falar(C.EXPED.todos); }
  }
  function pousar() {
    const id = foco, a = AMB[id], info = C.EXPED.astros[id];
    api.pararFala(); limparNave(); modo = 'pouso'; api.sfx('whoosh');
    const pz = $('#xp-pouso'); pz.hidden = false; pz.className = 'xp-pouso tipo-' + a.tipo + ' em-' + id;
    pz.innerHTML = cenaPouso(id, a);
    $('#xp-baixo').innerHTML = `<div class="xp-painel xp-foco"><div class="xp-acoes">
      <button class="xp-bt" id="xp-rep2">${api.ICON_SOM}<span>Repetir</span></button>
      <button class="xp-bt xp-pousar" id="xp-decolar">${naveMini()}<span>Decolar</span></button></div></div>`;
    $('#xp-rep2').onclick = () => falar(info.pouso);
    encerrarCena();
    const c = SAIDA[id] ? cena = {id, n: SAIDA[id], estado: 'dentro', timers: [], amandex: false} : null;
    $('#xp-decolar').onclick = async () => {
      if (c && cena === c) { if (c.estado === 'saindo' || c.estado === 'entrando' || c.amandex) return; if (c.estado === 'fora') { falarQuem('sam', C.SAM.entrar); await entrarNaNave(); } }
      decolar();
    };
    pz.querySelectorAll('.nave.pousada').forEach(b => b.onclick = () => { if (!c || c.estado === 'dentro') pular(b, a); });
    pz.querySelectorAll('[data-extra]').forEach(b => b.onclick = () => { b.classList.add('brilha'); setTimeout(() => b.classList.remove('brilha'), 1600); falar(info.extra); });
    const nv = pz.querySelector('.flutua .nave'); if (nv) nv.onclick = () => { nv.classList.remove('bate'); void nv.offsetWidth; nv.classList.add('bate'); api.sfx('pop'); };
    iniciarParticulas(pz, a);
    const desceu = descerComJatos(pz, a);
    (async () => {
      await desceu;
      await new Promise(r => setTimeout(r, 500));
      if (modo !== 'pouso') return;
      await falar(info.pouso);
      if (modo !== 'pouso') return;
      await ganharSelo(id);
      if (c) { if (cenaViva(c)) sairDaNave(); return; }
      if (a.tipo === 'chao' && modo === 'pouso' && !P().dicaPulo) { P().dicaPulo = 1; api.salvar(); falar(C.EXPED.pulo); }
    })();
  }
  /* pouso: a nave desce do céu com jatos de ar embaixo e, ao tocar o chão, levanta poeira */
  function descerComJatos(pz, a) {
    const grp = pz.querySelector('.grupo-astro'), nv = grp && grp.querySelector('.nave.pousada');
    if (!grp || !nv) return Promise.resolve();
    const dur = 2600;
    nv.insertAdjacentHTML('afterbegin', '<span class="jatos" aria-hidden="true"><i></i><i></i><i></i></span>');
    const jatos = nv.querySelector('.jatos');
    grp.animate([{transform: 'translateY(-75vh)'}, {transform: 'translateY(-8vh)', offset: 0.75}, {transform: 'translateY(0)'}], {duration: dur, easing: 'cubic-bezier(.25,.6,.35,1)'});
    jatos.animate([{height: '95%'}, {height: '70%', offset: 0.7}, {height: '22%'}], {duration: dur, fill: 'forwards'});
    api.sfx('whoosh');
    return new Promise(res => setTimeout(() => {
      if (!pz.isConnected || modo !== 'pouso') return res();
      jatos.classList.add('apaga'); setTimeout(() => jatos.remove(), 600);
      nv.classList.remove('balanca'); void nv.offsetWidth; nv.classList.add('balanca');
      api.sfx('pop');
      const r = nv.getBoundingClientRect(), rp = pz.getBoundingClientRect();
      const cor = a.poeira ? corRGB(a.poeira) : a.tipo === 'terra' ? '196,178,140' : a.tipo === 'gas' ? '245,240,232' : '214,206,192';
      const base = r.bottom - rp.top - r.height * 0.08;
      for (let i = 0; i < 36; i++) {
        const p = document.createElement('i'); p.className = 'poeira-pouso';
        const lado = i % 2 ? 1 : -1, x = r.left - rp.left + r.width * (0.2 + Math.random() * 0.6), s = r.width * (0.1 + Math.random() * 0.14);
        p.style.cssText = `left:${x}px;top:${base + Math.random() * 10}px;width:${s}px;height:${s}px;--c:${cor};--dx:${lado * (r.width * (0.25 + Math.random() * 0.6))}px;--dy:${-(8 + Math.random() * r.height * 0.35)}px;--t:${(1.2 + Math.random() * 1.1).toFixed(2)}s;animation-delay:${(Math.random() * 0.25).toFixed(2)}s`;
        pz.appendChild(p); setTimeout(() => p.remove(), 3000);
      }
      res();
    }, dur));
  }
  /* decolagem: a nave treme, solta fumaça (ou poeira do chão), sobe e some; uma nuvem de fumaça cobre a tela
     e, quando ela se desfaz, a nave já está de volta sobrevoando o planeta */
  let decolando = false;
  function decolar(semFala) {
    if (decolando) return; decolando = true; encerrarCena();
    pararParticulas(); api.pararFala(); if (semFala !== true) falar(C.EXPED.decolar); api.sfx('whoosh');
    const pz = $('#xp-pouso'), a = AMB[foco] || {};
    pz.querySelectorAll('.desvio-cv,.desvio-prog').forEach(e => e.remove());
    $('#xp-baixo').querySelectorAll('button').forEach(b => b.disabled = true);
    const alvo = pz.querySelector('.vn-sacode') || pz.querySelector('.grupo-astro .nave, .flutua .nave, .nave');
    const cor = a.tipo === 'sol' ? '255,190,120' : a.tipo === 'gas' ? '245,240,232' : a.poeira ? corRGB(a.poeira) : '240,240,240';
    if (alvo) {
      const r = alvo.getBoundingClientRect(), rp = pz.getBoundingClientRect();
      const cx = r.left - rp.left + r.width * 0.45, cy = r.top - rp.top + r.height * 0.86;
      for (let i = 0; i < 30; i++) {
        const f = document.createElement('i'); f.className = 'fumo';
        const s = r.width * (0.16 + Math.random() * 0.22), lado = (Math.random() - 0.5);
        f.style.cssText = `left:${cx + lado * r.width * 0.8}px;top:${cy + Math.random() * 14}px;width:${s}px;height:${s}px;--c:${Math.random() < 0.35 ? '255,255,255' : cor};--dx:${lado * r.width * 1.3}px;--dy:${-10 - Math.random() * 50}px;--t:${(1.5 + Math.random()).toFixed(2)}s;animation-delay:${(i / 30 * 1.1).toFixed(2)}s`;
        pz.appendChild(f);
      }
      alvo.classList.add('decola');
    }
    setTimeout(() => pz.insertAdjacentHTML('beforeend', `<div class="fumaca-tela" style="--c:${cor}">${Array.from({length: 20}, (_, i) => `<i style="left:${(-12 + Math.random() * 96).toFixed(1)}%;width:${(30 + Math.random() * 28).toFixed(1)}%;--d:${(Math.random() * 0.45).toFixed(2)}s;--y:${(10 + (i % 4) * 20 + Math.random() * 12).toFixed(1)}%"></i>`).join('')}</div>`), 1250);
    /* por trás da fumaça o planeta volta a ser desenhado, assim não aparece a imagem antiga do voo */
    setTimeout(() => { sairVoo(); modo = 'foco'; painelFoco(); }, 1900);
    setTimeout(() => {
      pz.classList.add('dissolve');
      setTimeout(() => { pz.hidden = true; pz.innerHTML = ''; pz.className = 'xp-pouso'; pz.style.removeProperty('--q'); decolando = false; }, 1100);
    }, 2300);
  }
  function corRGB(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c.trim()); if (!m) return '230,230,230'; const n = parseInt(m[1], 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; }
  function pular(b, a) {
    const g = a.grav || 1, h = Math.min(260, 70 / Math.sqrt(g)), dur = Math.min(3200, 700 / Math.sqrt(g));
    if (b.dataset.pulando) return; b.dataset.pulando = 1; api.sfx('ding', 3);
    b.animate([{transform: 'translateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)'}, {transform: `translateY(${-h}px)`, offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.3)'}, {transform: 'translateY(0)'}], {duration: dur});
    setTimeout(() => {
      delete b.dataset.pulando;
      const pz = $('#xp-pouso'); if (!pz) return; const r = b.getBoundingClientRect(), rp = pz.getBoundingClientRect();
      if (a.pegadas) { const p = document.createElement('i'); p.className = 'pegada'; p.style.left = (r.left - rp.left + r.width / 2 - 14) + 'px'; p.style.top = (r.bottom - rp.top - 10) + 'px'; pz.appendChild(p); setTimeout(() => p.remove(), 9000); }
      if (a.poeira) for (let i = 0; i < 10; i++) { const p = document.createElement('i'); p.className = 'po'; p.style.background = a.poeira; p.style.left = (r.left - rp.left + r.width / 2) + 'px'; p.style.top = (r.bottom - rp.top - 8) + 'px'; const an = Math.PI + Math.random() * Math.PI; p.style.setProperty('--dx', Math.cos(an) * (30 + Math.random() * 60) + 'px'); p.style.setProperty('--dy', Math.sin(an) * (10 + Math.random() * 40) / Math.max(g, 0.3) + 'px'); p.style.setProperty('--t', (0.8 / Math.sqrt(g)).toFixed(2) + 's'); pz.appendChild(p); setTimeout(() => p.remove(), 3000); }
    }, dur);
  }

  /* ---------- Samarina e Pavãonildo saem da nave (Terra, Lua e Marte) e a marciana Amandex ---------- */
  const SAIDA = {terra: 'b', lua: 'a', marte: 'a'};
  const CAM = {"a": {"capu": [35.55, 13.04, 61.18, 62.21], "sam": [38.18, 15.89, 25.45, 59.36], "pav": [59.09, 25.25, 18.91, 48.33]}, "b": {"capu": [39.18, 20.71, 57.55, 54.11], "sam": [44.55, 29.64, 20.91, 45.36], "pav": [61.82, 25.54, 19.09, 49.46]}};
  let cena = null;
  const pct = r => `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%`;
  const esperar = ms => new Promise(r => { const t = setTimeout(r, ms); cena && cena.timers.push(t); });
  const cenaViva = c => cena === c && modo === 'pouso';
  function naveCenaHTML(n) {
    const L = CAM[n];
    return `<div class="nave pousada cena-nave" data-n="${n}"><i class="chama"></i><img class="nv-orig" src="img/${n === 'b' ? 'nave-sem-capacete' : 'nave-capacete'}.webp" alt="" draggable="false">
      <div class="nv-camadas" aria-hidden="true"><img class="nv-vazia" src="img/cena/nave-vazia-${n}.webp" alt=""><img class="nv-sent nv-sam" src="img/cena/sentado-sam-${n}.webp" style="${pct(L.sam)}" alt=""><img class="nv-sent nv-pav" src="img/cena/sentado-pav-${n}.webp" style="${pct(L.pav)}" alt=""><img class="nv-capu" src="img/cena/capu-${n}.webp" style="${pct(L.capu)}" alt=""></div></div>`;
  }
  /* corpo da Samarina astronauta: traje com sombras, costuras, faixas lilás, painel no peito, bandeira, cinto, joelheiras,
     luvas com dedos e botas com solado; o braço da frente (sp-frente) é o "legal" esticado para a frente */
  const LUVA = (x, y) => `<g><circle cx="${x}" cy="${y}" r="15" fill="url(#spLuva)" stroke="#cfc6ea" stroke-width="1.6"/><path d="M${x - 9} ${y + 3}q4 5 9 5t9-5" fill="none" stroke="#cfc6ea" stroke-width="1.6"/><path d="M${x - 5} ${y + 6}v5M${x} ${y + 8}v5M${x + 5} ${y + 6}v5" stroke="#cfc6ea" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="${x - 5}" cy="${y - 6}" rx="5" ry="3" fill="#fff" opacity=".8"/></g>`;
  const PERNA = (x, cls) => `<g class="sp-perna ${cls}">
      <path d="M${x} 204q0-7 16-7t16 7l-2.5 48q0 5-13.5 5t-13.5-5z" fill="url(#spTraje)"/><path d="M${x + 5} 210q-2 20 1 40" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M${x + 2} 214q14 4 28 0" stroke="rgba(90,70,150,.22)" stroke-width="1.4" fill="none"/>
      <ellipse cx="${x + 16}" cy="230" rx="11.5" ry="8.5" fill="url(#spJoelho)"/><ellipse cx="${x + 13}" cy="227" rx="4" ry="2.2" fill="rgba(255,255,255,.35)"/>
      <path d="M${x + 3} 245q13 4 26 0v7q-13 4-26 0z" style="fill:var(--t3)"/>
      <path d="M${x - 5} 271q0-17 21-17t21 17v7q0 4-4 4h-34q-4 0-4-4z" fill="url(#spBota)"/><path d="M${x + 1} 263q6-5 13-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M${x - 3} 270q19 5 38 0" style="stroke:var(--t3)" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="${x - 7}" y="279" width="46" height="9" rx="4.5" fill="#3b2470"/><path d="M${x - 3} 284h38" stroke="#5a3f99" stroke-width="2" stroke-dasharray="4 3"/></g>`;
  const SVG_SAM = `<svg class="sp-corpo" viewBox="0 0 200 300" aria-hidden="true"><defs>
    <linearGradient id="spTraje" x1="0" x2="1"><stop offset="0" style="stop-color:var(--t2)"/><stop offset=".42" style="stop-color:var(--t1)"/><stop offset=".7" style="stop-color:var(--t1)"/><stop offset="1" style="stop-color:var(--t2)"/></linearGradient>
    <linearGradient id="spTronco" x1="0" x2="1" y1="0" y2="1"><stop offset="0" style="stop-color:var(--t1)"/><stop offset=".55" style="stop-color:var(--t1)"/><stop offset="1" style="stop-color:var(--t2)"/></linearGradient>
    <radialGradient id="spLuva" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1eefb"/><stop offset="1" stop-color="#cfc6ea"/></radialGradient>
    <linearGradient id="spBota" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4f1fb"/><stop offset="1" stop-color="#b9addb"/></linearGradient>
    <linearGradient id="spJoelho" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--t3)"/><stop offset="1" stop-color="#3b2470"/></linearGradient>
    <linearGradient id="spGola" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e0a93a"/><stop offset="1" stop-color="#9a6414"/></linearGradient>
    <radialGradient id="spTela" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#3a3f8a"/><stop offset="1" stop-color="#161735"/></radialGradient></defs>
    <rect x="50" y="134" width="100" height="70" rx="26" fill="#8f86b8"/><rect x="58" y="140" width="84" height="7" rx="3.5" fill="#776da6"/>
    ${PERNA(64, 'sp-pe1')}${PERNA(104, 'sp-pe2')}
    <g class="sp-be"><path d="M33.0 154q0-17 14.5-17t14.5 17l-2.5 42q0 5-12 5t-12-5z" fill="url(#spTraje)"/><path d="M37.0 150q-1 22 1 44" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M33.5 159q14 5 28 0v6q-14 5-28 0z" style="fill:var(--t3)" opacity=".85"/><path d="M37.0 178q10.5 3.5 21 0" stroke="rgba(90,70,150,.3)" stroke-width="1.4" fill="none"/><path d="M35.5 191q12 4 24 0v8q-12 4-24 0z" style="fill:var(--t3)"/><path d="M36.5 193q11 3 22 0" stroke="rgba(255,255,255,.35)" stroke-width="1.5" fill="none"/>${LUVA(47.5, 211)}</g>
    <path d="M58 137q42-17 84 0q14 9 12 38q-2 29-15 39q-39 11-78 0q-13-10-15-39q-2-29 12-38z" fill="url(#spTraje)"/>
    <path d="M58 137q42-17 84 0q14 9 12 38q-2 29-15 39q-39 11-78 0q-13-10-15-39q-2-29 12-38z" fill="url(#spTronco)" opacity=".55"/>
    <path d="M60 146q-6 30 6 62" stroke="rgba(255,255,255,.7)" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M146 150q4 32-8 58" stroke="rgba(60,40,110,.16)" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M100 184v18" stroke="rgba(90,70,150,.2)" stroke-width="1.4" stroke-dasharray="3 3"/>
    <ellipse cx="100" cy="128" rx="38" ry="9" fill="url(#spGola)"/><ellipse cx="100" cy="126" rx="31" ry="5.5" fill="#6d4cc2"/><ellipse cx="100" cy="125" rx="27" ry="3.6" fill="#4a2f96"/>
    <ellipse cx="100" cy="136" rx="34" ry="6" fill="rgba(40,20,80,.18)"/><rect x="78" y="146" width="44" height="34" rx="10" fill="#e4ddf5" stroke="#a99ad4" stroke-width="1.5"/><rect x="81" y="149" width="38" height="17" rx="4" fill="url(#spTela)"/>
    <path d="M84 158h6l3-5 4 10 3-5h16" stroke="#4fe3c1" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
    <circle cx="86" cy="172" r="3.6" fill="#4fe3c1"/><circle cx="96" cy="172" r="3.6" fill="#ffcf4a"/><circle cx="106" cy="172" r="3.6" fill="#ff6b8a"/><rect x="112" y="169.5" width="7" height="5" rx="1.5" fill="#7fb8ff"/>
    <g transform="translate(59 151)"><rect width="18" height="13" rx="2" fill="#1f9d4c" stroke="#fff" stroke-width="1"/><path d="M9 2 L16.5 6.5 L9 11 L1.5 6.5Z" fill="#ffd400"/><circle cx="9" cy="6.5" r="3" fill="#1f3fa8"/></g>
    <g transform="translate(126 150)"><circle cx="8" cy="8" r="8" fill="#2b2650" stroke="#e0a93a" stroke-width="1.5"/><ellipse cx="8" cy="9" rx="3.5" ry="4.5" fill="#1fb0a8"/><ellipse cx="8" cy="9.5" rx="1.8" ry="2.4" fill="#3b3fd0"/><path d="M8 4v-1" stroke="#4fe3c1" stroke-width="1.5"/></g>
    <path d="M54 199q46 12 92 0v11q-46 12-92 0z" style="fill:var(--t3)"/><path d="M57 203q43 10 86 0" stroke="rgba(255,255,255,.3)" stroke-width="1.6" fill="none"/>
    <rect x="89" y="200" width="22" height="17" rx="4" fill="url(#spGola)" stroke="#9a6414" stroke-width="1"/><circle cx="100" cy="208.5" r="3.4" fill="#fff6d0"/>
    <g class="sp-bd"><path d="M138.0 154q0-17 14.5-17t14.5 17l-2.5 42q0 5-12 5t-12-5z" fill="url(#spTraje)"/><path d="M142.0 150q-1 22 1 44" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M138.5 159q14 5 28 0v6q-14 5-28 0z" style="fill:var(--t3)" opacity=".85"/><path d="M142.0 178q10.5 3.5 21 0" stroke="rgba(90,70,150,.3)" stroke-width="1.4" fill="none"/><path d="M140.5 191q12 4 24 0v8q-12 4-24 0z" style="fill:var(--t3)"/><path d="M141.5 193q11 3 22 0" stroke="rgba(255,255,255,.35)" stroke-width="1.5" fill="none"/>
      <g class="sp-mao">${LUVA(152.5, 211)}</g></g>
    <g class="sp-frente">
      <path d="M134 140q20 -4 30 10l-8 30q-14 6 -26 -2z" fill="url(#spTraje)"/><path d="M128 176q14 7 28 0" style="stroke:var(--t3)" stroke-width="9" stroke-linecap="round" fill="none"/>
      <rect x="111" y="166" width="48" height="40" rx="16" fill="url(#spLuva)" stroke="#cfc6ea" stroke-width="2"/>
      <path d="M117 178h32M117 187h32M117 196h29" stroke="#cfc6ea" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="146" cy="173" rx="6" ry="3" fill="#fff" opacity=".8"/>
      <rect x="114" y="132" width="18" height="42" rx="9" fill="url(#spLuva)" stroke="#cfc6ea" stroke-width="2"/><ellipse cx="120" cy="141" rx="4" ry="6" fill="#fff"/><path d="M117 137q6 -3 12 0" stroke="#d9d2ee" stroke-width="1.8" fill="none"/></g>
    </svg>`;
  /* capacete de vidro (Lua e Marte) por cima do rosto */
  const CAPACETE = `<svg class="sp-capacete" viewBox="0 0 200 300" aria-hidden="true"><defs><radialGradient id="spVidro" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(255,255,255,0)"/><stop offset=".78" stop-color="rgba(200,220,255,.06)"/><stop offset="1" stop-color="rgba(150,130,230,.35)"/></radialGradient></defs>
    <circle cx="100" cy="80" r="63" fill="url(#spVidro)"/><path d="M58 52q18 -28 52 -28" stroke="rgba(255,255,255,.7)" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M53 68q2 -6 4 -9" stroke="rgba(255,255,255,.55)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="80" r="64" fill="none" stroke="#f3f0fb" stroke-width="7"/><circle cx="100" cy="80" r="60.5" fill="none" stroke="#8a62d6" stroke-width="1.8"/><circle cx="100" cy="80" r="68" fill="none" stroke="#b9addb" stroke-width="1.4"/>
    <g><ellipse cx="37" cy="92" rx="10" ry="18" fill="#7b4bd1" stroke="#f3f0fb" stroke-width="3"/><ellipse cx="36" cy="92" rx="4.5" ry="9" fill="#1fb0a8"/><ellipse cx="36" cy="93" rx="2.2" ry="4.5" fill="#3b3fd0"/></g>
    <g><ellipse cx="163" cy="92" rx="10" ry="18" fill="#7b4bd1" stroke="#f3f0fb" stroke-width="3"/><ellipse cx="164" cy="92" rx="4.5" ry="9" fill="#1fb0a8"/><ellipse cx="164" cy="93" rx="2.2" ry="4.5" fill="#3b3fd0"/></g>
    <circle cx="152" cy="40" r="3.6" fill="#4fe3c1"/></svg>`;
  function samHTML(n) {
    const cap = n === 'a';
    /* com capacete (Lua e Marte): a Samarina nova em 3D, uma imagem leve só (bom para o iPad antigo) */
    if (cap) return `<div class="pe sam-pe sam-foto traje-a" aria-label="Samarina"><div class="sp-todo"><img class="sp-foto" src="img/cena/sam-astronauta-corpo.webp" alt="" draggable="false"></div></div>`;
    return `<div class="pe sam-pe traje-${n}" aria-label="Samarina"><div class="sp-todo">${SVG_SAM}<div class="sp-cab ${cap ? 'cap' : ''}"><div class="sp-rosto"><img class="sp-r1" src="img/cena/sam-frente.webp" alt=""><img class="sp-r2" src="img/cena/sam-frente-sorri.webp" alt=""></div><i class="boca"></i>${cap ? CAPACETE : ''}</div></div></div>`;
  }
  /* sorriso de vez em quando e o "legal" (braço esticado para a frente com o polegar para cima) */
  function sorrir(sam, ms = 2600) { if (!sam || !sam.isConnected) return; sam.classList.add('sorri'); clearTimeout(sam._tSorri); sam._tSorri = setTimeout(() => sam.classList.remove('sorri'), ms); }
  function legal(sam, ms = 2200) {
    if (!sam || !sam.isConnected || sam.classList.contains('polegar')) return;
    const outras = ['danca1', 'danca2', 'balanca'].filter(k => sam.classList.contains(k)); outras.forEach(k => sam.classList.remove(k));
    sam.classList.add('polegar'); sorrir(sam, ms + 400); api.sfx('ding', 5);
    setTimeout(() => { if (!sam.isConnected) return; sam.classList.remove('polegar'); outras.forEach(k => sam.classList.add(k)); }, ms);
  }
  function vidaSam(c, sam) {
    const t = () => {
      if (!cenaViva(c) || c.estado !== 'fora' || !sam.isConnected) return;
      if (Math.random() < 0.4) legal(sam); else sorrir(sam, 1800 + Math.random() * 1600);
      c.timers.push(setTimeout(t, 5000 + Math.random() * 5000));
    };
    c.timers.push(setTimeout(t, 6000));
  }
  function pavPeHTML(n) {
    const cap = n === 'a';
    return `<div class="pe pav-pe"><div class="pav pav-rig" role="img" aria-label="Pavãonildo"><div class="pr-todo"><img class="pr pr-asatras" src="img/pav/asa-tras.webp" alt=""><img class="pr pr-corpo" src="img/pav/corpo.webp" alt=""><div class="pr pr-cab"><img class="cab-pe ${cap ? 'cap' : ''}" src="img/cena/${cap ? 'cab-pav-cap' : 'cab-pav'}.webp" alt=""></div><img class="pr pr-asa" src="img/pav/asa.webp" alt=""></div></div></div>`;
  }
  /* um pulo em arco entre o assento e o chão (na Lua, pulo mais alto e devagar) */
  function pularEntre(el, de, para, ida, grav) {
    const a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
    const dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height * 0.45) - (b.top + b.height * 0.45);
    const esc = Math.max(0.35, Math.min(0.9, a.height / b.height)), alto = 90 / Math.sqrt(grav), dur = Math.min(2200, 950 / Math.sqrt(grav));
    const longe = `translate(${dx}px,${dy}px) scale(${esc})`, meio = `translate(${dx / 2}px,${Math.min(dy, 0) / 2 - alto}px) scale(${(1 + esc) / 2})`;
    const k = ida ? [{transform: longe, opacity: 0}, {transform: meio, opacity: 1, offset: 0.45}, {transform: 'none', opacity: 1}] : [{transform: 'none', opacity: 1}, {transform: meio, opacity: 1, offset: 0.55}, {transform: longe, opacity: 0}];
    const an = el.animate(k, {duration: dur, easing: 'ease-in-out', fill: 'forwards'}); el.style.opacity = '';
    return an.finished.catch(() => {});
  }
  async function falarQuem(quem, t) {
    if (quem === 'pav') return falar(t);
    api.pararFala(); balao(t, quem); clearTimeout(tBalao);
    await api.falarComo(quem, t);
    tBalao = setTimeout(() => { const f = raiz && raiz.querySelector('.xp-fala'); f && f.classList.remove('ativo'); }, 4000);
  }
  async function sairDaNave() {
    const c = cena; if (!c || c.estado !== 'dentro' || c.amandex) return;
    c.estado = 'saindo';
    const g = $('#xp-pouso .grupo-astro'), nv = g.querySelector('.cena-nave'), grav = (AMB[c.id] || {}).grav || 1;
    falarQuem('sam', C.SAM.sair);
    g.classList.add('fora');
    await esperar(850); if (!cenaViva(c)) return;
    nv.classList.add('camadas');
    await esperar(120); nv.classList.add('aberta'); api.sfx('whoosh');
    await esperar(900); if (!cenaViva(c)) return;
    g.insertAdjacentHTML('beforeend', samHTML(c.n) + pavPeHTML(c.n));
    g.querySelectorAll('.pe').forEach(e => e.style.opacity = 0);
    const sam = g.querySelector('.sam-pe'), pav = g.querySelector('.pav-pe');
    api.sfx('ding', 3);
    nv.querySelector('.nv-sam').classList.add('some');
    const p1 = pularEntre(sam, nv.querySelector('.nv-sam'), sam, true, grav);
    await esperar(300);
    nv.querySelector('.nv-pav').classList.add('some');
    await Promise.all([p1, pularEntre(pav, nv.querySelector('.nv-pav'), pav, true, grav)]);
    if (!cenaViva(c)) return;
    c.estado = 'fora';
    /* na Terra ela já chega fazendo "legal" e sorrindo */
    if (c.id === 'terra') { legal(sam, 2600); await falarQuem('sam', C.SAM.legal); await esperar(1200); if (!cenaViva(c) || c.estado !== 'fora') return; }
    sam.classList.add(Math.random() < 0.5 ? 'danca1' : 'danca2'); sam.classList.add('sorri'); api.sfx('festa');
    if (c.id === 'lua') { await esperar(800); await falarQuem('sam', C.SAM.levinha); }
    await esperar(c.id === 'lua' ? 2500 : 4800); if (!cenaViva(c) || c.estado !== 'fora') return;
    sam.classList.remove('danca1', 'danca2', 'sorri');
    legal(sam, 2600);
    if (c.id !== 'terra') await falarQuem('sam', C.SAM.legal);
    await esperar(c.id === 'terra' ? 2800 : 1600); if (!cenaViva(c) || c.estado !== 'fora') return;
    sam.classList.add('balanca');
    vidaSam(c, sam);
    c.saiu = true;
    if (c.id === 'marte') { await esperar(1800); if (cenaViva(c) && c.estado === 'fora') chegaAmandex(c); }
  }
  async function entrarNaNave() {
    const c = cena; if (!c || c.estado !== 'fora') return;
    c.estado = 'entrando';
    const g = $('#xp-pouso .grupo-astro'), nv = g.querySelector('.cena-nave'), grav = (AMB[c.id] || {}).grav || 1;
    const sam = g.querySelector('.sam-pe'), pav = g.querySelector('.pav-pe');
    sam.classList.remove('danca1', 'danca2', 'polegar', 'balanca', 'sorri');
    api.sfx('ding', 2);
    const p1 = pularEntre(sam, nv.querySelector('.nv-sam'), sam, false, grav).then(() => nv.querySelector('.nv-sam').classList.remove('some'));
    await new Promise(r => setTimeout(r, 250));
    await Promise.all([p1, pularEntre(pav, nv.querySelector('.nv-pav'), pav, false, grav).then(() => nv.querySelector('.nv-pav').classList.remove('some'))]);
    sam.remove(); pav.remove();
    nv.classList.remove('aberta'); api.sfx('pop');
    await new Promise(r => setTimeout(r, 950));
    nv.classList.remove('camadas'); g.classList.remove('fora');
    await new Promise(r => setTimeout(r, 850));
    c.estado = 'dentro';
  }
  /* a marciana Amandex chega andando, encosta na nave e pergunta quem são eles */
  async function chegaAmandex(c) {
    if (!cenaViva(c) || c.amandex) return;
    while (c.estado === 'saindo' || c.estado === 'entrando') { await esperar(300); if (!cenaViva(c)) return; }
    c.amandex = true;
    const g = $('#xp-pouso .grupo-astro');
    g.insertAdjacentHTML('beforeend', `<div class="amandex" aria-label="Amandex, a marciana"><div class="am-todo">
      <div class="am-perna am-p2"><img class="am-p" src="img/cena/am-coxa2.webp" alt=""><div class="am-canela"><img class="am-p" src="img/cena/am-canela2.webp" alt=""></div></div>
      <div class="am-perna am-p1"><img class="am-p" src="img/cena/am-coxa1.webp" alt=""><div class="am-canela"><img class="am-p" src="img/cena/am-canela1.webp" alt=""></div></div>
      <div class="am-sup"><img class="am-p" src="img/cena/am-corpo.webp" alt=""><i class="am-int"></i><img class="am-p am-queixo" src="img/cena/am-corpo.webp" alt=""><i class="ant a1"></i><i class="ant a2"></i></div></div></div>`);
    const am = g.querySelector('.amandex'), nv = g.querySelector('.cena-nave');
    { const gr = g.getBoundingClientRect(), nr = nv.getBoundingClientRect(), w = am.offsetWidth;
      am.style.right = 'auto'; am.style.left = Math.min(gr.width - w * 0.92, nr.right - gr.left - nr.width * 0.06) + 'px'; }
    am.classList.add('anda'); api.sfx('whoosh');
    /* ela vem andando de longe; a cada passo sobe uma poeirinha do chão de Marte */
    const pz = $('#xp-pouso'), poeira = setInterval(() => {
      if (!am.isConnected || !am.classList.contains('anda')) return clearInterval(poeira);
      const r = am.getBoundingClientRect(), rp = pz.getBoundingClientRect();
      for (let i = 0; i < 3; i++) { const f = document.createElement('i'); f.className = 'fumo'; const s2 = r.width * (0.18 + Math.random() * 0.14); f.style.cssText = `left:${r.left - rp.left + r.width * (0.3 + Math.random() * 0.4)}px;top:${r.bottom - rp.top - 6}px;width:${s2}px;height:${s2}px;--c:210,130,90;--dx:${20 + Math.random() * 40}px;--dy:${-10 - Math.random() * 20}px;--t:1.1s`; pz.appendChild(f); setTimeout(() => f.remove(), 1300); }
    }, 550);
    await am.animate([{transform: 'translateX(62vw)'}, {transform: 'none'}], {duration: 5600, easing: 'linear', fill: 'forwards'}).finished.catch(() => {});
    clearInterval(poeira);
    if (!cenaViva(c)) return;
    am.classList.remove('anda'); am.classList.add('para');
    await esperar(700); am.classList.add('encosta');
    await esperar(500); api.sfx('pop'); const nave = g.querySelector('.cena-nave'); nave.classList.add('balanca');
    await esperar(900); if (!cenaViva(c)) return;
    /* a conversa: Amandex pergunta, o Pavãonildo responde, Amandex se despede */
    await falarQuem('et', C.ET.ola); if (!cenaViva(c)) return;
    await esperar(700); if (!cenaViva(c)) return;
    await falarQuem('pav', C.EXPED.amandexResposta); if (!cenaViva(c)) return;
    await esperar(600); if (!cenaViva(c)) return;
    am.classList.remove('encosta'); am.classList.add('acena');
    await falarQuem('et', C.ET.tchau); if (!cenaViva(c)) return;
    await esperar(500);
    /* ela vai embora andando */
    am.classList.remove('acena', 'para'); am.classList.add('anda', 'volta');
    await am.animate([{transform: 'none'}, {transform: 'translateX(60vw)'}], {duration: 4800, easing: 'linear', fill: 'forwards'}).finished.catch(() => {});
    if (!cenaViva(c)) return;
    am.remove();
    await esperar(500);
    if (c.estado === 'fora') { falarQuem('sam', C.SAM.entrar); await entrarNaNave(); }
    if (!cenaViva(c)) return;
    await esperar(400);
    decolar(true);
    setTimeout(() => { if (modo === 'foco') falar(C.EXPED.marteCiencia); }, 3800);
  }
  function encerrarCena() { if (!cena) return; cena.timers.forEach(clearTimeout); cena = null; }
  function cenaPouso(id, a) {
    const ceuSol = s => s ? `<button class="ceu-sol ${s.fraco ? 'fraco' : ''} ${s.azul ? 'azul' : ''}" data-extra style="--tam:${s.tam}vmin;left:${s.x}%;top:${s.y}%" aria-label="Sol"></button>` : '';
    if (a.tipo === 'terra') return `<div class="cena-terra"></div><div class="nuvem n1"></div><div class="nuvem n2"></div>
      <div class="grupo-astro">${naveCenaHTML('b')}</div><button class="toque-extra" data-extra aria-label="Curiosidade sobre a Terra" style="left:40%;top:20%;width:30%;height:22%"></button><canvas class="part"></canvas>`;
    if (a.tipo === 'sol') return `<div class="cena-sol"><div class="sup"></div><div class="labareda l1" data-extra></div><div class="labareda l2" data-extra></div><div class="labareda l3" data-extra></div></div>
      <div class="flutua">${naveHTML('escudo')}</div><canvas class="part"></canvas>`;
    if (a.tipo === 'gas') return `<div class="ceu" style="background:${a.ceu}"></div>${a.aneisNoCeu ? '<button class="aneis-ceu" data-extra aria-label="Anéis de Saturno"></button>' : ''}
      ${a.luas ? '<span class="luinha" style="left:18%;top:12%"></span><span class="luinha p" style="left:34%;top:20%"></span><span class="luinha" style="left:72%;top:9%"></span>' : ''}
      <div class="nuvens-gas c1" style="background-image:url(img/tex/${a.tex})"></div><div class="nuvens-gas c2" style="background-image:url(img/tex/${a.tex})"></div>
      ${a.mancha ? '<button class="mancha" data-extra aria-label="Grande Mancha Vermelha"></button>' : ''}
      <div class="flutua">${naveHTML('janela-grande')}</div><button class="toque-extra" data-extra aria-label="Curiosidade" style="left:5%;top:5%;width:90%;height:28%"></button><canvas class="part"></canvas><div class="clarao"></div>`;
    return `<div class="ceu" style="background:${a.ceu}"></div>${a.estrelas ? '<div class="estrelas-ceu"></div>' : ''}${ceuSol(a.sol)}
      ${a.terraNoCeu ? '<button class="terra-ceu" data-extra aria-label="A Terra no céu"><img src="img/astros/terra.png" alt=""></button>' : ''}
      ${a.vulcao ? `<div class="vulcao" style="--c:${a.vulcao}"></div>` : ''}
      <div class="chao" style="--tex:url(img/tex/${a.chao === 'venus-chao' ? 'marte' : a.chao}.jpg);--tom:${a.tom}${a.chao === 'venus-chao' ? ';filter:sepia(.5) saturate(1.4) hue-rotate(-12deg) brightness(.8)' : ''}">${a.crateras ? '<i class="cr" style="left:12%;top:38%;--s:90px"></i><i class="cr" style="left:66%;top:56%;--s:130px"></i><i class="cr" style="left:40%;top:70%;--s:60px"></i><i class="cr" style="left:84%;top:30%;--s:50px"></i>' : ''}${a.rochas ? '<i class="rocha" style="left:10%;top:50%;--s:48px"></i><i class="rocha" style="left:78%;top:62%;--s:70px"></i><i class="rocha" style="left:58%;top:36%;--s:30px"></i>' : ''}</div>
      ${a.nevoa ? `<div class="nevoa" style="--n:${a.nevoa}"></div>` : ''}
      <div class="grupo-astro">${SAIDA[id] ? naveCenaHTML(SAIDA[id]) : naveHTML('pousada')}</div>
      <canvas class="part"></canvas><div class="clarao"></div>`;
  }
  /* partículas do ambiente: poeira, vento, neve de gelo, brasas e raios */
  let partRaf = 0;
  function iniciarParticulas(pz, a) {
    const c = pz.querySelector('canvas.part'); if (!c) return;
    const g = c.getContext('2d'); const dpr = Math.min(devicePixelRatio || 1, 2);
    const tam = () => { c.width = pz.clientWidth * dpr; c.height = pz.clientHeight * dpr; }; tam();
    const N = a.vento ? 140 : a.neve ? 90 : a.tipo === 'sol' ? 70 : a.poeira && a.tipo === 'chao' && !a.estrelas ? 40 : 0;
    const ps = Array.from({length: N}, () => ({x: Math.random(), y: Math.random(), v: 0.2 + Math.random(), s: Math.random()}));
    let ultimoRaio = 0;
    const passo = t => {
      partRaf = requestAnimationFrame(passo);
      const W = c.width, H = c.height; g.clearRect(0, 0, W, H);
      for (const p of ps) {
        if (a.vento) { p.x += 0.006 * p.v; p.y += 0.0008 * (p.s - 0.5); g.strokeStyle = a.vento; g.lineWidth = (1 + p.s * 2) * dpr; g.globalAlpha = 0.35 + p.s * 0.4; g.beginPath(); g.moveTo(p.x * W, p.y * H); g.lineTo(p.x * W - (30 + 60 * p.v) * dpr, p.y * H); g.stroke(); }
        else if (a.neve) { p.y += 0.0012 * p.v; p.x += 0.0008 * Math.sin(t / 900 + p.s * 6); g.fillStyle = '#fff'; g.globalAlpha = 0.5 + p.s * 0.4; g.beginPath(); g.arc(p.x * W, p.y * H, (1 + p.s * 2.4) * dpr, 0, 7); g.fill(); }
        else if (a.tipo === 'sol') { p.y -= 0.002 * p.v; p.x += 0.0006 * Math.sin(t / 500 + p.s * 9); g.fillStyle = p.s > 0.5 ? '#ffd27a' : '#ff8a3a'; g.globalAlpha = 0.7; g.beginPath(); g.arc(p.x * W, p.y * H, (1.5 + p.s * 3) * dpr, 0, 7); g.fill(); }
        else { p.x += 0.0015 * p.v; g.fillStyle = a.poeira; g.globalAlpha = 0.25 + p.s * 0.3; g.beginPath(); g.arc(p.x * W, (0.55 + p.y * 0.45) * H, (1 + p.s * 2) * dpr, 0, 7); g.fill(); }
        if (p.x > 1.05) p.x = -0.05; if (p.y > 1.05) p.y = -0.05; if (p.y < -0.05) p.y = 1.05;
      }
      g.globalAlpha = 1;
      if (a.raios && t - ultimoRaio > 3500 + Math.random() * 3000) { ultimoRaio = t; const cl = pz.querySelector('.clarao'); if (cl) { cl.classList.remove('pisca'); void cl.offsetWidth; cl.classList.add('pisca'); } }
    };
    partRaf = requestAnimationFrame(passo);
  }
  function pararParticulas() { cancelAnimationFrame(partRaf); partRaf = 0; }

  /* ---------- Além do Sistema Solar: ideias dos livros contadas para criança ---------- */
  function alem() {
    api.pararFala(); modo = 'alem'; if (pilotoEl) { pilotoEl.remove(); pilotoEl = null; }
    const pz = $('#xp-pouso'); pz.hidden = false; pz.className = 'xp-pouso alem';
    let k = 0;
    const mostra = () => {
      const id = ALEM[k], L = C.LICOES[id];
      pz.innerHTML = `<div class="alem-cena cena-${id}">${figAlem(id)}</div>
        <div class="alem-pontos">${ALEM.map((_, i) => `<i class="${i < k ? 'ok' : i === k ? 'agora' : ''}"></i>`).join('')}</div>`;
      $('#xp-baixo').innerHTML = `<div class="xp-painel xp-foco"><div class="xp-acoes">
        <button class="xp-bt" id="xp-a-ant" aria-label="Anterior" ${k === 0 ? 'disabled' : ''}>‹</button>
        <button class="xp-bt" id="xp-a-rep">${api.ICON_SOM}<span>Repetir</span></button>
        <button class="xp-bt" id="xp-a-volta"><span>Voltar ao Sistema Solar</span></button>
        <button class="xp-bt xp-pousar" id="xp-a-prox"><span>${k === ALEM.length - 1 ? 'Terminar' : 'Seguir viagem'}</span> ›</button></div></div>`;
      $('#xp-a-ant').onclick = () => { if (k > 0) { k--; mostra(); } };
      $('#xp-a-prox').onclick = () => { if (k < ALEM.length - 1) { k++; api.sfx('whoosh'); mostra(); } else sair(); };
      $('#xp-a-rep').onclick = () => falar(L.livro);
      $('#xp-a-volta').onclick = sair;
      P().vistos[id] = 1; api.salvar();
      falar(L.livro);
    };
    const sair = () => { api.pararFala(); pz.hidden = true; pz.innerHTML = ''; pz.className = 'xp-pouso'; modo = 'mapa'; foco = null; painelMapa(); };
    mostra();
  }
  function figAlem(id) {
    const im = n => `<img src="img/astros/${n}.png" alt="">`;
    switch (id) {
      case 'cosmos': return `<div class="alem-estrelas"></div><div class="cosmos">${['sol', 'terra', 'saturno', 'jupiter', 'lua', 'marte'].map((n, i) => `<span style="--i:${i}">${im(n)}</span>`).join('')}</div>`;
      case 'galaxia': return `<div class="alem-estrelas"></div><div class="gira-lento">${im('galaxia')}</div><span class="aqui">Você está aqui</span>`;
      case 'velocidade': return `<div class="alem-estrelas"></div><div class="vel">${im('sol')}<i class="raio"></i>${im('terra')}</div>`;
      case 'buraco': return `<div class="alem-estrelas"></div><div class="bn">${im('buraco')}</div><div class="nave-longe">${naveHTML('pequena')}</div>`;
      case 'universo': return `<div class="alem-estrelas"></div><div class="balao-cresce">${C.FIG.balao()}</div>`;
      case 'bigbang': return `<div class="alem-estrelas"></div><div class="bb">${C.FIG.noz()}<i class="explosao"></i></div>`;
      case 'ciclos': return `<div class="alem-estrelas"></div><div class="ciclo"><div class="orbita-ciclo"><span class="c-terra">${im('terra')}</span></div>${im('sol')}</div>`;
    }
    return '';
  }

  window.Expedicao = {abrir, _tela: id => telaDe(id)};
})();
