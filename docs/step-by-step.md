# Guia incremental — Portfólio 3D (Three.js + Blender)

> Repositório: `lianeheidemann/my_portfolio`  
> Objetivo: site responsivo em fundo bege com portfólio realista de linho natural. Ao clicar, uma mão realista abre a capa; depois, cada clique vira uma folha com desenhos ou poesias.  
> **Este arquivo é um roteiro para executar no Claude, uma etapa por vez. Não implemente o projeto inteiro em uma única solicitação.**

## Ilustrações para implementação

Os diagramas técnicos inéditos em [`docs/assets/`](assets/) estão distribuídos nas etapas correspondentes abaixo. São esquemas conceituais, não modelos 3D executáveis. As referências estéticas originais permanecem no [README](../README.md).

## Situação atual

Etapas 00–12 implementadas; o código foi revisado e modularizado (ver [arquitetura](architecture.md)). Onde cada etapa vive hoje:

| Etapas | Módulos |
|---|---|
| 01–02 | `index.html`, `vite.config.js`, `src/core/` (Scene, Camera, Renderer, Viewport) |
| 03–04 | `docs/3d-contract.md`, `src/config/dimensions.js`, `src/objects/Book.js` |
| 05–06 | `src/state/BookStateMachine.js`, `src/controllers/BookController.js`, `src/ui/Controls.js`, `src/interaction/Input.js` |
| 07–08 | `src/data/` (JSON + `portfolio.js`), `src/objects/PageLeaves.js`, `src/objects/PageTexture.js` |
| 09–10 | `src/animations/PageDeformation.js`, `src/animations/leafLayout.js`, `src/animations/tween.js` |
| 11–12 | `tools/blender/` (create_album, verify_glb), `src/objects/AlbumLoader.js`, workflows |

Próxima etapa: 13. Ao implementá-la, coloque o código novo no módulo correspondente em vez de ampliar `main.js`.

## Regras para trabalhar com o Claude

1. Execute **apenas uma etapa por mensagem**. Não antecipe recursos de etapas futuras.
2. Antes de alterar arquivos, inspecione o estado atual do repositório e preserve o que já funciona.
3. Faça mudanças pequenas; ao terminar, informe arquivos alterados, comandos executados e resultados dos testes.
4. Não declare uma etapa concluída sem executar `npm test` e `npm run build` e validar seu critério de aceite.
5. Se houver erro, corrija **somente** o problema encontrado; não reescreva o projeto inteiro.
6. Após validar, crie um commit com título `feat(step-N): ...` ou `fix(step-N): ...`.
7. Separe conteúdo (desenhos e poesias) da renderização 3D. Não invente obras, datas, medidas nem versos.
8. Preserve navegação sem animações como alternativa acessível; suporte a `prefers-reduced-motion`.
9. Use caminhos relativos/URL base do Vite para que o GitHub Pages funcione em `/my_portfolio/`.
10. Só introduza dependências quando a etapa exigir; evite bibliotecas que duplicam funções.

## Ordem crítica e riscos

| Dependência | Decisão que evita conflitos |
|---|---|
| Navegação ↔ animação | Definir primeiro a máquina de estados: `closed`, `opening`, `open`, `turning`, `closing`. Bloquear cliques durante transições. |
| Livro ↔ mão | Estabelecer dimensões, origem, eixos, escala e pontos de contato do livro antes de animar a mão no Blender. |
| Página ↔ obra | Definir o modelo de dados e a orientação frente/verso antes de gerar texturas. |
| Abertura ↔ folheamento | Validar a rotação da capa separadamente; não usar a mesma hierarquia de pivôs para capa e páginas. |
| Curvatura ↔ imagem | Verificar UV, normais e faces duplas antes de aplicar texturas definitivas. |
| Blender ↔ Three.js | Usar glTF/GLB; aplicar transformações, manter convenção de unidades/eixos e testar exportações mínimas antes de modelos detalhados. |
| Animação da mão ↔ clique | A aplicação comanda a sequência; o livro e a mão não devem disparar animações mutuamente. |
| Desktop ↔ celular | Orçamento de desempenho desde o início; detalhes PBR pesados somente após testes mobile. |
| Deploy ↔ caminhos | Definir `base: '/my_portfolio/'` e testar assets em produção antes de adicionar muitos arquivos. |

