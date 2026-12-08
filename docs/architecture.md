# Arquitetura do código

Mapa dos módulos em `src/`, do fluxo de inicialização e das regras que cada um respeita. Para medidas e pivôs, consulte o [contrato geométrico](3d-contract.md); para o roteiro das etapas, o [guia incremental](step-by-step.md).

## Princípios

- **Um módulo, uma responsabilidade.** Cada arquivo exporta funções `create*`/`bind*` e não guarda estado global; `main.js` apenas compõe as peças.
- **Fonte única de medidas.** Toda geometria deriva de `config/dimensions.js`; não repetir números do contrato em outros arquivos.
- **Estado separado da animação.** `BookStateMachine` decide se uma ação é permitida; `BookController` só anima a ação aceita.
- **Renderização sob demanda.** Não há loop contínuo: renderiza-se durante animações, após resize, ao carregar texturas/GLB e ao restaurar o contexto WebGL.
- **Fallback sempre funcional.** O livro procedural é criado primeiro; o GLB substitui só peças rígidas, e só depois de validado.

## Módulos

| Caminho | Responsabilidade |
| --- | --- |
| `main.js` | Composição: cria cena, viewport, folhas, estado, controlador, controles e entrada; trata perda/restauração de contexto WebGL e `pagehide`. |
| `config/dimensions.js` | `dimensions` (contrato), `layout` (derivados), `contacts`, proporções de `handProxy` e `motion` (ângulos e durações). |
| `core/Scene.js` | Cena, fundo bege, luzes e livro procedural. |
| `core/Camera.js` | Câmera fixa; FOV ajustado para manter o enquadramento horizontal em telas estreitas. |
| `core/Renderer.js` | `WebGLRenderer` sRGB; DPR limitado a 2. |
| `core/Viewport.js` | `render()` (redimensiona o buffer só quando tamanho/DPR mudam) e `requestRender()` (agrupa notificações de resize em um quadro). |
| `data/*.json` | Conteúdo: obras, poesias e páginas (frente/verso). Exemplos marcados como fictícios. |
| `data/portfolio.js` | Valida o conteúdo (ids únicos, tipos `artwork`/`poem`/`blank`, referências, limite de folhas) e resolve cada lado da página. |
| `objects/Book.js` | Livro procedural (fallback) com os nomes e pivôs do contrato. |
| `objects/AlbumLoader.js` | Carrega `models/album.glb`, valida o contrato e troca BackCover, BindingStrip, FrontCover e parafusos. |
| `objects/Materials.js` | Carrega mapas PBR licenciados, cria materiais fallback e aplica materiais compartilhados por nome às peças procedurais e do GLB. |
| `objects/Hand.js` | Mão provisória separada do livro, montada com primitivas e posicionada pelo ponto das pontas dos dedos. |
| `objects/PageLeaves.js` | Cria um `PagePivot_*` por folha, reduz o `PageStack`, aplica texturas; `reset()` e `disposeTextures()`. |
| `objects/PageTexture.js` | `CanvasTexture` de cada face (título, imagem, metadados, texto); verso girado 180° em UV. |
| `animations/PageDeformation.js` | Geometria subdividida da folha e curvatura circular que preserva comprimento e UV. |
| `animations/leafLayout.js` | Ângulo de repouso de cada folha virada (decrescente, abaixo da capa). |
| `animations/tween.js` | Interpolação por `requestAnimationFrame` com smoothstep, cancelamento e duração zero para `prefers-reduced-motion`. |
| `state/BookStateMachine.js` | Estados `closed → opening → open ⇄ turning → closing → closed`, `pageIndex`, limites e disponibilidade do contexto. Puro (sem DOM/Three.js). |
| `controllers/BookController.js` | `toggle()`, `turn(±1)` e `reset()`: anima capa e folhas conforme o estado aceito. |
| `controllers/HandController.js` | Entrada, toque, acompanhamento do contato móvel da capa e saída; não inicia transições do livro. |
| `ui/Controls.js` | Botão abrir/fechar, Voltar/Avançar e contador (`aria-live`, `aria-expanded`). |
| `interaction/Input.js` | Clique no livro (raycast) e teclado (`←`, `→`, `Esc`). |
| `styles/main.css` | Palco em tela cheia e estilos dos controles. |

