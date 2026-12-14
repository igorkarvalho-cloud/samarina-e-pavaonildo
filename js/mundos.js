/* Mundos do pouso da Missão espacial: o que aparece em volta da nave quando ela pousa (ou flutua) em cada astro.
   Terra: céu azul, rio, mar com barco, montanhas, árvores, flores, ovelhas, patos, peixe pulando, borboletas,
          pássaros, gaivotas, nuvens e um avião passando com o rastro branco.
   Lua: céu preto, montanhas cinzas, o Sol branquinho, bandeirinha da Samarina e pegadas (sem vento, nada se mexe).
   Mercúrio: céu preto e o Sol enorme e forte, montanhas e escarpas.
   Marte: céu cor de caramelo, Monte Olimpo, robô explorador, redemoinhos e poeira vermelha no ar.
   Vênus: nuvens amarelas grossas, vulcões soltando fumaça, poças de lava e relâmpagos.
   Júpiter, Saturno, Urano e Netuno: céus coloridos, nuvens passando, luas, anéis, cristais de gelo e ventos fortes.
   Feito leve (poucas malhas, instâncias, texturas desenhadas no aparelho) para rodar no iPad antigo. */
window.MundosPouso = (function () {
  'use strict';
  let T;
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, k) => a + (b - a) * k;
  function semente(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ---------- texturas desenhadas no aparelho ---------- */
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function texDe(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } return t; }
  function texCeu(cores) {
    const [c, g] = canvas(4, 256), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, cores[0]); gr.addColorStop(0.36, cores[1]); gr.addColorStop(0.5, cores[2]); gr.addColorStop(1, cores[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256); return texDe(c);
  }
  function texNuvem(seed = 3) {
    const [c, g] = canvas(256, 128), r = semente(seed * 7919 + 11);
    for (let i = 0; i < 16; i++) {
      const x = 40 + r() * 176, y = 52 + r() * 36 - (Math.abs(x - 128) < 50 ? 12 : 0), rr = 20 + r() * 34;
      const gr = g.createRadialGradient(x, y - rr * 0.2, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
    }
    /* sombrinha embaixo para dar volume */
    const sb = g.createLinearGradient(0, 60, 0, 110); sb.addColorStop(0, 'rgba(0,0,0,0)'); sb.addColorStop(1, 'rgba(120,140,170,.35)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = sb; g.fillRect(0, 0, 256, 128);
    return texDe(c);
  }
  function texRuido(base, varia, n = 2600, seed = 5) {
    const [c, g] = canvas(128, 128), r = semente(seed);
    g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < n; i++) { const v = Math.round(base - varia + r() * varia * 2); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 128, r() * 128, 1 + r() * 2.5, 1 + r() * 2.5); }
    return texDe(c, 1);
  }
  function texAgua() {
    const [c, g] = canvas(128, 128), r = semente(77);
    g.fillStyle = '#d8e8f4'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 70; i++) {
      const x = r() * 128, y = r() * 128, w = 6 + r() * 20;
      g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.95)' : 'rgba(120,160,200,.6)'; g.lineWidth = 1 + r() * 1.5;
      for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) { g.beginPath(); g.ellipse(x + dx, y + dy, w, w * 0.18, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    }
    return texDe(c, 1);
  }
  function texBandeira() {
    const [c, g] = canvas(192, 128);
    g.fillStyle = '#7b45c9'; g.fillRect(0, 0, 192, 128);
    g.fillStyle = '#e9c46a'; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 18 : 42; g.lineTo(96 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); }
    g.fill(); g.strokeStyle = '#2fd1c8'; g.lineWidth = 8; g.strokeRect(4, 4, 184, 120);
    return texDe(c);
  }
  function texPegada() {
    const [c, g] = canvas(64, 128);
    g.fillStyle = 'rgba(40,40,44,.65)';
    g.beginPath(); g.ellipse(32, 40, 20, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 98, 16, 22, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(20,20,24,.6)'; g.lineWidth = 3; for (let y = 18; y < 115; y += 9) { g.beginPath(); g.moveTo(14, y); g.lineTo(50, y); g.stroke(); }
    return texDe(c);
  }
  function texRedemoinho(c1, c2) {
    const [c, g] = canvas(256, 256);
    g.translate(128, 128);
    for (let i = 0; i < 70; i++) {
      const a = i * 0.32, rr = 4 + i * 1.7;
      g.strokeStyle = i % 2 ? c1 : c2; g.lineWidth = 10 - i * 0.1; g.globalAlpha = Math.min(1, (90 - i) / 50);
      g.beginPath(); g.arc(0, 0, rr, a, a + 2.2); g.stroke();
    }
    const gr = g.createRadialGradient(0, 0, 60, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(-128, -128, 256, 256);
    return texDe(c);
  }

  /* ---------- montagem ---------- */
  function criar(three, id, o) {
    T = three;
    const g = new T.Group(), mats = [], anims = [];
    const R = o.R, chao = o.chao;
    /* todo material começa invisível e aparece junto com o chão */
    const reg = (m, alvo = 1, fica = false) => { m.transparent = true; m.opacity = 0; m.userData.alvo = alvo; m.userData.fica = fica || alvo < 1; mats.push(m); return m; };
    const std = (p, alvo, fica) => reg(new T.MeshStandardMaterial({roughness: 1, metalness: 0, ...p}), alvo, fica);
    const basic = (p, alvo, fica) => reg(new T.MeshBasicMaterial(p), alvo, fica);
    const brilho = (cor, s, pos, alvo = 1, forca = 1.4, fog = false) => { const sp = new T.Sprite(reg(new T.SpriteMaterial({map: o.texBrilho(cor, forca), blending: T.AdditiveBlending, depthWrite: false, fog}), alvo, true)); sp.scale.setScalar(s); sp.position.copy(pos); g.add(sp); return sp; };
    /* chão curvo do astro (para colocar coisas lá longe na altura certa) */
    const curvaY = (x, z, Rc = R) => chao - (x * x + (z + 8) * (z + 8)) / (2 * Rc);
    const ray = new T.Raycaster(), baixo = new T.Vector3(0, -1, 0), orig = new T.Vector3();
    const solo = o.terreno && o.terreno.children[0];
    if (o.terreno) o.terreno.updateMatrixWorld(true);
    const alturaEm = (x, z) => { if (solo) { orig.set(x, 40, z); ray.set(orig, baixo); const h = ray.intersectObject(solo, false)[0]; if (h) return h.point.y; } return curvaY(x, z); };
    /* céu em degradê (fica na frente das estrelas) */
    let domo = null;
    const ceu = cores => { domo = new T.Mesh(new T.SphereGeometry(1300, 32, 20), basic({map: texCeu(cores), side: T.BackSide, fog: false, depthWrite: false}, 1, true)); domo.renderOrder = -10; g.add(domo); return domo; };
    const res = {g, mats, anims, nevoa: null, semEstrelas: false, manterAstro: false};
    /* relâmpagos: clarão no céu e um raio de verdade riscando entre as nuvens */
    const relampagos = (cor, alcance, alturaRaio, luzBase) => {
      const hemi = new T.HemisphereLight(0xfff2d0, 0x553311, 0); g.add(hemi);
      const raios = [];
      for (let k = 0; k < 3; k++) {
        const r = semente(31 + k * 97), pts = []; let x = (r() - 0.5) * alcance, y = alturaRaio[1];
        const z = -60 - r() * 60;
        while (y > alturaRaio[0]) { pts.push(new T.Vector3(x, y, z)); y -= 1.5 + r() * 3; x += (r() - 0.5) * 5; }
        const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), pts.length * 3, 0.22, 5, false), new T.MeshBasicMaterial({color: cor, transparent: true, opacity: 0, blending: T.AdditiveBlending, fog: false, depthWrite: false}));
        m.renderOrder = 2; g.add(m); raios.push(m);
      }
      let prox = 2.5, flash = 0, atual = null;
      anims.push((dt) => {
        prox -= dt;
        if (prox <= 0) { prox = 2.8 + Math.random() * 4; flash = 1; atual = raios[Math.floor(Math.random() * raios.length)]; if (o.som) o.som(); }
        flash = Math.max(0, flash - dt * 3.2);
        const pisca = flash > 0 ? flash * (0.6 + 0.4 * Math.sin(flash * 40)) : 0;
        hemi.intensity = luzBase + pisca * 2.2;
        if (domo) domo.material.color.setScalar(1 + pisca * 0.7);
        raios.forEach(m => { m.material.opacity = m === atual ? Math.min(1, pisca * 1.6) : 0; });
      });
    };
    const fn = MUNDOS[id];
    if (fn) fn({g, o, R, chao, reg, std, basic, brilho, curvaY, alturaEm, ceu, relampagos, anims, res, mats});
    res.fade = f => { for (const m of mats) { m.opacity = m.userData.alvo * f; if (f >= 1 && !m.userData.fica && m.transparent) { m.transparent = false; m.needsUpdate = true; } } };
    let t = 0;
    res.anim = dt => { t += dt; for (const a of anims) a(dt, t); };
    return res;
  }

  /* ---------- peças reaproveitadas ---------- */
  function montanha(K, r, h, cores, seed, neve = 0, redondo = false) {
    const geo = redondo ? new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2) : new T.ConeGeometry(r, h, 11, 5, false); const p = geo.attributes.position, rnd = semente(seed);
    if (redondo) { for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.18 * Math.sin(x * 5 + seed) * Math.cos(z * 4 - seed) + (rnd() - 0.5) * 0.08; p.setXYZ(i, x * r * n, y * h * n - h / 2, z * r * n); } }
    const cs = new Float32Array(p.count * 3), c = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + h / 2, k = y / h, j = (1 - k) * 0.22 * r;
      if (k < 0.98 && !redondo) p.setXYZ(i, p.getX(i) + (rnd() - 0.5) * j, p.getY(i) + (rnd() - 0.5) * h * 0.06 * (1 - k), p.getZ(i) + (rnd() - 0.5) * j);
      c.set(neve && k > 1 - neve ? 0xf4f7fb : k > 0.45 ? cores[1] : cores[0]); const v = 0.88 + rnd() * 0.2; cs[i * 3] = c.r * v; cs[i * 3 + 1] = c.g * v; cs[i * 3 + 2] = c.b * v;
    }
    geo.setAttribute('color', new T.BufferAttribute(cs, 3)); geo.computeVertexNormals(); geo.translate(0, h / 2, 0);
    return new T.Mesh(geo, K.std({vertexColors: true, flatShading: true}));
  }
  function serra(K, x, z, rr, h, cores, seed, y, redondo) {
    const r = semente(seed + 5);
    for (const [dx, dz, k] of [[0, 0, 1], [rr * 0.7, rr * 0.25, 0.62], [-rr * 0.65, rr * 0.3, 0.5]]) {
      const m = montanha(K, rr * k * (0.9 + r() * 0.2), h * k * (0.85 + r() * 0.3), cores, seed + dx | 0, 0, redondo); m.position.set(x + dx, y, z + dz); m.rotation.y = r() * 6; K.g.add(m);
    }
  }
  function passaro(mat) {
    const grp = new T.Group();
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.18, 0, 0, -0.2, 1, 0.08, -0.25]), 3)); geo.computeVertexNormals();
    const asaD = new T.Mesh(geo, mat), asaE = new T.Mesh(geo, mat); asaE.scale.x = -1; grp.add(asaD, asaE);
    const corpo = new T.Mesh(new T.SphereGeometry(0.14, 6, 4), mat); corpo.scale.set(0.8, 0.7, 2.2); grp.add(corpo);
    return {grp, asaD, asaE};
  }
  /* nuvens que passam: cada uma com tamanho, altura e velocidade próprios */
  function nuvens(K, n, cor, op, faixa, tam, vel, seed, esticada = 1, fog = true) {
    const lista = [], r = semente(seed);
    const texs = [texNuvem(1), texNuvem(2), texNuvem(3)];
    for (let i = 0; i < n; i++) {
      const sp = new T.Sprite(K.reg(new T.SpriteMaterial({map: texs[i % 3], color: new T.Color(cor[i % cor.length]), depthWrite: false, fog}), op * (0.7 + r() * 0.3), true));
      const z = faixa.z[0] + r() * (faixa.z[1] - faixa.z[0]), s = tam[0] + r() * (tam[1] - tam[0]);
      sp.scale.set(s * 2 * esticada, s, 1);
      sp.position.set((r() - 0.5) * faixa.x * 2, faixa.y[0] + r() * (faixa.y[1] - faixa.y[0]), z);
      sp.userData.v = vel * (0.6 + r() * 0.8) * (faixa.contra && sp.position.y > faixa.contra ? -1 : 1);
      K.g.add(sp); lista.push(sp);
    }
    K.anims.push(dt => { for (const sp of lista) { sp.position.x += sp.userData.v * dt; if (sp.position.x > faixa.x) sp.position.x -= faixa.x * 2; if (sp.position.x < -faixa.x) sp.position.x += faixa.x * 2; } });
    return lista;
  }
  function particulas(K, n, cor, tam, caixa, mov, op = 0.8, seed = 9) {
    const r = semente(seed), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * caixa[0]; pos[i * 3 + 1] = caixa[1] + r() * caixa[2]; pos[i * 3 + 2] = -r() * caixa[3] + 2; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, K.reg(new T.PointsMaterial({color: cor, size: tam * 2.2, map: K.o.texBrilho('rgba(255,255,255,1)', 1.6), sizeAttenuation: true, depthWrite: false}), op, true)); K.g.add(pts);
    K.anims.push((dt, t) => {
      for (let i = 0; i < n; i++) {
        let x = pos[i * 3] + mov[0] * dt + Math.sin(t * 1.3 + i) * mov[3] * dt, y = pos[i * 3 + 1] + mov[1] * dt, z = pos[i * 3 + 2] + mov[2] * dt;
        if (x > caixa[0] / 2) x -= caixa[0]; if (x < -caixa[0] / 2) x += caixa[0];
        if (y < caixa[1]) y += caixa[2]; if (y > caixa[1] + caixa[2]) y -= caixa[2];
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      }
      geo.attributes.position.needsUpdate = true;
    });
    return pts;
  }
  function lua3D(K, texNome, cor, raio, pos) {
    const t = K.o.tex(texNome);
    const m = new T.Mesh(new T.SphereGeometry(raio, 28, 18), K.std({map: t, color: cor, fog: false}));
    m.position.copy(pos); m.rotation.y = Math.random() * 6; K.g.add(m); return m;
  }

  /* ---------- cada astro ---------- */
  const MUNDOS = {
    terra(K) {
      const {g, chao, std, basic, brilho, anims, res, mats} = K;
      res.nevoa = {cor: 0xd3e8fb, perto: 70, longe: 360}; res.semEstrelas = true;
      K.ceu(['#2a74da', '#86bdf2', '#d3e8fb']);
      g.add(new T.HemisphereLight(0xd6ecff, 0x4f7f34, 0.85));
      /* rio que desce das montanhas, passa na frente da nave e vai até o mar */
      const RIO = [[-80, -205], [-52, -135], [-32, -84], [-17, -47], [-7, -28], [4, -21], [13, -26], [21, -44], [27, -74], [30, -108], [31, -140]];
      const larg = z => 1.45 + Math.min(3.6, Math.max(0, -z - 20) * 0.022);
      const distRio = (x, z) => { let m = 1e9; for (let i = 0; i < RIO.length - 1; i++) { const [ax, az] = RIO[i], [bx, bz] = RIO[i + 1], dx = bx - ax, dz = bz - az; const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); const d = Math.hypot(x - ax - dx * k, z - az - dz * k); if (d < m) m = d; } return m; };
      const praia = x => -112 - Math.max(0, -x - 8) * 2.2;
      const AGUA = -0.32;
      const altura = (x, z) => {
        let h = 0.32 + 0.16 * Math.sin(x * 0.09 + 1) * Math.cos(z * 0.07) + 0.08 * Math.sin(x * 0.31 + z * 0.21);
        h += 8 * Math.exp(-((x + 50) ** 2 + (z + 72) ** 2) / 900) + 4.5 * Math.exp(-((x + 24) ** 2 + (z + 50) ** 2) / 260) + 3.5 * Math.exp(-((x - 46) ** 2 + (z + 58) ** 2) / 520) + 2.2 * Math.exp(-((x - 18) ** 2 + (z + 8) ** 2) / 90);
        h = lerp(0.04, h, smooth(3.6, 10, Math.hypot(x, z + 8)));
        const dr = distRio(x, z), w = larg(z);
        h = lerp(0.12, h, smooth(w + 0.4, w + 4.5, dr));
        h = lerp(h, -0.95, 1 - smooth(w * 0.55, w + 0.15, dr));
        const zb = praia(x);
        h = lerp(0.1, h, smooth(zb + 1, zb + 14, z));
        h = lerp(h, -2.4, smooth(zb, zb - 14, z));
        return h;
      };
      /* malha do chão mais densa perto da nave e mais espaçada lá longe */
      const NX = 150, NZ = 150, pos = [], cor = [], uv = [], idx = [], c = new T.Color(), r = semente(4242);
      const AREIA = new T.Color(0xe6d39c), AREIA_MOLHADA = new T.Color(0xa8946a), GRAMA = [new T.Color(0x5daa3c), new T.Color(0x418d2f), new T.Color(0x76b847)], MORRO = new T.Color(0x93c257);
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const u = i / NX * 2 - 1, v = j / NZ;
        const x = Math.sign(u) * Math.pow(Math.abs(u), 1.7) * 240, z = 14 - 350 * Math.pow(v, 1.8);
        const h = altura(x, z), dr = distRio(x, z), w = larg(z), zb = praia(x);
        pos.push(x, chao + h, z); uv.push(x / 3, z / 3);
        if (h < AGUA - 0.05) c.copy(AREIA_MOLHADA);
        else if ((z < zb + 6) || (dr < w + 0.9)) c.copy(AREIA);
        else { const n = 0.5 + 0.5 * Math.sin(x * 0.21) * Math.cos(z * 0.17) + (r() - 0.5) * 0.3; c.copy(GRAMA[0]).lerp(n > 0.5 ? GRAMA[1] : GRAMA[2], Math.abs(n - 0.5) * 1.6); if (h > 2) c.lerp(MORRO, Math.min(1, (h - 2) / 5)); }
        cor.push(c.r, c.g, c.b);
      }
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new T.Mesh(geo, std({vertexColors: true, map: texRuido(225, 30, 3000)})));
      /* água: rio e mar, com ondinhas andando */
      const ta = texAgua(); ta.repeat.set(420, 420);
      const agua = new T.Mesh(new T.PlaneGeometry(3000, 3000), std({color: 0x2f86d6, map: ta, roughness: 0.18, metalness: 0.25}, 0.93));
      agua.rotation.x = -Math.PI / 2; agua.position.y = chao + AGUA; g.add(agua);
      anims.push(dt => { ta.offset.x += dt * 0.05; ta.offset.y += dt * 0.025; });
      /* montanhas com neve lá no fundo, de onde nasce o rio */
      for (const [x, z, rr, h, s] of [[-82, -205, 46, 62, 1], [-128, -180, 40, 48, 2], [-48, -215, 34, 44, 3], [-160, -230, 56, 70, 4], [-20, -250, 30, 36, 5], [70, -300, 60, 40, 6]]) {
        const m = montanha(K, rr, h, [0x4f8a3a, 0x7b7f86], s * 13, 0.28); m.position.set(x, chao + (z < praia(x) ? -2.4 : 0) - 1, z); g.add(m);
      }
      /* árvores (redondas e pinheiros), flores, matinhos e arbustos */
      const arv = [], flores = [], tufos = [];
      for (let k = 0; k < 2400 && arv.length < 120; k++) {
        const z = 3 - 160 * Math.pow(r(), 1.25), x = (r() - 0.5) * 2 * (9 + (-z) * 0.8);
        const h = altura(x, z), dr = distRio(x, z);
        if (h < 0.1 || dr < larg(z) + 1.8 || Math.hypot(x, z + 8) < 5.5 || z < praia(x) + 7 || (Math.abs(x) < 3 && z > -16) || z > -6 || (x > 4 && z < -45 && x < 70)) continue;
        if (arv.some(a => Math.hypot(a.x - x, a.z - z) < 1.6)) continue;
        arv.push({x, z, y: chao + h, s: (0.75 + r() * 0.6) * (1 + (-z) / 140), pinho: h > 2.5 || r() < 0.3, c: r()});
      }
      for (let k = 0; k < 3000 && flores.length < 260; k++) {
        const z = -3 - 44 * r(), x = (r() - 0.5) * 2 * (3 + (-z) * 0.45);
        const h = altura(x, z); if (h < 0.08 || distRio(x, z) < larg(z) + 1 || Math.hypot(x, z + 8) < 3.2) continue;
        flores.push({x, z, y: chao + h});
      }
      for (let k = 0; k < 3000 && tufos.length < 320; k++) {
        const z = -3.5 - 38 * r(), x = (r() - 0.5) * 2 * (3 + (-z) * 0.45);
        const h = altura(x, z); if (h < 0.06 || distRio(x, z) < larg(z) + 0.6 || Math.hypot(x, z + 8) < 3) continue;
        tufos.push({x, z, y: chao + h});
      }
      const d = new T.Object3D();
      const instancia = (geoI, mat, lista, por) => { const im = new T.InstancedMesh(geoI, mat, lista.length); lista.forEach((a, i) => { por(a, d, c); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c); }); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im); return im; };
      const gTronco = new T.CylinderGeometry(0.11, 0.17, 1, 6); gTronco.translate(0, 0.5, 0);
      const gCopa = new T.IcosahedronGeometry(1, 1), gPinho = new T.ConeGeometry(0.85, 2.6, 7); gPinho.translate(0, 1.3, 0);
      instancia(gTronco, std({flatShading: true}), arv, (a, d, c) => { d.position.set(a.x, a.y - 0.05, a.z); d.rotation.set(0, a.c * 6, 0); d.scale.set(a.s, a.s * (a.pinho ? 0.8 : 1.3), a.s); c.set(0x7a4d2a); });
      const redondas = arv.filter(a => !a.pinho), pinhos = arv.filter(a => a.pinho);
      instancia(gCopa, std({flatShading: true}), redondas, (a, d, c) => { d.position.set(a.x, a.y + a.s * 1.75, a.z); d.rotation.set(a.c, a.c * 5, 0); d.scale.set(a.s * 1.05, a.s * 0.95, a.s * 1.05); c.set([0x3f9a35, 0x2f7f2a, 0x58ad3c, 0x6fb43f][Math.floor(a.c * 4)]); });
      instancia(gCopa, std({flatShading: true}), redondas, (a, d, c) => { d.position.set(a.x + 0.35 * a.s, a.y + a.s * 2.35, a.z + 0.2 * a.s); d.rotation.set(0, a.c * 3, 0); d.scale.setScalar(a.s * 0.68); c.set([0x4fae40, 0x3a8d31, 0x6cc04a, 0x84c84f][Math.floor(a.c * 4)]); });
      instancia(gPinho, std({flatShading: true}), pinhos, (a, d, c) => { d.position.set(a.x, a.y + a.s * 0.5, a.z); d.rotation.set(0, a.c * 6, 0); d.scale.setScalar(a.s); c.set(a.c < 0.5 ? 0x24633a : 0x2f7845); });
      const PALETA = [0xff5a7a, 0xffd23f, 0xffffff, 0xff8a3d, 0xc77dff, 0x4fc3ff];
      instancia(new T.IcosahedronGeometry(1, 0), std({flatShading: true, emissive: 0x222222}), flores, (a, d, c) => { d.position.set(a.x, a.y + 0.1, a.z); d.scale.setScalar(0.075 + r() * 0.05); c.set(PALETA[Math.floor(r() * PALETA.length)]); });
      const gTufo = new T.ConeGeometry(0.06, 0.4, 3); gTufo.translate(0, 0.2, 0);
      instancia(gTufo, std({flatShading: true}), tufos, (a, d, c) => { d.position.set(a.x, a.y, a.z); d.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); d.scale.setScalar(0.5 + r() * 0.5); c.set(r() < 0.5 ? 0x3f8f2c : 0x5fae3a); });
      /* pedrinhas na beira do rio */
      const pedras = [];
      for (let k = 0; k < 600 && pedras.length < 26; k++) { const z = -12 - r() * 40, x = (r() - 0.5) * 30; const dr = distRio(x, z), w = larg(z); if (dr > w + 0.2 && dr < w + 1.1) pedras.push({x, z, y: chao + altura(x, z)}); }
      instancia(new T.DodecahedronGeometry(1, 0), std({flatShading: true}), pedras, (a, d, c) => { d.position.set(a.x, a.y, a.z); d.rotation.set(r() * 3, r() * 3, 0); const s = 0.15 + r() * 0.25; d.scale.set(s * 1.3, s * 0.7, s); c.set(r() < 0.5 ? 0x9c968c : 0x7d776e); });
      /* ovelhas pastando */
      const branco = std({color: 0xf6f3ea, flatShading: true}), preto = std({color: 0x2a2624}), ovelhas = [];
      for (const [x, z, ry] of [[-4.3, -13.2, 0.6], [-5.8, -16.8, -0.4], [-3.2, -18.6, 2.6], [5.6, -12.4, -2.2]]) {
        const ov = new T.Group(), corpo = new T.Mesh(new T.IcosahedronGeometry(0.42, 1), branco); corpo.scale.set(1.35, 1, 1); corpo.position.y = 0.55; ov.add(corpo);
        const cab = new T.Group(); cab.position.set(0.55, 0.62, 0); const cabeca = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), preto); cabeca.scale.set(1.3, 1, 0.9); cab.add(cabeca);
        const top = new T.Mesh(new T.IcosahedronGeometry(0.14, 1), branco); top.position.set(-0.05, 0.14, 0); cab.add(top); ov.add(cab);
        for (const [px, pz] of [[0.3, 0.16], [0.3, -0.16], [-0.3, 0.16], [-0.3, -0.16]]) { const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.36, 5), preto); p.position.set(px, 0.18, pz); ov.add(p); }
        ov.position.set(x, chao + altura(x, z), z); ov.rotation.y = ry; g.add(ov); ovelhas.push({ov, cab, f: r() * 6});
      }
      anims.push((dt, t) => ovelhas.forEach(o => { const come = Math.sin(t * 0.7 + o.f) > 0.2; o.cab.rotation.z = lerp(o.cab.rotation.z, come ? -0.7 + Math.sin(t * 6 + o.f) * 0.06 : 0.1, Math.min(1, dt * 3)); o.ov.position.y += Math.sin(t * 2 + o.f) * 0.0004; }));
      /* patinhos nadando no rio */
      const patos = [];
      for (const [cp, k0] of [[0xffffff, 0], [0xffe066, 0.5]]) {
        const p = new T.Group(), m = std({color: cp, flatShading: true});
        const b = new T.Mesh(new T.IcosahedronGeometry(0.26, 1), m); b.scale.set(1.4, 0.8, 1); p.add(b);
        const cb = new T.Mesh(new T.SphereGeometry(0.15, 8, 6), m); cb.position.set(0.28, 0.24, 0); p.add(cb);
        const bico = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 6), std({color: 0xff8c1a})); bico.rotation.z = -Math.PI / 2; bico.position.set(0.46, 0.22, 0); p.add(bico);
        g.add(p); patos.push({p, k0});
      }
      const pontoRio = k => { const [ax, az] = RIO[4], [bx, bz] = RIO[5], [cx, cz] = RIO[6]; return k < 0.5 ? [lerp(ax, bx, k * 2), lerp(az, bz, k * 2)] : [lerp(bx, cx, k * 2 - 1), lerp(bz, cz, k * 2 - 1)]; };
      anims.push((dt, t) => patos.forEach((o, i) => { const k = 0.15 + 0.35 * (1 + Math.sin(t * 0.12 + o.k0 * 6)) / 2 + o.k0 * 0.3; const [x, z] = pontoRio(k); const [x2, z2] = pontoRio(k + 0.01 * Math.sign(Math.cos(t * 0.12 + o.k0 * 6))); o.p.position.set(x + (i ? 0.5 : -0.4), chao + AGUA + 0.08 + Math.sin(t * 2 + i) * 0.03, z); o.p.rotation.y = Math.atan2(-(z2 - z), x2 - x); }));
      /* peixinho que pula do rio de vez em quando, com respingo */
      const peixe = new T.Group(), mp = std({color: 0xff8a2a, flatShading: true, emissive: 0x401000});
      const pc = new T.Mesh(new T.IcosahedronGeometry(0.22, 1), mp); pc.scale.set(1.7, 0.85, 0.55); peixe.add(pc);
      const rabo = new T.Mesh(new T.ConeGeometry(0.16, 0.3, 4), mp); rabo.rotation.z = Math.PI / 2; rabo.position.x = -0.45; peixe.add(rabo);
      peixe.visible = false; g.add(peixe);
      const respingo = new T.Mesh(new T.RingGeometry(0.2, 0.32, 24), basic({color: 0xffffff, side: T.DoubleSide, depthWrite: false}, 0.9)); respingo.rotation.x = -Math.PI / 2; respingo.visible = false; g.add(respingo);
      let pulo = {t: -3, x: 0, z: 0};
      anims.push(dt => {
        pulo.t += dt;
        if (pulo.t > 4.5) { const [x, z] = pontoRio(0.1 + Math.random() * 0.8); pulo = {t: 0, x: x + (Math.random() - 0.5), z}; }
        const k = pulo.t / 1.1;
        peixe.visible = k >= 0 && k <= 1;
        if (peixe.visible) { peixe.position.set(pulo.x + (k - 0.5) * 1.6, chao + AGUA + Math.sin(k * Math.PI) * 1.3 - 0.1, pulo.z); peixe.rotation.z = (0.5 - k) * 2.2; }
        const kr = k < 0.5 ? k * 2.5 : (k - 1) * 2.5;
        respingo.visible = pulo.t >= 0 && Math.abs(kr) < 1 && (k < 0.3 || (k > 1 && k < 1.4));
        if (respingo.visible) { const e = k < 0.5 ? k / 0.3 : (k - 1) / 0.4; respingo.position.set(pulo.x + (k < 0.5 ? -0.8 : 0.8), chao + AGUA + 0.03, pulo.z); respingo.scale.setScalar(1 + e * 3); respingo.material.opacity = 0.9 * (1 - e) * mats[0].opacity; }
      });
      /* borboletas em volta da nave */
      const borbs = [];
      for (const [cb, k] of [[0xffb7e0, 0], [0xffe05a, 2], [0x8fd3ff, 4]]) {
        const b = new T.Group(), mb = std({color: cb, side: T.DoubleSide, emissive: cb, emissiveIntensity: 0.25});
        const ga = new T.CircleGeometry(0.22, 10); ga.translate(0.2, 0, 0);
        const aD = new T.Mesh(ga, mb), aE = new T.Mesh(ga, mb); aE.scale.x = -1; b.add(aD, aE); g.add(b); borbs.push({b, aD, aE, k});
      }
      anims.push((dt, t) => borbs.forEach(o => { const s = t * 0.45 + o.k; o.b.position.set(Math.sin(s * 1.3) * 3.4, chao + 0.9 + Math.sin(s * 2.1) * 0.5, -10 + Math.cos(s) * 3.5); o.b.rotation.y = s; const f = Math.sin(t * 16 + o.k) * 1.1; o.aD.rotation.y = f; o.aE.rotation.y = -f; }));
      /* barco a vela no mar */
      const barco = new T.Group();
      const casco = new T.Mesh(new T.CylinderGeometry(1, 0.6, 1, 4, 1), std({color: 0xd9432f, flatShading: true})); casco.rotation.y = Math.PI / 4; casco.scale.set(3.4, 1, 1.1); barco.add(casco);
      const mastro = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 6, 5), std({color: 0x6b4426})); mastro.position.y = 3.4; barco.add(mastro);
      const fv = new T.Shape(); fv.moveTo(0, 0); fv.lineTo(0, 5.2); fv.lineTo(3.2, 0.2); const vela = new T.Mesh(new T.ShapeGeometry(fv), std({color: 0xffffff, side: T.DoubleSide})); vela.position.set(0.1, 0.8, 0); barco.add(vela);
      const vela2 = new T.Mesh(new T.ShapeGeometry(fv), std({color: 0xffe08a, side: T.DoubleSide})); vela2.scale.set(-0.7, 0.8, 1); vela2.position.set(-0.1, 0.8, 0); barco.add(vela2);
      barco.position.set(16, chao + AGUA + 0.3, -128); barco.scale.setScalar(1.2); barco.rotation.y = 0.35; g.add(barco);
      anims.push((dt, t) => { barco.rotation.z = Math.sin(t * 1.1) * 0.06; barco.position.y = chao + AGUA + 0.3 + Math.sin(t * 1.4) * 0.12; barco.position.x += dt * 0.6; if (barco.position.x > 60) barco.position.x = -20; });
      /* Sol e nuvens */
      brilho('rgba(255,250,225,1)', 46, new T.Vector3(-70, 62, -330), 1, 2.4);
      brilho('rgba(255,236,170,1)', 150, new T.Vector3(-70, 62, -332), 0.45, 1.1);
      nuvens(K, 16, ['#ffffff', '#f4f8ff'], 0.95, {x: 230, y: [26, 62], z: [-170, -340]}, [18, 34], 1.6, 21, 1, false);
      nuvens(K, 6, ['#ffffff'], 0.85, {x: 90, y: [14, 22], z: [-70, -110]}, [7, 12], 1.1, 33, 1, false);
      /* pássaros voando em V e gaivotas em cima do mar */
      const mPass = std({color: 0x2b2b33, side: T.DoubleSide, fog: false}), bando = [];
      const V = [[0, 0], [-1.3, 1.1], [-1.3, -1.1], [-2.6, 2.2], [-2.6, -2.2], [-3.9, 3.3], [-3.9, -3.3]];
      V.forEach(([dx, dz], i) => { const p = passaro(mPass); p.grp.rotation.y = 0; p.grp.scale.setScalar(1.25); g.add(p.grp); bando.push({...p, dx, dz, f: i * 0.7}); });
      let bx = -45;
      anims.push((dt, t) => { bx += dt * 4.2; if (bx > 55) bx = -55; bando.forEach(b => { b.grp.position.set(bx + b.dx, 10.5 + Math.sin(t * 0.6) * 1.2 + b.dx * -0.15, -46 + b.dz); b.grp.rotation.set(0, Math.PI / 2, 0); const f = Math.sin(t * 9 + b.f) * 0.65; b.asaD.rotation.z = f; b.asaE.rotation.z = -f; }); });
      const mGai = std({color: 0xffffff, side: T.DoubleSide}), gaivotas = [];
      for (let i = 0; i < 4; i++) { const p = passaro(mGai); p.grp.scale.setScalar(1.6); g.add(p.grp); gaivotas.push({...p, f: i * 1.6}); }
      anims.push((dt, t) => gaivotas.forEach(b => { const a = t * 0.35 + b.f; b.grp.position.set(14 + Math.cos(a) * 12, 9 + Math.sin(a * 2) * 1.5 + b.f * 0.4, -112 + Math.sin(a) * 8); b.grp.rotation.set(0, -a, Math.sin(a) * 0.3); const f = Math.sin(t * 5 + b.f) * 0.4; b.asaD.rotation.z = f; b.asaE.rotation.z = -f; }));
      /* avião passando lá no alto, deixando o rastro branco */
      const aviao = new T.Group(), mBr = std({color: 0xf8f8fb, fog: false, metalness: 0.3, roughness: 0.4}), mAz = std({color: 0x2f6fd6, fog: false});
      const fus = new T.Mesh(new T.CapsuleGeometry(0.75, 8, 4, 10), mBr); fus.rotation.z = Math.PI / 2; aviao.add(fus);
      const asa = new T.Mesh(new T.BoxGeometry(2.2, 0.16, 11), mBr); asa.position.x = 0.4; aviao.add(asa);
      const leme = new T.Mesh(new T.BoxGeometry(1.8, 2.2, 0.16), mAz); leme.position.set(-4.2, 1.3, 0); aviao.add(leme);
      const estab = new T.Mesh(new T.BoxGeometry(1.4, 0.12, 4), mAz); estab.position.set(-4.3, 0.3, 0); aviao.add(estab);
      const faixa = new T.Mesh(new T.BoxGeometry(7, 0.3, 1.52), mAz); faixa.position.set(0.3, -0.25, 0); aviao.add(faixa);
      const luzV = brilho('rgba(255,60,60,1)', 2.4, new T.Vector3(0.4, 0, 5.5)); g.remove(luzV); aviao.add(luzV);
      aviao.position.set(-170, 36, -175); aviao.rotation.x = 0.12; g.add(aviao);
      const rastro = [], texR = K.o.texBrilho('rgba(255,255,255,1)', 1);
      for (let i = 0; i < 46; i++) { const sp = new T.Sprite(new T.SpriteMaterial({map: texR, transparent: true, opacity: 0, depthWrite: false, fog: false})); sp.visible = false; g.add(sp); rastro.push({sp, vida: 0}); }
      let soltar = 0, ri = 0, espera = 0;
      anims.push((dt, t) => {
        if (espera > 0) { espera -= dt; } else { aviao.position.x += dt * 15; if (aviao.position.x > 170) { aviao.position.x = -170; espera = 5; } }
        luzV.material.opacity = Math.sin(t * 8) > 0.4 ? 1 : 0;
        soltar -= dt;
        if (soltar <= 0 && espera <= 0) { soltar = 0.11; const q = rastro[ri++ % rastro.length]; q.vida = 5; q.sp.visible = true; for (const dz of [0]) q.sp.position.set(aviao.position.x - 4.5, aviao.position.y + 0.1, aviao.position.z + dz); q.sp.scale.setScalar(1.6); }
        const f = mats[0].opacity;
        for (const q of rastro) { if (q.vida <= 0) continue; q.vida -= dt; q.sp.scale.setScalar(1.6 + (5 - q.vida) * 0.9); q.sp.material.opacity = Math.max(0, q.vida / 5) * 0.75 * f; if (q.vida <= 0) q.sp.visible = false; }
      });
    },

    lua(K) {
      const {g, std, basic, brilho, curvaY, alturaEm} = K;
      /* montanhas cinzas no horizonte (sem ar, ficam nítidas, sem neblina) */
      for (const [x, z, rr, h, s] of [[-42, -92, 24, 20, 1], [-12, -110, 30, 24, 2], [22, -98, 22, 18, 3], [52, -84, 28, 17, 4], [-72, -78, 22, 14, 5], [82, -70, 20, 12, 6]]) {
        serra(K, x, z, rr, h, [0x8a8782, 0xaaa7a1], s * 17, curvaY(x, z) - 1.5, true);
      }
      brilho('rgba(255,255,255,1)', 6, new T.Vector3(30, 15, -96), 1, 2.6);
      brilho('rgba(220,230,255,1)', 26, new T.Vector3(30, 15, -97), 0.35, 1.2);
      /* bandeirinha da Samarina e do Pavãonildo: na Lua não tem vento, por isso a bandeira fica paradinha (tem um arame em cima) */
      const bx = -3.6, bz = -13, by = alturaEm(bx, bz);
      const mastro = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.4, 6), std({color: 0xdddddd, metalness: 0.6, roughness: 0.4})); mastro.position.set(bx, by + 1.2, bz); g.add(mastro);
      const arame = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.25, 5), std({color: 0xdddddd})); arame.rotation.z = Math.PI / 2; arame.position.set(bx + 0.62, by + 2.38, bz); g.add(arame);
      const band = new T.Mesh(new T.PlaneGeometry(1.25, 0.82), std({map: texBandeira(), side: T.DoubleSide})); band.position.set(bx + 0.62, by + 1.97, bz); g.add(band);
      /* pegadas das botas indo da nave até a bandeira */
      const tp = texPegada();
      for (let i = 0; i < 9; i++) {
        const k = i / 8, x = lerp(-1.6, bx + 0.4, k) + (i % 2 ? 0.22 : -0.22), z = lerp(-9.5, bz + 0.6, k);
        const p = new T.Mesh(new T.PlaneGeometry(0.28, 0.5), basic({map: tp, depthWrite: false}, 1, true)); p.rotation.x = -Math.PI / 2; p.rotation.z = Math.atan2(bx + 0.4 + 1.6, -(bz + 0.6 + 9.5)) ; p.position.set(x, alturaEm(x, z) + 0.03, z); g.add(p);
      }
    },

    mercurio(K) {
      const {g, brilho, curvaY} = K;
      for (const [x, z, rr, h, s] of [[-46, -90, 26, 15, 1], [-8, -112, 32, 19, 2], [30, -96, 24, 14, 3], [62, -80, 28, 12, 4]]) {
        serra(K, x, z, rr, h, [0x7d7064, 0x9c8d7e], s * 23, curvaY(x, z) - 1.5, true);
      }
      /* daqui o Sol parece quase três vezes maior do que na Terra */
      brilho('rgba(255,252,235,1)', 22, new T.Vector3(16, 13, -90), 1, 2.6);
      brilho('rgba(255,225,150,1)', 70, new T.Vector3(16, 13, -91), 0.6, 1.2);
      brilho('rgba(255,190,90,1)', 140, new T.Vector3(16, 13, -92), 0.22, 1);
    },

    marte(K) {
      const {g, std, brilho, curvaY, alturaEm, anims, res} = K;
      res.nevoa = {cor: 0xd8a27c, perto: 25, longe: 170}; res.semEstrelas = true;
      K.ceu(['#8f5b44', '#c98d6c', '#e3b08c']);
      g.add(new T.HemisphereLight(0xffd2b0, 0x6a2a14, 0.35));
      /* Monte Olimpo: o maior vulcão do Sistema Solar, bem largo e baixinho */
      const ol = montanha(K, 95, 30, [0xa8573a, 0xbf7050], 91); ol.scale.y = 0.9; ol.position.set(-60, curvaY(-60, -125) - 4, -125); g.add(ol);
      for (const [x, z, rr, h, s] of [[18, -100, 26, 18, 2], [48, -88, 22, 14, 3], [-8, -112, 30, 16, 4]]) { const m = montanha(K, rr, h, [0x9a4a2e, 0xb8653f], s * 29); m.position.set(x, curvaY(x, z) - 1.5, z); g.add(m); }
      /* o Sol fica pequeno e branquinho */
      brilho('rgba(245,248,255,1)', 5, new T.Vector3(26, 17, -100), 1, 2.6);
      brilho('rgba(210,225,255,1)', 20, new T.Vector3(26, 17, -101), 0.4, 1.2);
      /* robô explorador (os robôs de verdade andam por Marte tirando fotos e pegando pedrinhas) */
      const rv = new T.Group(), mb = std({color: 0xeeeae2, metalness: 0.3, roughness: 0.5}), mo = std({color: 0xd9a441, metalness: 0.7, roughness: 0.35}), mr = std({color: 0x2a2a2e});
      const corpo = new T.Mesh(new T.BoxGeometry(1.3, 0.4, 0.95), mb); corpo.position.y = 0.62; rv.add(corpo);
      const tampa = new T.Mesh(new T.BoxGeometry(1.36, 0.06, 1), mo); tampa.position.y = 0.85; rv.add(tampa);
      const rodas = [];
      for (const x of [-0.5, 0, 0.5]) for (const z of [-0.58, 0.58]) { const w = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.16, 12), mr); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); rv.add(w); rodas.push(w); }
      const mastro = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.9, 6), mb); mastro.position.set(0.45, 1.3, 0.25); rv.add(mastro);
      const cabeca = new T.Group(); cabeca.position.set(0.45, 1.8, 0.25); rv.add(cabeca);
      const cx = new T.Mesh(new T.BoxGeometry(0.22, 0.2, 0.42), mb); cabeca.add(cx);
      for (const z of [-0.1, 0.1]) { const olho = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.06, 10), std({color: 0x3fd0ff, emissive: 0x3fd0ff, emissiveIntensity: 0.8})); olho.rotation.z = Math.PI / 2; olho.position.set(0.13, 0.02, z); cabeca.add(olho); }
      const braco = new T.Mesh(new T.BoxGeometry(0.7, 0.06, 0.06), mb); braco.position.set(0.85, 0.55, -0.3); rv.add(braco);
      rv.scale.setScalar(1.1); g.add(rv);
      let rx = 3.2, dir = 1; const RZ = -15.5, alt = []; for (let i = 0; i <= 40; i++) alt.push(alturaEm(2.8 + i * 0.1, RZ));
      const altRv = x => { const k = Math.max(0, Math.min(39.999, (x - 2.8) / 0.1)), i = Math.floor(k); return lerp(alt[i], alt[i + 1], k - i); };
      anims.push((dt, t) => { rx += dir * dt * 0.35; if (rx > 6.5) dir = -1; if (rx < 3) dir = 1; const z = RZ; rv.position.set(rx, altRv(rx), z); rv.rotation.y = dir > 0 ? 0 : Math.PI; rodas.forEach(w => { w.rotation.y += dt * 1.8 * dir; }); cabeca.rotation.y = Math.sin(t * 0.5) * 0.9; });
      /* redemoinhos de poeira passando lá longe */
      const texP = K.o.texBrilho('rgba(220,150,110,1)', 1);
      const dem = [];
      for (const [x0, z, v] of [[-30, -48, 1.6], [20, -70, -1.1]]) {
        const col = new T.Group(); const sps = [];
        for (let i = 0; i < 9; i++) { const sp = new T.Sprite(K.reg(new T.SpriteMaterial({map: texP, depthWrite: false}), 0.35, true)); sp.scale.set(1.2 + i * 0.5, 1.6, 1); sp.position.y = i * 1.1; col.add(sp); sps.push(sp); }
        col.position.set(x0, curvaY(x0, z) - 0.6, z); g.add(col); dem.push({col, sps, v, x0, z});
      }
      anims.push((dt, t) => dem.forEach(d => { d.col.position.x += d.v * dt; if (d.col.position.x > 45) d.col.position.x = -45; if (d.col.position.x < -45) d.col.position.x = 45; d.sps.forEach((s, i) => { s.position.x = Math.sin(t * 4 + i * 0.7) * (0.2 + i * 0.12); }); }));
      /* poeira vermelha flutuando no ar */
      particulas(K, 260, 0xe29a70, 0.12, [40, -1.6, 9, 40], [1.6, 0.05, 0, 0.4], 0.7, 13);
    },

    venus(K) {
      const {g, std, brilho, curvaY, alturaEm, anims, res} = K;
      res.nevoa = {cor: 0xd99a4c, perto: 10, longe: 95}; res.semEstrelas = true;
      K.ceu(['#7a3e12', '#c9873a', '#e8b465']);
      g.add(new T.HemisphereLight(0xffd08a, 0x5a2a10, 0.5));
      /* vulcões com a boca brilhando e soltando fumaça */
      const texF = K.o.texBrilho('rgba(90,60,40,1)', 1), fumacas = [];
      for (const [x, z, rr, h, s] of [[-24, -58, 18, 16, 1], [22, -72, 22, 20, 2], [-55, -80, 26, 18, 3], [52, -60, 16, 12, 4]]) {
        const m = montanha(K, rr, h, [0x5a3420, 0x6e3e22], s * 41); const y0 = curvaY(x, z) - 1; m.position.set(x, y0, z); g.add(m);
        const topo = new T.Vector3(x, y0 + h * 0.98, z);
        brilho('rgba(255,120,30,1)', rr * 0.55, topo, 0.9, 1.6, false);
        for (let i = 0; i < 6; i++) { const sp = new T.Sprite(K.reg(new T.SpriteMaterial({map: texF, depthWrite: false}), 0.55, true)); g.add(sp); fumacas.push({sp, base: topo.clone(), f: i / 6, s: rr * 0.35}); }
      }
      anims.push((dt, t) => fumacas.forEach(q => { const k = (t * 0.12 + q.f) % 1; q.sp.position.set(q.base.x + k * 6, q.base.y + k * 18, q.base.z); q.sp.scale.setScalar(q.s * (0.6 + k * 2.2)); q.sp.material.opacity = q.sp.material.userData.alvo * (1 - k) * (mats0(K)); }));
      /* poças de lava brilhando no chão */
      const lava = new T.MeshBasicMaterial({color: 0xff6a1a, transparent: true, opacity: 0, fog: true});
      K.mats.push(Object.assign(lava, {userData: {alvo: 1, fica: true}}));
      const pocas = [];
      for (const [x, z, s] of [[-5.2, -15, 1.3], [5.8, -19, 1.7], [-9, -26, 2.2], [9, -34, 2.6], [-2, -40, 2.2], [14, -24, 1.4]]) {
        const p = new T.Mesh(new T.CircleGeometry(s, 16), lava); p.rotation.x = -Math.PI / 2; p.scale.set(1, 0.55, 1); p.rotation.z = Math.random();
        p.position.set(x, alturaEm(x, z) + 0.05, z); g.add(p); pocas.push(p);
        brilho('rgba(255,110,30,1)', s * 3.4, new T.Vector3(x, alturaEm(x, z) + 0.4, z), 0.55, 1.2, true);
      }
      anims.push((dt, t) => lava.color.setRGB(1, 0.38 + Math.sin(t * 2.2) * 0.08, 0.08));
      /* nuvens amarelas e grossas passando baixinho */
      nuvens(K, 18, ['#f2c779', '#e6b060', '#f7d590'], 0.7, {x: 90, y: [9, 30], z: [-30, -120]}, [10, 22], 2.2, 61);
      brilho('rgba(255,240,200,1)', 60, new T.Vector3(18, 40, -160), 0.25, 1);
      K.relampagos(0xfff3c8, 60, [6, 34], 0.25);
    },

    jupiter(K) { gasoso(K, {ceu: ['#2e2016', '#a87d52', '#e2c69c'], nevoa: 0xd9b88e, nuvem: ['#f3e3c6', '#e0b98a', '#c98d5a', '#fff4e0'], contra: -0.2, raios: true,
      extra: () => {
        lua3D(K, 'lua.jpg', 0xffe066, 5, new T.Vector3(-34, 24, -170));
        lua3D(K, 'lua.jpg', 0xfff6ee, 3.6, new T.Vector3(30, 30, -200));
        lua3D(K, 'lua.jpg', 0xb59f86, 4.4, new T.Vector3(62, 16, -190));
        /* a Grande Mancha Vermelha: uma tempestade maior que a Terra, lá embaixo nas nuvens */
        const m = new T.Mesh(new T.PlaneGeometry(70, 42), K.basic({map: texRedemoinho('rgba(196,86,52,1)', 'rgba(232,160,110,1)'), depthWrite: false}, 0.95));
        m.rotation.x = -Math.PI / 2; m.position.set(-10, K.curvaY(-10, -95) + 0.4, -95); K.g.add(m);
        K.anims.push(dt => { m.rotation.z += dt * 0.05; });
      }}); },
    saturno(K) { gasoso(K, {ceu: ['#2a2318', '#ad935f', '#ecdcae'], nevoa: 0xe4d0a0, nuvem: ['#f6e8c4', '#e8d29c', '#fff7e2'], contra: 1.4,
      extra: () => {
        /* os anéis de dentro de Saturno: um arco enorme atravessando o céu */
        const gr = new T.RingGeometry(430, 660, 160, 1), p = gr.attributes.position, uv = gr.attributes.uv, v = new T.Vector3();
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, (v.length() - 430) / 230, 0.5); }
        const an = new T.Mesh(gr, K.basic({map: K.o.tex('aneis.png'), side: T.DoubleSide, fog: false, depthWrite: false}, 1, true));
        an.position.set(0, -420, -700); an.rotation.set(-0.3, 0, 0.12); an.renderOrder = -5; K.g.add(an);
        lua3D(K, 'lua.jpg', 0xe7a650, 5, new T.Vector3(-30, 22, -180));
        lua3D(K, 'lua.jpg', 0xf4f4f4, 2.6, new T.Vector3(36, 28, -210));
      }}); },
    urano(K) { gasoso(K, {ceu: ['#0d3a46', '#58afbd', '#c4eff2'], nevoa: 0xb3e6ec, nuvem: ['#e6fbff', '#c8f2f6', '#ffffff'],
      extra: () => {
        /* cristais de gelo caindo e brilhando */
        particulas(K, 320, 0xffffff, 0.14, [40, -1, 12, 40], [0.4, -0.9, 0, 0.6], 0.9, 17);
        /* Urano tem anéis fininhos, de pé, porque ele gira deitado */
        const gr = new T.RingGeometry(330, 342, 120, 1), an = new T.Mesh(gr, K.basic({color: 0xdff6ff, side: T.DoubleSide, fog: false, depthWrite: false}, 0.35, true));
        an.position.set(90, -40, -560); an.rotation.set(0, 0.5, 0.15); an.renderOrder = -5; K.g.add(an);
        lua3D(K, 'lua.jpg', 0xdfe7ea, 3.2, new T.Vector3(-30, 20, -170));
      }}); },
    netuno(K) { gasoso(K, {ceu: ['#040c34', '#1d4bb0', '#6a9cf0'], nevoa: 0x5d8fe6, nuvem: ['#e8f1ff', '#ffffff', '#cfe0ff'], vel: 16, esticada: 2.6,
      extra: () => {
        /* a Grande Mancha Escura, uma tempestade enorme, e ventos muito fortes */
        const m = new T.Mesh(new T.PlaneGeometry(60, 36), K.basic({map: texRedemoinho('rgba(10,24,90,1)', 'rgba(40,70,170,1)'), depthWrite: false}, 0.9));
        m.rotation.x = -Math.PI / 2; m.position.set(14, K.curvaY(14, -90) + 0.4, -90); K.g.add(m);
        K.anims.push(dt => { m.rotation.z -= dt * 0.08; });
        const texV = K.o.texBrilho('rgba(220,235,255,1)', 1), ventos = [];
        for (let i = 0; i < 26; i++) { const sp = new T.Sprite(K.reg(new T.SpriteMaterial({map: texV, depthWrite: false}), 0.5, true)); sp.scale.set(9 + Math.random() * 8, 0.12, 1); sp.position.set((Math.random() - 0.5) * 60, K.chao + 1 + Math.random() * 9, -4 - Math.random() * 40); K.g.add(sp); ventos.push(sp); }
        K.anims.push(dt => ventos.forEach(sp => { sp.position.x += dt * 55; if (sp.position.x > 34) sp.position.x = -34; }));
        lua3D(K, 'lua.jpg', 0xf2d9d0, 3.4, new T.Vector3(-26, 22, -170));
      }}); }
  };
  const mats0 = K => (K.mats[0] ? K.mats[0].opacity / K.mats[0].userData.alvo : 1) || 0;
  /* planetas de gás: a nave flutua no meio das nuvens, que passam por baixo, dos lados e pela frente */
  function gasoso(K, P) {
    const {g, chao, res} = K;
    res.nevoa = {cor: P.nevoa, perto: 70, longe: 620}; res.semEstrelas = true; res.manterAstro = true;
    K.ceu(P.ceu);
    g.add(new T.HemisphereLight(0xffffff, new T.Color(P.nevoa).multiplyScalar(0.5), 0.45));
    const vel = P.vel || 3;
    /* camada de nuvens lá embaixo (seguindo a curva do planeta) */
    const baixas = nuvens(K, 34, P.nuvem, 0.95, {x: 90, y: [0, 1], z: [-10, -170], contra: P.contra}, [6, 20], vel, 71, P.esticada || 1);
    baixas.forEach(sp => { sp.position.y = K.curvaY(sp.position.x * 0.3, sp.position.z) + 0.4 + Math.random() * 1.5; if (P.contra !== undefined && Math.random() < 0.5) sp.userData.v *= -1; });
    /* nuvens na altura da nave e algumas mais altas */
    nuvens(K, 14, P.nuvem, 0.8, {x: 70, y: [chao + 3, chao + 12], z: [-22, -100]}, [4, 10], vel * 1.3, 83, P.esticada || 1);
    if (P.raios) K.relampagos(0xfff8de, 70, [-4, 14], 0.2);
    if (P.extra) P.extra();
  }

  return {criar};
})();