## Sequência de prompts curtos

Cada bloco “Prompt para Claude” pode ser copiado isoladamente. **Só avance depois do aceite.**

### Etapa 00 — Inspeção e decisões técnicas
**Depende de:** nada.

**Prompt para Claude:**
> Examine o repositório atual sem sobrescrever arquivos. Resuma a estrutura, dependências, scripts, branch e possíveis conflitos. Proponha apenas os arquivos mínimos para iniciar Vite + JavaScript + Three.js. Não implemente ainda.

**Aceite:** inventário correto; plano compatível com o estado real do repositório.

### Etapa 01 — Base do aplicativo
**Depende de:** 00.

**Prompt para Claude:**
> Prepare Vite + JavaScript + Three.js, mantendo arquivos existentes. Crie a tela HTML responsiva, sem livro, e os scripts `dev`, `build` e `preview`. Configure base de publicação `/my_portfolio/`. Não adicione Blender nem animações.

**Aceite:** `npm install`, `npm run dev` e `npm run build` funcionam; página sem erros no console.

### Etapa 02 — Fundo e câmera

![Cena e câmera](assets/01-scene-camera.svg)

**Depende de:** 01.

**Prompt para Claude:**
> Crie uma cena Three.js com fundo bege uniforme, câmera em perspectiva fixa, iluminação suave e controle de resize/DPR. Exiba um bloco provisório no centro. Não introduza OrbitControls.

**Aceite:** cena centralizada em desktop e celular; sem distorção após redimensionar.

### Etapa 03 — Contrato geométrico e pivôs

<img src="assets/03-geometry-pivots.png" alt="Geometria e pivôs" width="50%">

**Depende de:** 02. **Bloqueia o trabalho no Blender.**

**Prompt para Claude:**
> Documente em `docs/3d-contract.md` as dimensões de referência do álbum, unidades em metros, eixo vertical, posição da lombada, pivô da capa, pivôs das folhas e posições de contato da mão. Use medidas provisórias explicitamente marcadas. Não modele a mão.

**Aceite:** convenção única para Blender e Three.js, com diagrama textual e valores configuráveis.

### Etapa 04 — Protótipo de livro com primitivas
**Depende de:** 03.

**Prompt para Claude:**
> Modele provisoriamente capa, contracapa, lombada e bloco de páginas com geometrias Three.js separadas. Respeite `docs/3d-contract.md`. Mostre o livro fechado. Sem animações.

**Aceite:** componentes posicionados corretamente; pivô da capa independente do bloco de folhas.

### Etapa 05 — Máquina de estados e abertura

![Máquina de estados](assets/03-state-machine.svg)

**Depende de:** 04.

**Prompt para Claude:**
> Implemente estados `closed/opening/open/turning/closing`. Ao clicar no livro fechado, anime somente a capa para abri-lo. Ignore cliques durante a transição. Inclua botão de fechar e suporte básico a teclado.

**Aceite:** abrir/fechar repetidamente não desloca a capa nem deixa estado travado.

### Etapa 06 — Folhas simples e navegação
**Depende de:** 05.

**Prompt para Claude:**
> Adicione duas folhas de teste com frente e verso diferentes. Implemente avançar e voltar sem curvatura, com índices consistentes e limites de início/fim. Mantenha uma única transição ativa por vez.

**Aceite:** não há saltos, duplicações, páginas invertidas ou cliques concorrentes.

### Etapa 07 — Modelo de dados do portfólio

![Conteúdo e UV](assets/04-page-content.svg)

**Depende de:** 06.

**Prompt para Claude:**
> Crie dados locais separados para obras, poesias e páginas em `src/data/`, com schema simples e exemplos claramente fictícios. Inclua campos de título, técnica, ano, dimensões, descrição, caminho de imagem e tipo de página. Não invente obras reais da artista.

**Aceite:** a navegação usa dados, não textos embutidos nos componentes 3D.

### Etapa 08 — Renderização de páginas
**Depende de:** 07.

**Prompt para Claude:**
> Gere texturas legíveis para frente e verso de cada página com CanvasTexture ou imagens locais. Respeite proporção, UV, orientação e resolução configurável. Descarte texturas antigas ao substituí-las.

