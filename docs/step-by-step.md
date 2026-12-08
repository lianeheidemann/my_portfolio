# Guia incremental — Portfólio 3D (Three.js + Blender)

> Repositório: `lianeheidemann/my_portfolio`  
> Objetivo: site responsivo em fundo bege com portfólio realista de linho natural. Ao clicar, uma mão realista abre a capa; depois, cada clique vira uma folha com desenhos ou poesias.  
> **Roteiro para implementar com um LLM (Claude ou outro), uma etapa por vez. Nunca peça o projeto inteiro em uma única solicitação.**

## Como usar este guia

1. Copie a [mensagem padrão](#mensagem-padrão-para-cada-etapa) e troque `N` pelo número da etapa.
2. Cole logo abaixo o bloco **Prompt** da etapa. Se a etapa tiver **Entradas necessárias**, anexe os arquivos ou confirme que eles já estão no repositório.
3. Revise a resposta com o [checklist](#checklist-de-revisão-da-resposta-do-llm) antes de aceitar o commit.
4. Faça você mesma o **aceite visual** pelo site publicado ou pelos screenshots. O LLM não pode declará-lo sozinho.

Os diagramas em [`docs/assets/`](assets/) são esquemas conceituais, não modelos executáveis. As imagens em [`assets/readme/`](../assets/readme/) são **referências estéticas**: não use esses arquivos como texturas nem como modelos (licença desconhecida).

## Situação atual

| Etapas | Estado | Onde está no código |
|---|---|---|
| 00–02 | Concluídas | `index.html`, `vite.config.js`, `src/core/` (Scene, Camera, Renderer, Viewport) |
| 03–04 | Concluídas | `docs/3d-contract.md`, `src/config/dimensions.js`, `src/objects/Book.js` |
| 05–06 | Concluídas | `src/state/BookStateMachine.js`, `src/controllers/BookController.js`, `src/ui/Controls.js`, `src/interaction/Input.js` |
| 07–08 | Concluídas | `src/data/` (JSON + `portfolio.js`), `src/objects/PageLeaves.js`, `src/objects/PageTexture.js` |
| 09–10 | Concluídas | `src/animations/PageDeformation.js`, `src/animations/leafLayout.js`, `src/animations/tween.js` |
| 11–12 | Concluídas (aceite visual com o GLB pendente) | `tools/blender/` (create_album, verify_glb), `src/objects/AlbumLoader.js`, workflows |
| **13** | **Concluída (aceite visual pendente)** | `src/objects/Materials.js`, `public/textures/`, `public/LICENSES.md` |
| **14** | **Concluída (aceite visual pendente)** | `src/objects/Hand.js`, `src/controllers/HandController.js`, `contacts`, `handProxy` |
| 15 | Geração técnica concluída; aceite visual informado pela autora; publicação condicionada à licença | `tools/blender/sources/hand/hand_rigged.blend`, `rig_hand.py`, `verify_hand_rig.py` |
| 16–19 | Pendentes | ver abaixo |

Mapa completo dos módulos: [architecture.md](architecture.md). Medidas, eixos e pivôs: [3d-contract.md](3d-contract.md).

## Regras para o LLM

### Escopo
1. Implemente **somente a etapa pedida**. Não antecipe etapas futuras nem “melhore” etapas concluídas.
2. **Etapas concluídas não devem ser reexecutadas.** Os prompts delas ficam no [histórico](#histórico-etapas-0012-concluídas) apenas como referência.
3. Antes de alterar arquivos, leia `docs/architecture.md`, `docs/3d-contract.md` e os arquivos da etapa. Se o prompt contradisser o código atual, **pare e relate o conflito**; não “corrija” o roteiro sozinho.
4. Altere apenas os arquivos listados em **Arquivos** da etapa. Se precisar de outro, justifique na resposta.
5. Em caso de erro, corrija só a causa; não reescreva módulos que funcionam.

### Código
6. `src/main.js` só compõe módulos. Código novo vai para um módulo em `config/`, `core/`, `data/`, `objects/`, `animations/`, `state/`, `controllers/`, `ui/` ou `interaction/`.
7. Medidas e ângulos ficam **somente** em `src/config/dimensions.js` (e no contrato). Não escreva números do álbum em outros arquivos.
8. A máquina de estados (`BookStateMachine`) é a única autoridade sobre o que pode acontecer. Animações novas (mão, materiais, timeline) obedecem ao estado; nunca disparam transições por conta própria.
9. Three.js está fixado em `0.187.0`; importe addons de `three/addons/...`. Não atualize versões nem adicione dependências sem que a etapa exija. Se exigir, use `npm install --save-exact` e versione o `package-lock.json`.
10. Interface em português (pt-BR); preserve `aria-*`, foco e `prefers-reduced-motion` (duração 0).
11. Descarte geometrias, materiais e texturas que deixarem de ser usados; não crie recursos dentro de loops de animação.
12. Caminhos de assets: arquivos em `public/` com caminho relativo, sem `/` inicial, prefixados por `import.meta.env.BASE_URL` no código. O site é servido em `/my_portfolio/`.

### Assets e conteúdo
13. **Não invente** obras, versos, datas, medidas, biografia nem licenças. Os exemplos atuais são marcados `fictional: true`.
14. **Não baixe assets da internet** sem licença verificável. Texturas e modelos vêm da autora ou de fonte CC0 com a licença registrada em `public/LICENSES.md` (fonte, autor, licença, URL).
15. `public/models/` não é versionado (está no `.gitignore`): o GLB é gerado pelo CI. Localmente, o aviso `Album GLB unavailable; procedural fallback retained` no console é esperado sem o GLB.
16. Se uma etapa exigir um arquivo que não existe (textura, modelo, obra), **pare e peça** em vez de criar um substituto.

### Verificação
17. Antes de concluir: `npm test` e `npm run build` precisam passar. Adicione testes `node:test` em `tests/` para toda lógica pura nova (sem novas dependências de teste).
18. Para mudanças visuais, rode `npm run build && npm run preview` e gere screenshots com Playwright (fechado, aberto, após avançar e após voltar) em 900×700 e 390×844. Relate qualquer erro do console.
19. O LLM **não declara aceite visual**: diz “aceite visual pendente” e entrega os screenshots.

### Git e deploy
20. Trabalhe na branch `develop`. Não faça push na `main` sem pedido explícito; o deploy do GitHub Pages roda só a partir da `main`.
21. Commits pequenos: `feat(step-N): …`, `fix(step-N): …`, `test(step-N): …`, `docs(step-N): …`.
22. Atualize na mesma etapa: o roadmap do `README.md`, a tabela [Situação atual](#situação-atual), `docs/architecture.md` (se criar módulos) e `docs/3d-contract.md` (se mudar medidas).
23. Deploys “Cancelled” por pushes seguidos são normais (`concurrency`); verifique apenas o run mais recente.

## Ordem crítica e riscos

| Dependência | Decisão que evita conflitos |
|---|---|
| Navegação ↔ animação | A máquina de estados `closed/opening/open/turning/closing` bloqueia cliques durante transições. Não criar estados paralelos. |
| Livro ↔ mão | Contatos da mão vêm do contrato (`CoverGrip`, `PageGrip`) e devem ir para `config/dimensions.js` antes de animar. |
| Página ↔ obra | Orientação frente/verso e UV já validadas; novos tipos de página exigem `sideTypes`, `PageTexture` e testes. |
| Materiais ↔ fallback | Materiais aplicados por nome em tempo de execução valem para o livro procedural e para o GLB. |
| Curvatura ↔ imagem | Não trocar a geometria das folhas; `bendPage` preserva UV e comprimento. |
| Blender ↔ Three.js | Exportação glTF Y-up padrão; nenhuma conversão extra no loader; verificar com `verify_glb.py`. |
| Animação da mão ↔ clique | Uma única sequência controlada pela aplicação; livro e mão não disparam animações mutuamente. |
| Desktop ↔ celular | Orçamento: texturas ≤ 2048 px, total de texturas ≤ 3 MB, cada GLB ≤ 2 MB, DPR ≤ 2, no máximo uma luz com sombra. |
| Deploy ↔ caminhos | `base: '/my_portfolio/'`; testar com `npm run preview` antes do push. |

## Etapas pendentes

Cada etapa traz **Entradas necessárias** (o que você precisa fornecer), **Arquivos** (o que pode mudar), **Não alterar**, o **Prompt** e o **Aceite**, dividido entre automático (o LLM verifica) e manual (você verifica).

### Etapa 13 — Materiais realistas

![Materiais PBR](assets/07-pbr-materials.svg)

**Depende de:** 12.  
**Entradas necessárias:** texturas de linho, papel e metal (cor; normal e rugosidade opcionais) próprias ou CC0, com a licença. Sem elas, a etapa fica bloqueada.  
**Arquivos:** `public/textures/**`, `public/LICENSES.md`, novo `src/objects/Materials.js`, `src/core/Scene.js` (luz/sombra), `src/main.js` (composição), `src/config/dimensions.js` (repetição de textura, se houver), `tests/`.  
**Não alterar:** pivôs, `BookStateMachine`, `BookController`, `PageDeformation`, `tools/blender/create_album.py`.

**Prompt:**
> Crie `src/objects/Materials.js` com materiais PBR (`MeshStandardMaterial`) de linho bege, papel marfim e metal fosco usando as texturas de `public/textures/`. Aplique os materiais por nome de objeto (BackCover, FrontCover, BindingStrip, PageStack, Screw_*) ao livro procedural e de novo após `integrateAlbum`, para que o fallback e o GLB tenham a mesma aparência. Configure sRGB só nas texturas de cor e anisotropia limitada. Se as texturas falharem, mantenha as cores atuais. Ajuste a iluminação com no máximo uma luz com sombra (mapa ≤ 1024). Registre as licenças em `public/LICENSES.md`.

**Aceite automático:** testes e build passam; nenhuma requisição 404 no preview; tamanho total de `public/textures/` ≤ 3 MB.  
**Aceite manual:** aparência próxima à referência, sem brilho excessivo; abrir, folhear e fechar sem regressão.

### Etapa 14 — Mão provisória e pontos de contato

![Sincronização da mão](assets/08-hand-timeline.svg)

**Depende de:** 03, 12 e 13.  
**Entradas necessárias:** nenhuma.  
**Arquivos:** `src/config/dimensions.js` (`contacts`, proporções de `handProxy` e durações em `motion`), novo `src/objects/Hand.js`, novo `src/controllers/HandController.js`, `src/controllers/BookController.js` (somente pontos de espera), `src/main.js`, `tests/`, `docs/3d-contract.md`, `docs/architecture.md`.

**Não alterar:** sistema de folhas, `PageDeformation`, geometria do livro.

**Prompt:**
> Mova os contatos do contrato (`CoverGrip`, `PageGrip`, aproximação 0.06 m, afastamento 0.08 m) para `contacts` em `src/config/dimensions.js`. Crie uma mão provisória com primitivas simples em `src/objects/Hand.js` (objeto separado do livro). Em `HandController.js`, gere a trajetória entrar → tocar → acompanhar → sair, convertendo o contato local da capa em coordenadas de mundo a cada quadro. O `BookController` aguarda a mão tocar antes de abrir a capa; a máquina de estados continua bloqueando cliques até a mão sair. Com `prefers-reduced-motion`, a mão não aparece. Por enquanto, somente na abertura e no fechamento.

**Aceite automático:** testes da trajetória (pontos inicial e final, sem NaN) e da sequência (cliques rápidos ignorados); build passa.  
**Aceite manual:** a mão não atravessa o livro de forma evidente; abrir e fechar várias vezes não trava.

### Etapa 15 — Blender: mão humana com rig

**Depende de:** 14.  
**Entradas necessárias:** **modelo de mão realista fornecido pela autora**, com licença que permita uso na web e rig de pulso e dedos (ou autorização para usar um modelo CC0 indicado). O LLM não consegue modelar uma mão realista do zero; sem esse arquivo, a etapa fica bloqueada.  
**Arquivos:** `tools/blender/sources/hand/` (modelo-fonte e `LICENSE`), novo `tools/blender/export_hand.py`, novo `tools/blender/verify_hand_glb.py`, workflow de geração (job ou workflow novo, publicando o artefato `hand-blender-glb`), `deploy.yml` (recuperar `hand.glb` como faz com o álbum), `tools/blender/README.md`.  
**Não alterar:** `create_album.py`, `verify_glb.py`, código em `src/`.

**Prompt:**
> A partir do modelo em `tools/blender/sources/hand/`, crie `export_hand.py` para rodar em `blender -b`: escala métrica 1, transformações aplicadas, e clipes nomeados `Hand_Enter`, `Hand_GripCover`, `Hand_TurnPage` e `Hand_Exit`, ajustados ao contrato de escala. Exporte `hand.glb` ≤ 2 MB. Crie `verify_hand_glb.py` (nomes dos clipes, ossos do pulso e escala) e gere o arquivo no CI como artefato, seguindo o padrão do álbum. Não integre ao site nesta etapa.

**Aceite automático:** workflow verde; verificação passa; GLB ≤ 2 MB.  
**Aceite manual:** clipes conferidos no Blender ou num visualizador glTF; dedos alinhados aos contatos.

### Etapa 16 — Sincronização final mão/livro

**Depende de:** 15 e 10.  
**Entradas necessárias:** artefato `hand.glb` da etapa 15.  
**Arquivos:** novo `src/objects/HandLoader.js`, `src/controllers/HandController.js`, novo `src/controllers/SequenceController.js`, `src/controllers/BookController.js`, `src/main.js`, `tests/`, `docs/architecture.md`.  
**Não alterar:** `BookStateMachine` (exceto se um teste provar a necessidade), `PageDeformation`, geometria.

**Prompt:**
> Carregue `hand.glb` com fallback para a mão provisória. Crie `SequenceController.js` como linha do tempo única: entrar → tocar → abrir/folhear → soltar → sair, usando `AnimationMixer` para os clipes e alimentando `bendPage` com o progresso do clipe `Hand_TurnPage`. A máquina de estados continua sendo a autoridade. Perda de contexto WebGL e `controller.reset()` cancelam a sequência. Mantenha avançar e voltar pelos botões e pelo teclado.

**Aceite automático:** testes da sequência (cancelamento, reinício, sem transições simultâneas); build passa.  
**Aceite manual:** as animações não disputam transformações; a mão acompanha a folha.

### Etapa 17 — Conteúdo autoral definitivo
**Depende de:** 08 e 16 (pode ser feita depois da 08 se a autora preferir).  
**Entradas necessárias:** imagens das obras, textos das poesias e metadados confirmados pela autora (título, técnica, ano, dimensões, descrição, texto alternativo); biografia e contatos.  
**Arquivos:** `src/data/*.json`, `public/artworks/**`, `public/LICENSES.md`; se surgir um novo tipo de página (ex.: biografia), também `src/data/portfolio.js` (`sideTypes`), `src/objects/PageTexture.js` e `tests/`.  
**Não alterar:** renderização 3D, animações.

**Prompt:**
> Substitua os exemplos fictícios pelos arquivos e metadados fornecidos, sem completar campos ausentes (use `null`). Imagens em `public/artworks/`, com `imagePath` relativo e sem `/` inicial, longo lado ≤ 2048 px. Remova `fictional` apenas dos itens reais. Inclua `alt` em cada obra. Se precisar de um novo tipo de página, adicione-o a `sideTypes`, `PageTexture` e aos testes.

**Aceite automático:** `npm test` valida todas as referências; nenhuma imagem 404 no preview.  
**Aceite manual:** nenhuma obra fictícia apresentada como real; textos legíveis e sem cortes.

### Etapa 18 — Mobile e acessibilidade

![Mobile e publicação](assets/09-mobile-deploy.svg)

**Depende de:** 17.  
**Já existe:** DPR ≤ 2, mensagem quando WebGL falha, `prefers-reduced-motion` (duração 0), botões HTML com `aria-live` e `aria-expanded`, teclado (`←`, `→`, `Esc`).  
**Arquivos:** novo `src/ui/ReadingMode.js`, `src/interaction/Input.js` (toque/gestos), `src/styles/main.css`, `src/main.js`, `tests/`.  
**Não alterar:** aparência desktop, animações.

**Prompt:**
> Adicione um modo de leitura em HTML (`ReadingMode.js`) com o conteúdo de cada página (título, texto, imagem com `alt`), acessível a leitores de tela e usado também quando WebGL estiver indisponível. Adicione gesto de deslizar no toque para avançar/voltar, respeitando a máquina de estados. Garanta foco visível e alvos de toque ≥ 44 px. Teste em 390×844 e 360×640.

**Aceite automático:** screenshots mobile; testes do gesto (limiar e direção); build passa.  
**Aceite manual:** uso real no celular com desempenho aceitável; navegação completa só pelo teclado.

### Etapa 19 — Revisão final e publicação
**Depende de:** 18.  
**Já existe:** deploy automático no GitHub Pages a partir da `main`, com testes e recuperação do GLB.  
**Arquivos:** `README.md`, `public/LICENSES.md`, `docs/`, correções pontuais com aprovação.

**Prompt:**
> Faça a revisão final sem alterações visuais: confirme que `npm test`, `npm run build` e `npm run preview` passam; liste todos os assets em `public/` com licença; verifique no site publicado (após merge na `main`) que JS, GLBs, texturas e obras carregam sem 404, inclusive após recarregar. Documente limitações conhecidas no README.

**Aceite:** site publicado sem erros 404; licenças completas; roadmap atualizado.

## Checklist de revisão da resposta do LLM

- [ ] Mexeu só na etapa pedida e nos arquivos listados (ou justificou).
- [ ] `npm test` e `npm run build` executados, com a saída relatada.
- [ ] Testes novos para a lógica pura nova.
- [ ] Nenhum número do álbum fora de `src/config/dimensions.js`.
- [ ] Nada foi inventado: obras, licenças, medidas ou assets baixados sem licença.
- [ ] `main.js` continua apenas compondo módulos.
- [ ] Console sem erros novos; screenshots entregues para mudanças visuais.
- [ ] Aceite visual marcado como pendente para você conferir.
- [ ] Commits na `develop` com a convenção `tipo(step-N)`; README e docs atualizados.
- [ ] Recursos descartados quando deixam de ser usados.

## Diagnóstico rápido de conflitos

| Sintoma | Verificar primeiro |
|---|---|
| Modelo GLB muito grande ou fora da cena | Escala Blender↔Three.js, transformações aplicadas, centro e eixos; `verify_glb.py`. |
| Capa gira a partir do centro | Origem do objeto e `Group` de pivô na lombada (`layout.hingeX`). |
| Página vira ao contrário | Winding, UV, lado da malha e rotação do verso (`PageTexture`, `back`). |
| Folha atravessa a capa ou outra folha virada | `src/animations/leafLayout.js` e `motion` em `config/dimensions.js`. |
| Mão atravessa a folha | Espaços de coordenadas, `contacts` e o progresso compartilhado da timeline. |
| Clique duplo quebra a animação | `BookStateMachine` (`beginToggle`/`beginTurn` devem retornar `null`). |
| Carregou localmente, falhou no Pages | `base` do Vite, `BASE_URL`, `/` inicial e maiúsculas em nomes de arquivo. |
| Site sem o modelo do Blender | Resumo do job de deploy (“Album model”); artefato expirado → rodar Generate Blender Album. |
| Deploy aparece como “Cancelled” | Pushes seguidos (`concurrency`); confira o run mais recente. |
| Travamentos no celular | Tamanho de GLB e texturas, sombras, DPR e texturas recriadas por quadro. |
| O LLM recriou arquivos que já existiam | Prompt de etapa concluída reutilizado; usar a mensagem padrão com a etapa pendente. |

## Mensagem padrão para cada etapa

> Leia `docs/step-by-step.md`, `docs/architecture.md`, `docs/3d-contract.md` e o estado atual do repositório na branch `develop`. Implemente **somente a etapa N**, seguindo as “Regras para o LLM” e alterando apenas os arquivos listados na etapa. Não reexecute etapas concluídas. Se faltar alguma entrada necessária ou o roteiro contradisser o código, pare e explique. Rode `npm test` e `npm run build`; para mudanças visuais, gere screenshots com Playwright. Relate arquivos alterados, comandos e resultados, marque o aceite visual como pendente, faça commits `tipo(step-N): …` na `develop` e atualize README e docs.

## Marcos de entrega

- **MVP A (etapas 01–06):** livro geométrico que abre e folheia. ✅
- **MVP B (etapas 07–10):** conteúdo dinâmico e páginas com curvatura. ✅
- **MVP C (etapas 11–13):** álbum visualmente realista, sem mão. Aceite visual da etapa 13 pendente.
- **MVP D (etapas 14–16):** interação realista com mão.
- **Versão candidata (etapas 17–19):** arte autoral, mobile, acessibilidade e publicação.

> Prioridade: um livro funcional com páginas corretas **antes** do acabamento fotorrealista. A mão entra por último para não obrigar retrabalho nas animações e nos pivôs.

## Histórico: etapas 00–12 (concluídas)

> **Não reexecutar.** Prompts originais mantidos como referência do que cada etapa entregou. Para alterar algo dessas etapas, peça uma correção específica (`fix(step-N)`) citando o módulo da [Situação atual](#situação-atual).

<details>
<summary>Ver prompts das etapas concluídas</summary>

### Etapa 00 — Inspeção e decisões técnicas
> Examine o repositório atual sem sobrescrever arquivos. Resuma a estrutura, dependências, scripts, branch e possíveis conflitos. Proponha apenas os arquivos mínimos para iniciar Vite + JavaScript + Three.js. Não implemente ainda.

**Aceite:** inventário correto; plano compatível com o estado real do repositório.

### Etapa 01 — Base do aplicativo
> Prepare Vite + JavaScript + Three.js, mantendo arquivos existentes. Crie a tela HTML responsiva, sem livro, e os scripts `dev`, `build` e `preview`. Configure base de publicação `/my_portfolio/`. Não adicione Blender nem animações.

**Aceite:** `npm install`, `npm run dev` e `npm run build` funcionam; página sem erros no console.

### Etapa 02 — Fundo e câmera

![Cena e câmera](assets/01-scene-camera.svg)

> Crie uma cena Three.js com fundo bege uniforme, câmera em perspectiva fixa, iluminação suave e controle de resize/DPR. Exiba um bloco provisório no centro. Não introduza OrbitControls.

**Aceite:** cena centralizada em desktop e celular; sem distorção após redimensionar.

### Etapa 03 — Contrato geométrico e pivôs

<img src="assets/03-geometry-pivots.png" alt="Geometria e pivôs" width="50%">

> Documente em `docs/3d-contract.md` as dimensões de referência do álbum, unidades em metros, eixo vertical, posição da lombada, pivô da capa, pivôs das folhas e posições de contato da mão. Use medidas provisórias explicitamente marcadas. Não modele a mão.

**Aceite:** convenção única para Blender e Three.js, com diagrama textual e valores configuráveis.

### Etapa 04 — Protótipo de livro com primitivas

![Pivôs do livro](assets/02-book-pivots.svg)

> Modele provisoriamente capa, contracapa, lombada e bloco de páginas com geometrias Three.js separadas. Respeite `docs/3d-contract.md`. Mostre o livro fechado. Sem animações.

**Aceite:** componentes posicionados corretamente; pivô da capa independente do bloco de folhas.

### Etapa 05 — Máquina de estados e abertura

![Máquina de estados](assets/03-state-machine.svg)

> Implemente estados `closed/opening/open/turning/closing`. Ao clicar no livro fechado, anime somente a capa para abri-lo. Ignore cliques durante a transição. Inclua botão de fechar e suporte básico a teclado.

**Aceite:** abrir/fechar repetidamente não desloca a capa nem deixa estado travado.

### Etapa 06 — Folhas simples e navegação
> Adicione duas folhas de teste com frente e verso diferentes. Implemente avançar e voltar sem curvatura, com índices consistentes e limites de início/fim. Mantenha uma única transição ativa por vez.

**Aceite:** não há saltos, duplicações, páginas invertidas ou cliques concorrentes.

### Etapa 07 — Modelo de dados do portfólio

![Conteúdo e UV](assets/04-page-content.svg)

> Crie dados locais separados para obras, poesias e páginas em `src/data/`, com schema simples e exemplos claramente fictícios. Inclua campos de título, técnica, ano, dimensões, descrição, caminho de imagem e tipo de página. Não invente obras reais da artista.

**Aceite:** a navegação usa dados, não textos embutidos nos componentes 3D.

### Etapa 08 — Renderização de páginas
> Gere texturas legíveis para frente e verso de cada página com CanvasTexture ou imagens locais. Respeite proporção, UV, orientação e resolução configurável. Descarte texturas antigas ao substituí-las.

**Aceite:** texto e imagens nítidos, sem espelhamento; ausência de vazamento crescente de memória ao folhear.

### Etapa 09 — Curvatura procedural

![Curvatura procedural](assets/05-page-bending.svg)

> Substitua a folha plana de teste por uma malha subdividida que curva durante a virada, preservando UV e frente/verso. Implemente somente avançar; recompute normais quando necessário. Não envolva a mão.

**Aceite:** folha curva sem rasgos, clipping evidente ou conteúdo invertido.

### Etapa 10 — Voltar página
> Reutilize a lógica de curvatura para virar páginas para trás. Mantenha índices, empilhamento, estado e orientação frente/verso coerentes. Não mude o visual do livro.

**Aceite:** sequência avançar → voltar recupera exatamente o mesmo par de páginas.

### Etapa 11 — Blender: modelo do álbum

![Integração GLB](assets/06-blender-integration.svg)

> Crie no Blender um modelo modular do livro conforme `docs/3d-contract.md`: capa frontal e traseira, lombada e três parafusos metálicos. Preserve pivôs e nomes dos objetos. Exporte um GLB de teste leve; não inclua a mão.

**Aceite:** GLB carrega no Three.js com escala, rotação e pivô corretos.

### Etapa 12 — Substituição gradual da geometria
> Integre o GLB ao aplicativo, substituindo apenas capas, lombada e parafusos provisórios. Mantenha folhas e animações procedurais existentes. Crie fallback geométrico se o GLB falhar.

**Aceite:** abrir, fechar e folhear continuam funcionando após a substituição.

</details>


Registro da etapa 15 (08/12/2026): [workflow 48179107272](https://github.com/lianeheidemann/my_portfolio/actions/runs/48179107272) aprovado, quatro clipes e GLB ≤ 2 MB verificados, aceite visual informado pela autora. Uso em testes não comerciais; publicação e recuperação pelo deploy permanecem bloqueadas até confirmação da licença.


### Etapa 16 — integração experimental

`HandLoader.js` carrega os quatro clipes com AnimationMixer; `SequenceController.js` coordena fases canceláveis do folheamento. Para teste local não comercial, extraia `hand.glb` do artefato para `public/models/`, execute `npm run dev` e acrescente `?realHand=1` à URL local. O modelo restrito não é recuperado pelo deploy. Testes de integração, alinhamento anatômico e aceite visual pendentes.


**Validação técnica da etapa 16 (08/12/2026):** [workflow 48181336706](https://github.com/lianeheidemann/my_portfolio/actions/runs/48181336706) concluído com sucesso: npm ci, testes, build, recuperação dos dois GLBs, Playwright e upload das capturas. [Artefato de revisão visual](https://github.com/lianeheidemann/my_portfolio/actions/runs/48181336706/artifacts/16225784292). Aceite visual da autora e autorização de publicação ainda pendentes; nenhuma publicação realizada.
