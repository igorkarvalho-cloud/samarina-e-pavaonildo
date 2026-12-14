# Samarina e Pavãonildo — O Mundo Encantado da Samarina

App educativo para crianças de 4 a 6 anos, feito para a minha filha Samarina. Nele quem aprende é o Pavãonildo, um pavão curioso e atrapalhado. A Samarina ensina e, ensinando, aprende junto.

**Abrir o app:** https://igorkarvalho-cloud.github.io/samarina-e-pavaonildo/

## O que tem no app

- **Missão de hoje**: uma sequência curta de perguntas e jogos por dia, com progresso salvo para continuar depois.
- **Três mundos**: Observatório (astronomia), Jardim da matemática e Palavras em inglês. Antes de perguntar qualquer coisa, o "Livro Mágico" ensina.
- **Expedição espacial**: o Sistema Solar em 3D. A criança pilota a nave com o dedo, gira os planetas, voa pela atmosfera de cada astro e pousa onde dá para pousar.
- **Missão espacial (minigame)**: 8 missões de Mercúrio a Netuno, desviando de asteroides, cometas e meteoroides. Tem câmera de 1ª e 3ª pessoa e dificuldade que se adapta. Não existe tela de derrota.
- **Pavãonildo animado**: dança, comemora quando ela acerta e fica "estressado" (asas na cabeça puxando o topete) quando ela erra.
- **Voz do Pavãonildo**: as falas são gravadas com voz de personagem infantil e funcionam sem internet depois de carregadas.

## Como foi feito

- HTML, CSS e JavaScript puros, sem framework.
- [Three.js](https://threejs.org/) para o 3D da Expedição e da Missão espacial.
- Interface pensada a partir da disciplina **Design para Dispositivos Móveis** (Uninter): consistência, Gestalt, heurísticas de Nielsen, botões grandes e contraste.
- Conteúdo de astronomia inspirado em *O Universo numa Casca de Noz* (Stephen Hawking), recontado com palavras de criança.
- Vozes geradas com XTTS v2 e conferidas automaticamente com Whisper.

## Estrutura

```
index.html        app principal (telas, jogos, Pavãonildo animado)
js/conteudo.js    perguntas, lições do Livro Mágico e falas
js/expedicao.js   Expedição espacial (3D)
js/missao.js      minigame Missão espacial (3D)
js/mundos.js      o mundo em volta da nave em cada pouso (rio, mar, bichos, vulcões, nuvens, anéis...)
audio/            falas gravadas, em pacotes
img/              personagens, astros e texturas
```

## Créditos

- Texturas dos planetas: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0), baseadas em dados da NASA.
- Texturas da Terra (nuvens, relevo, brilho) e Lua: exemplos do [three.js](https://github.com/mrdoob/three.js) (MIT).
- Personagens: imagens criadas para este projeto. Uso pessoal: as imagens da Samarina e do Pavãonildo não podem ser reutilizadas.

Feito por **Igor Oliveira de Carvalho**, estudante de Engenharia de Software (Uninter).

## Segurança

- O app não tem login, anúncios, compras nem servidor próprio: é só uma página estática.
- Na versão do GitHub Pages, uma política de segurança (CSP) só deixa o app carregar os próprios arquivos e bloqueia conexões com outros sites. O app também não abre dentro de outros sites.
- O progresso salvo no aparelho é conferido antes de ser usado (só números, textos curtos e campos conhecidos).
- O Three.js é a cópia oficial da versão r160 publicada no npm.