## Ciclo de vida

```text
main.js
 ├─ createCatalog(json)                → erro de dados ⇒ mensagem "indisponível"
 ├─ createScene / Camera / Renderer / Viewport
 ├─ createPageLeaves(book, content)    → texturas; imagens assíncronas ⇒ requestRender
 ├─ createHand + createHandController + createBookState + createBookController + createControls + bindInput
 ├─ viewport.render(); esconde "Portfólio em preparação"
 ├─ Materials.applyTo(book) / loadMaps() → fallback imediato; mapas carregados ⇒ requestRender
 ├─ abrir/fechar → mão aproxima e toca → BookController anima a capa com estado ocupado → mão sai → estado final
 ├─ integrateAlbum(book)               → sucesso ⇒ reaplica materiais e requestRender; falha ⇒ console.warn, fallback mantido
 ├─ webglcontextlost                   → para render, controller.reset(), bloqueia entrada, mostra aviso
 ├─ webglcontextrestored               → reativa render e entrada
 └─ pagehide (não persistido)          → para render, remove observadores, descarta texturas, materiais e primitivas da mão
```

## Máquina de estados

| Estado | Ações aceitas |
| --- | --- |
| `closed` | abrir (botão, clique no livro) |
| `opening` / `closing` / `turning` | nenhuma (cliques e teclas ignorados) |
| `open` | avançar/voltar dentro de `0…N`; fechar somente com `pageIndex = 0` (botão ou `Esc`) |

Com o contexto WebGL indisponível, nenhuma ação é aceita até a restauração.

## Testes

`npm test` executa `node --test` em `tests/`, sem dependências extras: máquina de estados, trajetória e sequência da mão, materiais, ângulos das folhas, validação de conteúdo, curvatura (pose de repouso, dobradiça fixa, comprimento de arco) e temporização do tween. O deploy roda os testes antes do build.

## Como estender

- **Nova obra/poesia:** adicionar ao JSON correspondente e referenciar em `pages.json`; `npm test` valida as referências.
- **Nova medida:** alterar `config/dimensions.js` e o [contrato](3d-contract.md) juntos; o GLB precisa ser regenerado se peças rígidas mudarem.
- **Nova animação (ex.: mão, etapas 14–16):** criar um módulo em `animations/` ou `controllers/` que use `tween` e respeite o estado; não disparar animações a partir de outros objetos 3D.


### Etapa 16 — integração experimental

`HandLoader.js` carrega os quatro clipes com AnimationMixer; `SequenceController.js` coordena fases canceláveis do folheamento. Para teste local não comercial, extraia `hand.glb` do artefato para `public/models/`, execute `npm run dev` e acrescente `?realHand=1` à URL local. O modelo restrito não é recuperado pelo deploy. Testes de integração, alinhamento anatômico e aceite visual pendentes.


**Validação técnica da etapa 16 (08/12/2026):** [workflow 48181336706](https://github.com/lianeheidemann/my_portfolio/actions/runs/48181336706) concluído com sucesso: npm ci, testes, build, recuperação dos dois GLBs, Playwright e upload das capturas. [Artefato de revisão visual](https://github.com/lianeheidemann/my_portfolio/actions/runs/48181336706/artifacts/16225784292). Aceite visual da autora e autorização de publicação ainda pendentes; nenhuma publicação realizada.


Revisão visual da etapa 16: capturas anteriores rejeitadas por orientação e contato inadequados. Corrigida experimentalmente a base anatômica, a âncora da malha e a tangente da folha. Novo aceite visual necessário; rig e articulações ainda não validados anatomicamente.