**Aceite:** texto e imagens nítidos, sem espelhamento; ausência de vazamento crescente de memória ao folhear.

### Etapa 09 — Curvatura procedural

![Curvatura procedural](assets/05-page-bending.svg)

**Depende de:** 08.

**Prompt para Claude:**
> Substitua a folha plana de teste por uma malha subdividida que curva durante a virada, preservando UV e frente/verso. Implemente somente avançar; recompute normais quando necessário. Não envolva a mão.

**Aceite:** folha curva sem rasgos, clipping evidente ou conteúdo invertido.

### Etapa 10 — Voltar página
**Depende de:** 09.

**Prompt para Claude:**
> Reutilize a lógica de curvatura para virar páginas para trás. Mantenha índices, empilhamento, estado e orientação frente/verso coerentes. Não mude o visual do livro.

**Aceite:** sequência avançar → voltar recupera exatamente o mesmo par de páginas.

### Etapa 11 — Blender: modelo do álbum

![Integração GLB](assets/06-blender-integration.svg)

**Depende de:** 03–10.

**Prompt para Claude:**
> Crie no Blender um modelo modular do livro conforme `docs/3d-contract.md`: capa frontal e traseira, lombada e três parafusos metálicos. Preserve pivôs e nomes dos objetos. Exporte um GLB de teste leve; não inclua a mão.

**Aceite:** GLB carrega no Three.js com escala, rotação e pivô corretos.

### Etapa 12 — Substituição gradual da geometria
**Depende de:** 11.

**Prompt para Claude:**
> Integre o GLB ao aplicativo, substituindo apenas capas, lombada e parafusos provisórios. Mantenha folhas e animações procedurais existentes. Crie fallback geométrico se o GLB falhar.

**Aceite:** abrir, fechar e folhear continuam funcionando após a substituição.

### Etapa 13 — Materiais realistas

![Materiais PBR](assets/07-pbr-materials.svg)

**Depende de:** 12.

**Prompt para Claude:**
> Aplique materiais PBR de linho bege, papel marfim e metal fosco, com texturas licenciadas ou próprias. Ajuste sombras suaves e iluminação mantendo desempenho. Não altere pivôs nem lógica de navegação.

**Aceite:** aparência próxima à referência; nenhuma regressão funcional; texturas sem brilho excessivo.

### Etapa 14 — Mão provisória e pontos de contato

![Sincronização da mão](assets/08-hand-timeline.svg)

**Depende de:** 03, 12 e 13.

**Prompt para Claude:**
> Adicione uma mão temporária simplificada, como objeto separado, seguindo os pontos de contato definidos. Sincronize entrada, toque na capa e saída com a animação de abertura. Não altere o sistema de páginas.

**Aceite:** mão não atravessa o livro de forma evidente; cliques rápidos não sobrepõem gestos.

### Etapa 15 — Blender: mão humana com rig
**Depende de:** 14.

**Prompt para Claude:**
> Prepare um modelo de mão humana realista, licenciado para uso web, com rig de dedos e pulso. Crie clipes separados para entrar, segurar capa, folhear e sair. Ajuste ao contrato de escala e exporte GLB otimizado.

**Aceite:** clipes carregam isoladamente; dedos permanecem alinhados com os pontos de contato.

### Etapa 16 — Sincronização final mão/livro
**Depende de:** 15 e 10.

**Prompt para Claude:**
> Substitua a mão provisória pelo GLB animado. Controle a sequência com um único timeline: entrar → tocar → abrir/folhear → soltar → sair. Sincronize o gesto com o progresso da curvatura. Preserve máquina de estados e comandos de voltar.

**Aceite:** animações não disputam transformações; ações são canceláveis/reiniciáveis sem travar.

### Etapa 17 — Conteúdo autoral definitivo
**Depende de:** 08 e 16.

**Prompt para Claude:**
> Substitua exemplos por arquivos autorais fornecidos e metadados confirmados: desenhos, poesias, biografia e contatos. Preserve a proporção das imagens; inclua atribuições e textos alternativos. Não invente informações ausentes.

**Aceite:** nenhuma arte ou poesia fictícia é apresentada como original; páginas legíveis.

