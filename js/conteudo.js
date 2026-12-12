/* Conteúdo do Mundo Encantado da Samarina: figuras, perguntas, jogos e falas.
   Tudo o que o Pavãonildo fala sai daqui, para que cada fala tenha seu áudio gravado. */
(function (W) {
  const astro = n => `<img class="fig astro" src="img/astros/${n}.png" alt="">`;
  const FIG = {
    sol: () => astro('sol'), lua: () => astro('lua'), estrela: () => astro('estrela'), terra: () => astro('terra'),
    mercurio: () => astro('mercurio'), venus: () => astro('venus'), marte: () => astro('marte'), jupiter: () => astro('jupiter'),
    saturno: () => astro('saturno'), urano: () => astro('urano'), netuno: () => astro('netuno'),
    cheia: () => astro('cheia'), nova: () => astro('nova'), crescente: () => astro('crescente'),
    sistema: () => astro('sistema'), fases: () => astro('fases'), luz: () => astro('luz'),
    galaxia: () => astro('galaxia'), buraco: () => astro('buraco'), velocidade: () => astro('velocidade'),
    gravidade: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M0 176 Q100 160 200 176 V200 H0Z" fill="#5fbf7a"/><path d="M30 20 Q60 10 120 24" stroke="#7a5230" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M88 20 q10 -10 22 -4 q-6 12 -22 4z" fill="#3fae5a"/><path d="M100 50 V140" stroke="#E9C46A" stroke-width="5" stroke-dasharray="8 10" stroke-linecap="round"/><path d="M86 128 100 146 114 128" stroke="#E9C46A" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M100 98 Q80 86 72 104 Q66 130 86 142 Q100 148 114 142 Q134 130 128 104 Q120 86 100 98Z" fill="#E5484D" transform="translate(0,-40)"/><path d="M100 58 Q102 48 108 42" stroke="#6b3e1f" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    balao: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M100 176 Q92 186 104 196" stroke="#6B5A80" stroke-width="3" fill="none"/><ellipse cx="100" cy="88" rx="74" ry="82" fill="#8652C7"/><path d="M92 168 h16 l-8 10z" fill="#6a3fa3"/><ellipse cx="70" cy="50" rx="16" ry="24" fill="#fff" opacity=".25"/>${[[70,90],[120,60],[130,120],[90,130],[60,120],[110,95],[145,85]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*40})"><ellipse rx="9" ry="4" fill="#F7CF55" opacity=".9"/><circle r="2.5" fill="#fff"/></g>`).join('')}</svg>`,
    balaoPequeno: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M100 150 Q92 170 104 190" stroke="#6B5A80" stroke-width="3" fill="none"/><ellipse cx="100" cy="118" rx="26" ry="30" fill="#8652C7"/><path d="M95 146 h10 l-5 7z" fill="#6a3fa3"/>${[[92,112],[108,124]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse rx="5" ry="2.4" fill="#F7CF55"/></g>`).join('')}</svg>`,
    noz: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><defs><radialGradient id="bb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#FFE9A8"/><stop offset=".6" stop-color="#F7A440" stop-opacity=".6"/><stop offset="1" stop-color="#F7A440" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="92" fill="url(#bb)"/><path d="M46 112 Q50 168 100 170 Q150 168 154 112 Z" fill="#8a5a33"/><path d="M58 118 Q100 128 142 118" stroke="#6b4325" stroke-width="4" fill="none"/><path d="M54 78 Q60 26 104 28 Q146 32 150 74 Z" fill="#9b6a3e" transform="rotate(-18 100 70) translate(-6 -18)"/>${[[100,96,5],[78,84,3],[124,80,3],[90,62,2.5],[130,104,2.5],[66,104,2]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}</svg>`,
    ciclos: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><circle cx="100" cy="100" r="64" fill="none" stroke="#B58BE8" stroke-width="10" stroke-dasharray="300 102" transform="rotate(-60 100 100)"/><path d="M146 52 l16 -4 -4 16" fill="none" stroke="#B58BE8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="100" cy="36" r="20" fill="#F7CF55"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M100 8 v-6" stroke="#F7CF55" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 100 36) translate(0 4)"/>`).join('')}<path d="M112 152 a20 20 0 1 1 -12 -26 a15 15 0 1 0 12 26z" fill="#DCE3F5"/></svg>`,
    setaBaixo: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M0 176 Q100 160 200 176 V200 H0Z" fill="#5fbf7a"/><path d="M100 30 V140" stroke="#219B78" stroke-width="16" stroke-linecap="round"/><path d="M62 104 100 146 138 104" stroke="#219B78" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    setaCima: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M0 176 Q100 160 200 176 V200 H0Z" fill="#5fbf7a"/><path d="M100 150 V40" stroke="#8652C7" stroke-width="16" stroke-linecap="round"/><path d="M62 76 100 34 138 76" stroke="#8652C7" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    foguete: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M100 18 Q140 52 138 120 H62 Q60 52 100 18Z" fill="#F2F0F7" stroke="#8652C7" stroke-width="6"/><circle cx="100" cy="76" r="18" fill="#40C9C6" stroke="#8652C7" stroke-width="6"/><path d="M62 104 36 140 64 132Z M138 104 164 140 136 132Z" fill="#B58BE8" stroke="#8652C7" stroke-width="5" stroke-linejoin="round"/><path d="M80 122 Q100 190 120 122Z" fill="#F4A62A"/><path d="M90 122 Q100 166 110 122Z" fill="#FFE38A"/></svg>`,
    flor: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M100 110 V186" stroke="#219B78" stroke-width="10" stroke-linecap="round"/><path d="M100 160 Q70 140 60 156 Q80 172 100 160Z" fill="#2fbf8f"/>${[0,60,120,180,240,300].map(a => `<ellipse cx="100" cy="62" rx="22" ry="34" fill="#B58BE8" transform="rotate(${a} 100 96)"/>`).join('')}<circle cx="100" cy="96" r="22" fill="#E9C46A"/></svg>`,
    maca: () => `<svg class="fig" viewBox="0 0 200 200" role="img"><path d="M100 60 Q60 36 40 80 Q30 140 74 170 Q100 182 126 170 Q170 140 160 80 Q140 36 100 60Z" fill="#E5484D"/><path d="M100 60 Q102 40 112 26" stroke="#6b3d1f" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M108 40 Q132 22 150 36 Q128 52 108 40Z" fill="#2fbf8f"/><ellipse cx="72" cy="96" rx="10" ry="18" fill="#fff" opacity=".35"/></svg>`,
    pavao: () => `<img class="fig" src="img/pavaonildo.png" alt="">`,
    sim: () => `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="#219B78"/><path d="M22 41 35 54 58 28" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    nao: () => `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="#D9576F"/><path d="M27 27 53 53 M53 27 27 53" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>`
  };
  const cor = hex => `<svg class="fig" viewBox="0 0 200 200" role="img"><circle cx="100" cy="100" r="70" fill="${hex}" stroke="#fff" stroke-width="8"/><circle cx="100" cy="100" r="78" fill="none" stroke="#E7DCF5" stroke-width="4"/></svg>`;
  const pena = (c = '#40C9C6') => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 38 V22" stroke="#219B78" stroke-width="3" stroke-linecap="round"/><ellipse cx="20" cy="16" rx="11" ry="14" fill="${c}"/><ellipse cx="20" cy="14" rx="6" ry="7" fill="#E9C46A"/><ellipse cx="20" cy="14" rx="3.4" ry="4" fill="#3c2a8f"/></svg>`;
  const estrelinha = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 25 15 37 16 28 24 31 36 20 29 9 36 12 24 3 16 15 15Z" fill="#F7CF55"/></svg>`;
  const grupo = (n, f = pena()) => `<div class="grupo ${n > 10 ? 'muitas' : n > 5 ? 'varias' : ''}">${Array.from({length: n}, () => f).join('')}</div>`;
  /* números variados: evita repetir os últimos que já saíram */
  const recentes = {};
  const novoNumero = (chave, min, max) => {
    const r = recentes[chave] = recentes[chave] || []; let k, t = 0;
    do { k = min + Math.floor(Math.random() * (max - min + 1)); } while (r.includes(k) && ++t < 40);
    r.push(k); if (r.length > Math.min(8, max - min)) r.shift(); return k;
  };
  const vizinhos = (k, min, max, n) => mistura(Array.from({length: max - min + 1}, (_, i) => min + i).filter(x => x !== k && Math.abs(x - k) <= 4)).slice(0, n);

  const NUM_PT = ['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove','vinte'];
  const NUM_EN = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
  const Cap = s => s[0].toUpperCase() + s.slice(1);
  const FEM = n => n === 1 ? 'uma' : n === 2 ? 'duas' : NUM_PT[n]; /* pena e estrelinha são femininas */
  const CEU = {
    sol: {nome: 'o Sol', so: 'Sol', livro: 'Esse é o Sol. Ele é uma estrela bem grandona e quentinha, que ilumina o nosso dia.'},
    lua: {nome: 'a Lua', so: 'Lua', livro: 'Essa é a Lua. Ela brilha no céu de noite e dá voltas em volta da Terra.'},
    estrela: {nome: 'a estrela', so: 'Estrela', livro: 'Essa é uma estrela. As estrelas são sóis muito, muito longe de nós. Por isso parecem pequenininhas.'},
    terra: {nome: 'a Terra', so: 'Terra', livro: 'Essa é a Terra, o planeta onde a gente mora! Tem mar azul e terra verdinha.'},
    mercurio: {nome: 'Mercúrio', so: 'Mercúrio', livro: 'Esse é Mercúrio. Ele é pequenininho e é o planeta mais perto do Sol.'},
    venus: {nome: 'Vênus', so: 'Vênus', livro: 'Essa é Vênus. É o planeta mais quente de todos, coberto de nuvens amarelas.'},
    marte: {nome: 'Marte', so: 'Marte', livro: 'Esse é Marte, o planeta vermelho! Ele vem logo depois da Terra.'},
    jupiter: {nome: 'Júpiter', so: 'Júpiter', livro: 'Esse é Júpiter, o maior planeta de todos! Ele tem listras e uma mancha vermelha.'},
    saturno: {nome: 'Saturno', so: 'Saturno', livro: 'Esse é Saturno, o planeta com anéis bem bonitos em volta dele.'},
    urano: {nome: 'Urano', so: 'Urano', livro: 'Esse é Urano. Ele é azul-clarinho e gira deitado, de lado!'},
    netuno: {nome: 'Netuno', so: 'Netuno', livro: 'Esse é Netuno, azul-escuro. É o planeta mais longe do Sol.'}
  };
  /* falar o nome do astro duas vezes, para a criança aprender qual é qual */
  const ehPlaneta = id => ['mercurio','venus','terra','marte','jupiter','saturno','urano','netuno'].includes(id);
  const nomeAstro = id => { const c = CEU[id]; const so = c.so;
    if (id === 'sol') return 'Esse é o Sol! Sol!';
    if (id === 'lua') return 'Essa é a Lua! Lua!';
    if (id === 'estrela') return 'Essa é uma estrela! Estrela!';
    return `Esse é o planeta ${so}! ${so}!`; };
  /* lições do Livro Mágico que não são um astro só: ensinam o que as perguntas de curiosidade cobram */
  const LICOES = {
    sistema: {livro: 'O nosso sistema solar tem o Sol no meio e oito planetas dando voltas em volta dele.'},
    fases: {livro: 'A Lua muda de jeito. Às vezes ela é cheia, bem redondinha. Às vezes é crescente, parecendo um sorriso. E às vezes ela some: é a Lua nova.'},
    luz: {livro: 'A Lua não tem luz dela. Ela brilha porque o Sol ilumina ela.'},
    /* ideias do livro "O Universo numa Casca de Noz" (Stephen Hawking), contadas com palavras de criança */
    gravidade: {livro: 'Existe uma força invisível chamada gravidade. Ela puxa a gente pro chão, e também faz os planetas darem voltas em volta do Sol.'},
    velocidade: {livro: 'A luz é a coisa mais rápida que existe! Mesmo assim, a luz do Sol leva uns oito minutinhos pra chegar até a Terra.'},
    galaxia: {livro: 'O Sol mora numa cidade de estrelas chamada galáxia. A nossa galáxia se chama Via Láctea, e tem tantas estrelas que ninguém consegue contar!'},
    universo: {livro: 'O universo está crescendo, como um balão que a gente vai enchendo. As galáxias vão ficando cada vez mais longe umas das outras.'},
    bigbang: {livro: 'Há muito, muito tempo, tudo o que existe era pequenininho e bem quente, menor que uma noz! Aí tudo começou a crescer. Isso se chama Big Bang.'},
    /* ideias do Corpus Hermeticum que não contrariam a ciência: história, a palavra cosmos e os ciclos do céu */
    antigos: {livro: 'Há muito tempo, as pessoas achavam que o Sol e os planetas davam voltas em volta da Terra. Depois os cientistas descobriram a verdade: é a Terra que dá voltas em volta do Sol!'},
    cosmos: {livro: 'Os gregos antigos chamavam o universo de cosmos. Cosmos quer dizer arrumado e bonito, porque eles olhavam pro céu e achavam tudo muito lindo.'},
    ciclos: {livro: 'No céu, as coisas acontecem em ciclos, que se repetem sempre. Depois da noite vem o dia, a Lua muda e volta a ficar cheia, e a Terra dá uma volta no Sol todo ano.'},
    buraco: {livro: 'Um buraco negro é um lugar no espaço que puxa tudo com muita força. Ele puxa tão forte que nem a luz consegue sair. Por isso ele é escuro!'}
  };
  const FIG_LICAO = {antigos: 'sistema', cosmos: 'galaxia', ciclos: 'ciclos', gravidade: 'gravidade', velocidade: 'velocidade', galaxia: 'galaxia', universo: 'balao', bigbang: 'noz', buraco: 'buraco'};
  /* Expedição Espacial: o que o Pavãonildo fala ao pousar em cada astro */
  /* falas da Samarina (voz de criança) e da marciana Amandex (voz de E.T.) */
  const SAM = {
    calor: 'Tá muito quente, Pavãonildo! Vamos sair daqui!',
    sair: 'Oba! Vamos passear lá fora!',
    legal: 'Legal demais!',
    entrar: 'Partiu, Pavãonildo!',
    fuga: 'Uma alienígena! Corre pra nave, Pavãonildo!',
    levinha: 'Olha, Pavãonildo! Aqui eu fico levinha!'
  };
  const ET = {ola: 'Oieeee... Eu sou uma marciana e me chamo Amandex! Quem são vocês, e de onde vocês estão vindo?', tchau: 'Legal! Façam uma boa viagem de volta! Byeeeee!'};
  const EXPED = {
    intro: 'Agora a gente é astronauta! Toca num astro pra nossa nave voar até lá!',
    gira: 'Você pode girar o planeta com o dedo, e chegar mais perto ou mais longe!',
    decolar: 'Todo mundo na nave? Vamos decolar!',
    selo: 'Ganhamos o selo desse lugar no nosso passaporte espacial!',
    todos: 'Você visitou todos os astros! Você é uma astronauta de verdade!',
    pulo: 'Toca na gente pra ver como a gente pula aqui!',
    desvio: 'Cuidado com os obstáculos! Leva a nave com o dedo pra desviar!',
    atravessou: 'Conseguimos atravessar a atmosfera! Você é uma ótima pilota!',
    amandexResposta: 'Nós somos astronautas e viemos do planeta Terra! Estamos passeando pelo espaço.',
    amandexDentro: 'Vamos decolar, comandanta! Apareceu uma alienígena!',
    marteCiencia: 'Sabia? Até hoje ninguém encontrou vida em Marte. Mas imaginar é muito divertido!',
    chegouChao: 'Chegamos pertinho do chão! Aqui quase não tem ar, por isso o céu é preto. Você é uma ótima pilota!',
    calor: 'Samarina, tá ficando quente demais! Tô suando! Comandante, tira a gente daqui!',
    alivio: 'Ufa! Que alívio! Lá perto do Sol é quente demais!',
    astros: {
      sol: {pousa: false, pouso: 'Uau, que calor! O Sol é quente demais pra pousar. A nossa nave fica aqui de longe, com o escudo ligado.', extra: 'Olha as labaredas de fogo saindo do Sol! Ele é tão grande que cabem mais de um milhão de Terras dentro dele.'},
      mercurio: {pousa: true, pouso: 'Pousamos em Mercúrio! O céu é preto, e o Sol parece enorme daqui.', extra: 'Em Mercúrio não tem ar nem vento. O chão é cheio de buracos, que se chamam crateras.'},
      venus: {pousa: true, pouso: 'Chegamos em Vênus! As nuvens são amarelas e bem grossas, e faz um calorão.', extra: 'Vênus é tão quente que a nossa nave precisa de um escudo especial. E lá tem muitos vulcões!'},
      terra: {pousa: true, pouso: 'Voltamos pra Terra, a nossa casa! Tem céu azul, ar pra respirar, mar e plantas.', extra: 'A Terra é o único lugar que a gente conhece onde tem vida. Por isso a gente cuida muito bem dela!'},
      lua: {pousa: true, pouso: 'Pousamos na Lua! O céu é preto, e lá em cima dá pra ver a Terra.', extra: 'Na Lua a gente fica levinho e pula bem alto!'},
      marte: {pousa: true, pouso: 'Pousamos em Marte, o planeta vermelho! O chão e o céu têm uma poeira avermelhada.', extra: 'Em Marte tem o maior vulcão de todos os planetas. E às vezes tem tempestade de poeira!'},
      jupiter: {pousa: false, pouso: 'Júpiter é feito de gás, não dá pra pousar! Vamos flutuar no meio das nuvens listradas.', extra: 'Aquela mancha vermelha é uma tempestade gigante, maior que a Terra inteira!'},
      saturno: {pousa: false, pouso: 'Saturno também é feito de gás! Vamos flutuar aqui pertinho dos anéis.', extra: 'Os anéis de Saturno são feitos de pedacinhos de gelo e de pedra.'},
      urano: {pousa: false, pouso: 'Chegamos em Urano! Ele é de gás e de gelo, todo azul-clarinho e muito frio.', extra: 'Urano gira deitado, de lado, como uma bola rolando!'},
      netuno: {pousa: false, pouso: 'Chegamos em Netuno, lá longe do Sol! Aqui venta muito e faz um frio enorme.', extra: 'Netuno tem os ventos mais fortes de todos os planetas. Segura o capacete, Pavãonildo!'}
    }
  };
  /* Missão Espacial (minigame de pilotar a nave desviando de obstáculos) */
  const MISSAO = {
    instrucao: 'Use as setas pra levar a nave pra cima, pra baixo e pros lados, desviando dos obstáculos!',
    alerta: {direita: 'Samarina, um asteroide à frente! Vamos para a direita!', esquerda: 'Samarina, um asteroide à frente! Vamos para a esquerda!', cima: 'Samarina, um asteroide à frente! Vamos pra cima!', baixo: 'Samarina, um asteroide à frente! Vamos pra baixo!'},
    cometa: 'Olha, um cometa com a cauda brilhando! Desvia dele, comandante!',
    bem: 'Muito bem, comandante!',
    escudo: 'Ops! O escudo protegeu a gente. Vamos continuar!',
    cumprida: 'Missão cumprida! Ganhamos uma pena espacial e um distintivo de exploradora!',
    certo: 'Isso! Você é uma exploradora de verdade!',
    destino: {}, chegando: {}, pergunta: {}
  };
  for (const id of ['mercurio','venus','terra','marte','jupiter','saturno','urano','netuno']) {
    const n = CEU[id].nome;
    MISSAO.destino[id] = `Nosso destino é ${n}! Prepara, comandante!`;
    MISSAO.chegando[id] = `Olha, estamos chegando ${n.startsWith('a ') ? 'na ' + n.slice(2) : 'em ' + n}!`;
    MISSAO.pergunta[id] = `Agora me ensina, comandante: qual desses é ${n}?`;
  }
  const PLANETAS = ['mercurio','venus','terra','marte','jupiter','saturno','urano','netuno'];
  const PALAVRAS = [
    {id: 'lua', pt: 'Lua', en: 'Moon', art: 'a'}, {id: 'sol', pt: 'Sol', en: 'Sun', art: 'o'}, {id: 'estrela', pt: 'Estrela', en: 'Star', art: 'a'},
    {id: 'terra', pt: 'Terra', en: 'Earth', art: 'a'}, {id: 'saturno', pt: 'Planeta', en: 'Planet', art: 'o'}, {id: 'foguete', pt: 'Foguete', en: 'Rocket', art: 'o'},
    {id: 'pavao', pt: 'Pavão', en: 'Peacock', art: 'o'}, {id: 'flor', pt: 'Flor', en: 'Flower', art: 'a'}, {id: 'maca', pt: 'Maçã', en: 'Apple', art: 'a'}
  ];
  const CORES = [
    {hex: '#B58BE8', pt: 'lilás', en: 'purple'}, {hex: '#2F6BE0', pt: 'azul', en: 'blue'}, {hex: '#2DB36F', pt: 'verde', en: 'green'},
    {hex: '#F7CF55', pt: 'amarelo', en: 'yellow'}, {hex: '#E5484D', pt: 'vermelho', en: 'red'}, {hex: '#F49AC1', pt: 'rosa', en: 'pink'}
  ];
  const sorte = a => a[Math.floor(Math.random() * a.length)];
  const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const outros = (lista, certo, n) => mistura(lista.filter(x => x !== certo)).slice(0, n);
  const PT = 'pt-BR', EN = 'en-US';
  const figOp = id => ({html: FIG[id](), fala: CEU[id] ? CEU[id].so : '', lang: PT});
  const numOp = (n, en) => ({html: `<span class="num">${n}</span>`, fala: en ? NUM_EN[n] : NUM_PT[n], lang: en ? EN : PT, val: n});
  const monta = (certa, erradas) => { const ops = mistura([certa, ...erradas]); return {opcoes: ops, certa: ops.indexOf(certa)}; };

  /* Comparar números de verdade: qual é o maior / o menor (valores próximos para pensar) */
  function comparar(min, max, n, dif) {
    const base = min + Math.floor(Math.random() * (max - min - dif + 1));
    const vals = mistura(Array.from({length: dif + 1}, (_, i) => base + i)).slice(0, n);
    const maior = Math.random() < 0.6;
    const alvo = maior ? Math.max(...vals) : Math.min(...vals);
    const ops = vals.map(v => numOp(v));
    return {opcoes: ops, certa: vals.indexOf(alvo), pergunta: [[maior ? 'Qual número é o maior?' : 'Qual número é o menor?', PT]],
      certo: [[maior ? 'Isso! Esse é o maior número!' : 'Isso! Esse é o menor número!', PT], [NUM_PT[alvo], PT]]};
  }
  /* Perguntas: o Pavãonildo pergunta e a Samarina ensina.
     pergunta/certo: lista de [texto, idioma]. */
  const GERA = {
    astro(n) {
      if (n === 1) {
        const id = sorte(['sol','lua','estrela','terra']);
        return {...monta(figOp(id), outros(['sol','lua','estrela','terra'], id, 2).map(figOp)), livro: id,
          pergunta: [[`Samarina, me ensina: qual é ${CEU[id].nome}?`, PT]], certo: [[`Obrigado, Samarina! Agora eu sei qual é ${CEU[id].nome}!`, PT]]};
      }
      if (n === 2) {
        const id = sorte(PLANETAS);
        const pista = {mercurio: 'o pequenininho, mais perto do Sol', venus: 'o mais quente', terra: 'onde a gente mora', marte: 'o vermelho', jupiter: 'o maior de todos', saturno: 'o dos anéis', urano: 'o que gira deitado', netuno: 'o mais longe do Sol'}[id];
        return {...monta(figOp(id), outros(PLANETAS, id, 2).map(figOp)), livro: id,
          pergunta: [[`Me ensina: qual é ${CEU[id].nome}, ${pista}?`, PT]], certo: [[`Uau! ${CEU[id].nome} é ${pista}. Aprendi com você!`, PT]]};
      }
      if (n === 3) return sorte([
        () => ({...monta(numOp(8), [numOp(5), numOp(10)]), livro: 'sistema', pergunta: [['Quantos planetas tem o nosso sistema solar?', PT]], certo: [['Oito planetas! Você sabe muito!', PT]]}),
        () => ({...monta(figOp('mercurio'), [figOp('marte'), figOp('netuno')]), livro: 'mercurio', pergunta: [['Qual planeta fica mais perto do Sol?', PT]], certo: [['Mercúrio! O pequenininho, pertinho do Sol.', PT]]}),
        () => ({...monta(figOp('jupiter'), [figOp('terra'), figOp('marte')]), livro: 'jupiter', pergunta: [['Qual é o maior planeta de todos?', PT]], certo: [['Júpiter! Ele é enorme!', PT]]}),
        () => ({...monta(figOp('marte'), [figOp('netuno'), figOp('urano')]), livro: 'marte', pergunta: [['Qual é o planeta vermelho?', PT]], certo: [['Marte, o planeta vermelho!', PT]]}),
        () => ({...monta(figOp('terra'), [figOp('marte'), figOp('sol')]), livro: 'lua', pergunta: [['A Lua dá voltas em volta de quem?', PT]], certo: [['Da Terra! A Lua é a amiga da Terra.', PT]]}),
        () => ({...monta({html: FIG.sim(), fala: 'Sim', lang: PT}, [{html: FIG.nao(), fala: 'Não', lang: PT}]), livro: 'sol', pergunta: [['O Sol é uma estrela?', PT]], certo: [['Sim! O Sol é uma estrela, a mais pertinho de nós!', PT]]})
      ])();
      return sorte([
        () => ({...monta({html: FIG.cheia(), fala: 'Lua cheia', lang: PT}, [{html: FIG.nova(), fala: 'Lua nova', lang: PT}, {html: FIG.crescente(), fala: 'Lua crescente', lang: PT}]), livro: 'fases', pergunta: [['Qual é a Lua cheia, bem redondinha?', PT]], certo: [['A Lua cheia! Redondinha e brilhante.', PT]]}),
        () => ({...monta({html: FIG.crescente(), fala: 'Lua crescente', lang: PT}, [{html: FIG.cheia(), fala: 'Lua cheia', lang: PT}, {html: FIG.nova(), fala: 'Lua nova', lang: PT}]), livro: 'fases', pergunta: [['Qual é a Lua crescente, que parece um sorriso?', PT]], certo: [['A Lua crescente! Ela vai ficando maior a cada noite.', PT]]}),
        () => ({...monta(figOp('marte'), [figOp('venus'), figOp('jupiter')]), livro: 'marte', pergunta: [['Qual planeta vem logo depois da Terra?', PT]], certo: [['Marte! Depois da Terra vem Marte.', PT]]}),
        () => ({...monta(figOp('netuno'), [figOp('mercurio'), figOp('terra')]), livro: 'netuno', pergunta: [['Qual planeta fica mais longe do Sol?', PT]], certo: [['Netuno! Lá longe, bem gelado.', PT]]}),
        () => ({...monta(figOp('sol'), [figOp('terra'), figOp('lua')]), livro: 'antigos', pergunta: [['Quem fica no meio do sistema solar?', PT]], certo: [['O Sol! Os antigos achavam que era a Terra, mas hoje a gente sabe que é o Sol.', PT]]}),
        () => ({...monta({html: FIG.sol(), fala: 'O dia', lang: PT}, [{html: FIG.nova(), fala: 'Outra noite', lang: PT}]), livro: 'ciclos', pergunta: [['Depois da noite, o que vem?', PT]], certo: [['O dia! No céu tudo se repete em ciclos.', PT]]}),
        () => ({...monta({html: FIG.setaBaixo(), fala: 'Pro chão', lang: PT}, [{html: FIG.setaCima(), fala: 'Pro céu', lang: PT}]), livro: 'gravidade', pergunta: [['Se eu soltar uma maçã, ela vai pro chão ou pro céu?', PT]], certo: [['Pro chão! É a gravidade puxando a maçã.', PT]]}),
        () => ({...monta({html: FIG.velocidade(), fala: 'A luz', lang: PT}, [{html: FIG.foguete(), fala: 'O foguete', lang: PT}, {html: FIG.pavao(), fala: 'O Pavãonildo', lang: PT}]), livro: 'velocidade', pergunta: [['Quem é o mais rápido de todos?', PT]], certo: [['A luz! Nada é mais rápido que a luz.', PT]]}),
        () => ({...monta({html: FIG.galaxia(), fala: 'Via Láctea', lang: PT}, [figOp('lua'), figOp('saturno')]), livro: 'galaxia', pergunta: [['Qual é a nossa galáxia, a cidade de estrelas?', PT]], certo: [['A Via Láctea! É lá que a gente mora.', PT]]}),
        () => ({...monta({html: FIG.balao(), fala: 'Crescendo', lang: PT}, [{html: FIG.balaoPequeno(), fala: 'Ficando menor', lang: PT}]), livro: 'universo', pergunta: [['O universo está crescendo ou ficando menor?', PT]], certo: [['Crescendo! Como um balão que a gente enche.', PT]]}),
        () => ({...monta({html: FIG.noz(), fala: 'Pequenininho', lang: PT}, [{html: FIG.galaxia(), fala: 'Gigante', lang: PT}]), livro: 'bigbang', pergunta: [['Bem no começo de tudo, o universo era pequenininho ou gigante?', PT]], certo: [['Pequenininho! Menor que uma noz. Depois ele cresceu.', PT]]}),
        () => ({...monta({html: FIG.buraco(), fala: 'Buraco negro', lang: PT}, [figOp('sol'), figOp('lua')]), livro: 'buraco', pergunta: [['Qual desses é um buraco negro?', PT]], certo: [['Esse! O buraco negro puxa tão forte que nem a luz escapa.', PT]]}),
        () => ({...monta(figOp('sol'), [figOp('terra'), figOp('estrela')]), livro: 'luz', pergunta: [['Quem ilumina a Lua de noite?', PT]], certo: [['O Sol! A Lua brilha porque o Sol ilumina ela.', PT]]})
      ])();
    },
    mat(n) {
      if (n === 1) { const k = novoNumero('penas', 1, 20); return {...monta(numOp(k), vizinhos(k, 1, 20, 2).map(x => numOp(x))), mostra: grupo(k), pergunta: [['Quantas penas tem aqui? Me ensina a contar!', PT]], certo: [[`${Cap(FEM(k))} ${k > 1 ? 'penas' : 'pena'}! Você conta muito bem!`, PT]]}; }
      if (n === 2) {
        if (Math.random() < .5) { const k = novoNumero('estrelas', 4, 20); return {...monta(numOp(k), vizinhos(k, 4, 20, 2).map(x => numOp(x))), mostra: grupo(k, estrelinha), pergunta: [['Quantas estrelinhas tem no céu?', PT]], certo: [[`${Cap(NUM_PT[k])} estrelinhas!`, PT]]}; }
        return comparar(1, 10, 2, 3);
      }
      if (n === 3) { const a = 1 + Math.floor(Math.random() * 4), b = 1 + Math.floor(Math.random() * 4), s = a + b; return {...monta(numOp(s), outros([2,3,4,5,6,7,8], s, 2).map(x => numOp(x))), mostra: `<div class="conta">${grupo(a)}<b>+</b>${grupo(b)}</div>`, pergunta: [[`Eu tinha ${FEM(a)} ${a > 1 ? 'penas' : 'pena'} e ganhei mais ${FEM(b)}. Com quantas eu fiquei?`, PT]], certo: [[`${Cap(NUM_PT[a])} mais ${NUM_PT[b]} é ${NUM_PT[s]}! Que esperta!`, PT]]}; }
      return sorte([
        () => comparar(8, 20, 3, 4),
        () => { const a = 4 + Math.floor(Math.random() * 4), b = 1 + Math.floor(Math.random() * 3), s = a - b; return {...monta(numOp(s), outros([1,2,3,4,5,6], s, 2).map(x => numOp(x))), mostra: grupo(a, estrelinha), pergunta: [[`Tinha ${FEM(a)} estrelinhas e ${FEM(b)} ${b > 1 ? 'foram dormir' : 'foi dormir'}. Quantas ficaram?`, PT]], certo: [[`${s > 1 ? 'Ficaram' : 'Ficou'} ${FEM(s)}! Você sabe tirar!`, PT]]}; },
        () => { const k = 11 + Math.floor(Math.random() * 10); return {...monta(numOp(k), outros([11,12,13,14,15,16,17,18,19,20], k, 2).map(x => numOp(x))), pergunta: [[`Me mostra o número ${NUM_PT[k]}!`, PT]], certo: [[`Esse é o ${NUM_PT[k]}! Agora eu sei contar até vinte!`, PT]]}; },
        () => { const [c1, c2] = mistura(CORES).slice(0, 2); const c3 = sorte(CORES.filter(c => c !== c1 && c !== c2)); return {...monta({html: cor(c2.hex), fala: c2.pt, lang: PT}, [{html: cor(c1.hex), fala: c1.pt, lang: PT}, {html: cor(c3.hex), fala: c3.pt, lang: PT}]), mostra: `<div class="conta">${[c1, c2, c1, c2, c1].map(c => `<svg width="56" height="56" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${c.hex}"/></svg>`).join('')}<b>?</b></div>`, pergunta: [['Qual cor vem agora na fileira?', PT]], certo: [['Isso! Você descobriu o padrão!', PT]]}; }
      ])();
    },
    idio(n) {
      const w = sorte(PALAVRAS);
      const op = x => ({html: FIG[x.id](), fala: x.pt, lang: PT});
      if (n === 1) return {...monta(op(w), outros(PALAVRAS, w, 2).map(op)), pergunta: [[`Me mostra: cadê ${w.art} ${w.pt}?`, PT]], certo: [[`Isso! ${w.pt}! Em inglês, a gente fala:`, PT], [w.en, EN]]};
      const ope = x => ({html: FIG[x.id](), fala: x.en, lang: EN});
      if (n === 2) return {...monta(ope(w), outros(PALAVRAS, w, 2).map(ope)), pergunta: [['Agora em inglês!', PT], [`Show me the ${w.en}!`, EN]], certo: [[`Yes! ${w.en}!`, EN], [`Em português é ${w.pt}.`, PT]]};
      if (n === 3) { const x = outros(PALAVRAS, w, 1)[0]; return {...monta({html: `<span class="pal">${w.en}</span>`, fala: w.en, lang: EN}, [{html: `<span class="pal">${x.en}</span>`, fala: x.en, lang: EN}]), lerOpcoes: true, mostra: `<div class="ceu" style="width:220px;margin:auto">${FIG[w.id]()}</div>`, pergunta: [[`Como se diz ${w.pt} em inglês? Escuta:`, PT]], certo: [[w.en, EN], [`${w.pt} em inglês é`, PT], [w.en, EN]]}; }
      const c = sorte(CORES);
      if (Math.random() < .5) return {...monta({html: cor(c.hex), fala: c.en, lang: EN}, outros(CORES, c, 2).map(x => ({html: cor(x.hex), fala: x.en, lang: EN}))), pergunta: [['Agora as cores em inglês!', PT], [`Where is ${c.en}?`, EN]], certo: [[`Yes! ${Cap(c.en)}!`, EN], [`Em português é ${c.pt}.`, PT]]};
      const x = outros(CORES, c, 1)[0];
      return {...monta({html: `<span class="pal">${Cap(c.en)}</span>`, fala: Cap(c.en), lang: EN}, [{html: `<span class="pal">${Cap(x.en)}</span>`, fala: Cap(x.en), lang: EN}]), lerOpcoes: true, mostra: `<div style="max-width:200px;margin:auto">${cor(c.hex)}</div>`, pergunta: [['Que cor é essa em inglês? Escuta:', PT]], certo: [[Cap(c.en), EN], [`Em português é ${c.pt}.`, PT]]};
    }
  };

  const chegamos = id => { const n = CEU[id].nome; return `Chegamos ${n.startsWith('a ') ? 'na ' + n.slice(2) : n.startsWith('o ') ? 'no ' + n.slice(2) : 'em ' + n}! Uhuu!`; };
  /* Mini-jogos */
  const JOGO = {
    astro: {nome: 'Foguete espacial', intro: 'Vamos jogar Foguete espacial! Eu falo um lugar do céu e você leva o foguete até lá!',
      rodada(n) {
        const pool = n === 1 ? ['sol','lua','terra','estrela'] : n === 2 ? ['terra','marte','jupiter','saturno','lua'] : PLANETAS.concat(['sol','lua']);
        const alvo = sorte(pool); const ops = mistura([alvo, ...outros(pool, alvo, n === 1 ? 2 : 3)]);
        return {alvo, ops, pedido: [[`Leva o foguete até ${CEU[alvo].nome}!`, PT]], certo: [[chegamos(alvo), PT]]};
      }},
    mat: {nome: 'Chuva de penas', intro: 'Vamos jogar Chuva de penas! Pega só a quantidade de penas que eu pedir!',
      rodada(n) {
        const max = [5, 8, 10, 10][n - 1]; const k = 1 + Math.floor(Math.random() * max);
        const dourada = n >= 3 && Math.random() < .6;
        return {alvo: k, dourada, pedido: [[`Pega ${FEM(k)} ${k > 1 ? 'penas' : 'pena'}${dourada ? (k > 1 ? ' douradas' : ' dourada') : ''}!`, PT]], certo: [[`${Cap(FEM(k))}! Você pegou ${FEM(k)} ${k > 1 ? 'penas' : 'pena'}!`, PT]]};
      }},
    idio: {nome: 'Bolhas mágicas', intro: 'Vamos jogar Bolhas mágicas! Escuta a palavra e estoura a bolha certa!',
      rodada(n) {
        if (n === 4) { const c = sorte(CORES); return {cor: true, alvo: c, ops: mistura([c, ...outros(CORES, c, 3)]), pedido: [[`Pop the ${c.en} bubble!`, EN]], certo: [[`${Cap(c.en)}!`, EN], [`Em português é ${c.pt}.`, PT]]}; }
        const w = sorte(PALAVRAS); const ops = mistura([w, ...outros(PALAVRAS, w, 3)]);
        return {alvo: w, ops, pedido: n === 1 ? [[`Estoura a bolha ${w.art === 'a' ? 'da' : 'do'} ${w.pt}!`, PT]] : [[`Pop the ${w.en}!`, EN]], certo: n === 1 ? [[`Isso! ${w.pt}! Em inglês, a gente fala:`, PT], [w.en, EN]] : [[`${w.en}!`, EN], [`Em português é ${w.pt}.`, PT]]};
      }}
  };

  /* Falas fixas */
  const F = {
    oi: 'Oi, Samarina! Você quer me ensinar alguma coisa hoje?',
    continua: 'Que bom que você voltou! Vamos continuar a missão de onde a gente parou.',
    missao: 'Missão de hoje! Você vai me ensinar sobre o céu, os números e as palavras. E vamos jogar também! Vamos lá, Samarina!',
    livro: 'Vamos abrir o Livro Mágico!',
    tenta: 'Hmm, acho que não é esse. Vamos tentar de novo?',
    dica: 'Hmm, olha esse aqui brilhando. Será que é ele?',
    chute: 'Hmm... eu acho que é esse aqui! Acertei?',
    errei: 'Ops! Eu errei! Então me mostra, Samarina: qual é o certo?',
    calma: 'Hmm, vamos olhar com calma... acho que é esse que está brilhando!',
    festaPena: 'Obrigado, Samarina! Olha a minha cauda: ganhei uma pena nova com tudo que você me ensinou!',
    festaPenas: 'Obrigado, Samarina! Olha a minha cauda: ganhei penas novas com tudo que você me ensinou!',
    festa: 'Obrigado, Samarina! Eu aprendi muito com você hoje!',
    conversaOi: 'Oi, Samarina! Me pergunta qualquer coisa, ou me ensina algo!',
    teste: 'Oi, Samarina! Eu sou o Pavãonildo!',
    essaNaoDourada: 'Ops, essa pena não é dourada!',
    jaChega: 'Opa, já chega! Vamos contar de novo?',
    ufa: 'Ufa, cansei de tanto falar! Vamos conversar daqui a pouquinho?',
    semPensar: 'Hmm, não consegui pensar agora. Vamos brincar no jardim?',
    jogoFim: 'Que jogo legal! Você é muito boa nisso!',
    arrasta: 'Você pode arrastar o foguete com o dedo, ou tocar no planeta!',
    viagemIntro: 'Viagem pelos planetas! Vamos visitar todos, um por um, saindo do Sol!',
    viagemFim: 'Visitamos todos os planetas! Que viagem incrível, Samarina!',
    arrastaPav: 'Você pode levar o Pavãonildo com o dedo até a resposta, ou tocar nela!',
    arrastaBolha: 'Leva o Pavãonildo até a bolha certa, ou toca nela!',
    arrastaPena: 'Você pode arrastar a pena até a cesta, ou tocar nela!',
    vamos: 'Vamos para',
    ops: 'Ops! Esse é',
    acerto: ['Isso!', 'Muito bem!', 'Uhuu!', 'Acertou!']
  };
  const AMB = {
    astro: {nome: 'Observatório espacial', ola: 'Bem-vinda ao observatório! Hoje você vai me ensinar sobre o céu.'},
    mat: {nome: 'Jardim da matemática', ola: 'Oba, jardim da matemática! Eu sempre me confundo com os números. Me ajuda?'},
    idio: {nome: 'Jardim dos idiomas', ola: 'Jardim dos idiomas! Me ensina a falar em português e em inglês?'}
  };

  W.CONTEUDO = {nomeAstro, ehPlaneta, SAM, ET, chegamos, MISSAO, LICOES, FIG_LICAO, EXPED, FIG, cor, pena, estrelinha, grupo, NUM_PT, NUM_EN, CEU, PLANETAS, PALAVRAS, CORES, sorte, mistura, outros, GERA, JOGO, F, AMB, PT, EN, Cap};
})(typeof window !== 'undefined' ? window : globalThis);