### Etapa 18 — Mobile e acessibilidade

![Mobile e publicação](assets/09-mobile-deploy.svg)

**Depende de:** 17.

**Prompt para Claude:**
> Otimize modelos e texturas, limite DPR, trate WebGL indisponível e teste toque/teclado. Adicione modo de leitura sem animações para `prefers-reduced-motion` e navegação acessível. Preserve a versão desktop.

**Aceite:** interface funciona em telas pequenas, com controles acessíveis e desempenho aceitável no aparelho real.

### Etapa 19 — Publicação e revisão
**Depende de:** 18.

**Prompt para Claude:**
> Configure implantação no GitHub Pages do repositório `my_portfolio`, valide o caminho base `/my_portfolio/` e teste `npm run build` + `npm run preview`. Documente publicação, licenças de assets e limitações. Não faça alterações visuais não solicitadas.

**Aceite:** site publicado carrega JS, GLB, texturas e obras sem erros 404, inclusive em recarga.

## Checklist de prevenção de regressões

Antes de concluir **cada** etapa, conferir:

- [ ] `npm test` e `npm run build` passam.
- [ ] Console do navegador sem erros novos.
- [ ] Livro continua centralizado após resize.
- [ ] Abertura e fechamento sem pivôs deslocados.
- [ ] Navegação respeita limites e ignora cliques durante transição.
- [ ] Frente/verso das obras não aparecem invertidos.
- [ ] Nenhum asset depende de caminho absoluto `/` incorreto no GitHub Pages.
- [ ] Objetos, geometrias, materiais e texturas descartados quando não utilizados.
- [ ] Medidas novas somente em `src/config/dimensions.js` (e no contrato).
- [ ] Mudança restrita à etapa atual; registrar o commit.

## Diagnóstico rápido de conflitos

| Sintoma | Verificar primeiro |
|---|---|
| Modelo GLB muito grande/fora da cena | Escala Blender↔Three.js, transforms aplicados, centro e eixos. |
| Capa gira do centro | Origem do objeto e `Group` de pivô na lombada. |
| Página vira ao contrário | Winding, UV, lado da malha e rotação do verso. |
| Página atravessa outras | Z-order, profundidade, normal e sequência de desenho. |
| Mão atravessa a folha | Espaços de coordenadas, timestamps e pontos de contato. |
| Clique duplo quebra animação | Estado `turning`, lock de input e cancelamento de timelines. |
| Carregou localmente, falhou no Pages | Vite `base`, caminhos públicos e nomes com diferenças de maiúsculas. |
| Travamentos no celular | Tamanho do GLB, compressão, sombras, DPR e alocação repetida de texturas. |
| Deploy aparece como “Cancelled” | Pushes seguidos: `concurrency` cancela o deploy anterior; verifique se o run mais recente passou. |
| Site sem o modelo do Blender | Resumo do job de deploy (“Album model”); artefato expirado ou `verify_glb.py` falhou → rode Generate Blender Album. |
| Folha atravessa capa ou outra folha virada | `src/animations/leafLayout.js` e `motion` em `config/dimensions.js`. |

## Mensagem padrão para iniciar cada nova tarefa no Claude

> Leia `docs/step-by-step.md`, `docs/architecture.md` e o estado atual do repositório. Implemente **somente a etapa N** e suas dependências mínimas, sem adiantar etapas posteriores. Faça a menor alteração possível. Rode `npm test` e `npm run build`, descreva o resultado, liste os arquivos modificados e só marque concluído se o critério de aceite passar. Se houver bloqueio, pare e explique a causa.

## Marcos de entrega

- **MVP A (etapas 01–06):** livro geométrico que abre e folheia.
- **MVP B (etapas 07–10):** conteúdo dinâmico e páginas com curvatura.
- **MVP C (etapas 11–13):** álbum visualmente realista, sem mão.
- **MVP D (etapas 14–16):** interação realista com mão.
- **Versão candidata (etapas 17–19):** arte autoral, mobile, acessibilidade e publicação.

> Prioridade: um livro funcional com páginas corretas **antes** do acabamento fotorrealista. A mão deve entrar por último para não obrigar retrabalho nas animações e nos pivôs.
