# My Portfolio — Liane Heidemann

<img src="assets/badge/project-under-construction-gear-v1.svg" alt="Projeto em construção">

Portfólio artístico digital interativo de desenhos e poesias, inspirado em um álbum físico de linho bege natural com encadernação por parafusos.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Three.js-0.187.0](https://img.shields.io/badge/Three.js-0.187.0-222222?style=flat-square&logo=threedotjs&logoColor=white)
![Vite-8.4.1](https://img.shields.io/badge/Vite-8.4.1-646CFF?style=flat-square&logo=vite&logoColor=white)
![Blender](https://img.shields.io/badge/Blender-E87D0D?style=flat-square&logo=blender&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-990000?style=flat-square&logo=webgl&logoColor=white)
![glTF-GLB](https://img.shields.io/badge/glTF-GLB-87C540?style=flat-square&logo=khronosgroup&logoColor=black)
![GitHub%20Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

[![Deploy Portfolio](https://github.com/lianeheidemann/my_portfolio/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/lianeheidemann/my_portfolio/actions/workflows/deploy.yml)
[![Generate Blender Album](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml/badge.svg?branch=main)](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml)

**[Acessar portfólio publicado](https://lianeheidemann.github.io/my_portfolio/)** · Protótipo em desenvolvimento.

## Referências visuais

### Estrutura do livro
<p align="center">
  <img src="assets/readme/book-structure.png" alt="Vista explodida do álbum" width="70%">
</p>

### Materiais
| Linho bege natural | Papel marfim | Metal escovado |
| --- | --- | --- |
| ![Linho](assets/readme/linen.webp) | ![Papel](assets/readme/paper.webp) | ![Metal](assets/readme/metal.webp) |

### Mão realista e rigging
![Referência anatômica](assets/readme/hand-reference.webp)

![Rigging no Blender](assets/readme/hand-rigging.webp)

### Deformação das páginas
<p align="center">
  <img src="assets/readme/page-deformation.png" alt="Curvatura da folha" width="50%">
</p>

### Arquitetura tecnológica
<p align="center">
  <img src="assets/readme/architecture.png" alt="Fluxograma" width="50%">
</p>

Arquitetura alvo: Blender → GLB → Three.js. Atualmente o livro usa geometria procedural, WebGL, JSON e CanvasTexture, com animações via requestAnimationFrame e controles HTML. A integração GLB substitui as capas, faixa e parafusos quando o modelo é válido. A mão provisória acompanha abertura e fechamento; a mão realista com rig e AnimationMixer continuam planejados. GSAP é opcional e não está instalado. O mapa de módulos está em [docs/architecture.md](docs/architecture.md).

## Estrutura atual do projeto

```text
my_portfolio/
├── .github/
│   ├── actions/setup-blender/      # Ação composta: baixa Blender 4.2
│   └── workflows/
│       ├── deploy.yml              # Testes, build e GitHub Pages
│       ├── generate-hand-rig.yml   # Rig editável da mão
│       └── generate-album.yml      # Gera e verifica o GLB
├── assets/
│   ├── badge/                      # Selo "em construção"
│   └── readme/                     # Imagens exibidas no README
├── docs/
│   ├── architecture.md             # Módulos, ciclo de vida, estados
│   ├── 3d-contract.md              # Medidas, eixos e pivôs
│   └── step-by-step.md             # Roteiro das etapas
├── public/
│   ├── LICENSES.md                 # Licenças das texturas públicas
│   └── textures/                   # Mapas PBR otimizados de linho, papel e metal
├── tools/blender/
│   ├── create_album.py             # Modelagem procedural no Blender
│   ├── verify_glb.py               # Verificação estrutural do GLB
│   ├── rig_hand.py                 # Rig inicial automatizado
│   ├── verify_hand_rig.py          # Validação estrutural
│   ├── sources/hand/               # GLB original, BLEND, relatório e licença
│   └── README.md
├── src/
│   ├── main.js                     # Composição da aplicação
│   ├── config/dimensions.js        # Fonte única de medidas e movimentos
│   ├── core/                       # Scene, Camera, Renderer, Viewport
│   ├── data/                       # JSON de conteúdo + validação (portfolio.js)
│   ├── objects/                    # Book, AlbumLoader, Materials, Hand, PageLeaves, PageTexture
│   ├── animations/                 # PageDeformation, leafLayout, tween
│   ├── state/BookStateMachine.js   # Estados e limites de navegação
│   ├── controllers/                # BookController, HandController
│   ├── ui/Controls.js              # Botões e contador acessíveis
│   ├── interaction/Input.js        # Clique (raycast) e teclado
│   └── styles/main.css
├── tests/                          # node:test (npm test)
├── index.html
├── package.json / package-lock.json
└── vite.config.js                  # base /my_portfolio/
```

Os modelos `public/models/album.blend` e `public/models/album.glb` são saídas do workflow, disponibilizadas como artefatos; não são versionados (`public/models/` está no `.gitignore`). As imagens de referência do README estão em `assets/readme/`. Verificar licenças antes de reutilizar texturas e modelos.

## Roadmap

15 de 20 etapas implementadas ou documentadas; testes visuais ainda pendentes. As marcações indicam implementação, não certificação de aceite.

- [x] 00 — Inspeção  
- [x] 01 — Base do aplicativo  
- [x] 02 — Fundo e câmera  
- [x] 03 — Contrato geométrico  
- [x] 04 — Geometria do livro  
- [x] 05 — Animação de abertura  
- [x] 06 — Folheamento  
- [x] 07 — Modelo de dados  
- [x] 08 — Renderização das páginas (validar)  
- [x] 09 — Curvatura procedural  
- [x] 10 — Folheamento reverso  
- [x] 11 — Modelagem no Blender (exportação e estrutura verificadas)  
- [x] 12 — Integração GLB (aceite visual pendente)  
- [x] 13 — Materiais realistas (aceite visual pendente)
- [x] 14 — Mão provisória (aceite visual pendente)
- [ ] 15 — Mão realista com rig (rig, quatro clipes e GLB aprovados; publicação condicionada à licença)  
- [ ] 16 — Sincronização das animações  
- [ ] 17 — Conteúdo autoral  
- [ ] 18 — Mobile e acessibilidade  
- [ ] 19 — Revisão final  

Transversal: revisão de erros e modularização do código (etapas 00–14) concluídas, com testes unitários; ver [arquitetura](docs/architecture.md).

## Desenvolvimento

Requisitos: Node.js compatível com Vite 8 (recomendado Node.js 24 LTS) e npm.

```bash
git clone https://github.com/lianeheidemann/my_portfolio.git
cd my_portfolio
npm ci
npm run dev
```

Testes unitários (sem dependências extras, `node --test`):

```bash
npm test
```

Para gerar e visualizar o build:

```bash
npm run build
npm run preview
```

## GitHub Actions

| Workflow | Função |
| --- | --- |
| [Deploy Portfolio](https://github.com/lianeheidemann/my_portfolio/actions/workflows/deploy.yml) | `npm ci`, `npm test`, recuperação do GLB, build Vite e publicação no GitHub Pages a cada push na main ou execução manual. |
| [Generate Blender Album](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml) | Baixa Blender 4.2 oficial com NumPy integrado (ação `setup-blender`), gera BLEND e GLB, verifica com `verify_glb.py` e disponibiliza artefatos por 30 dias. Acionado por mudanças em `tools/blender/`, na ação ou no workflow, ou manualmente. |

A geração remota não exige Blender local. O deploy recupera o GLB e o aplicativo substitui apenas componentes rígidos, com fallback procedural. Consulte o [guia de geração](tools/blender/README.md).

**Deploy “Cancelled”:** o workflow usa `concurrency: github-pages` com `cancel-in-progress`. Vários pushes seguidos cancelam os deploys anteriores e somente o mais recente publica; um run cancelado nesse caso não é erro.

## Documentação

- [Arquitetura do código](docs/architecture.md)
- [Guia incremental de implementação](docs/step-by-step.md)
- [Contrato geométrico 3D](docs/3d-contract.md)
- [Modelagem e exportação Blender](tools/blender/README.md)

## Integração GLB (etapa 12)

Antes do build, o deploy procura o artefato `album-blender-glb` mais recente e não expirado da branch main, verifica-o com `tools/blender/verify_glb.py` e copia apenas `album.glb` para `public/models/`. Se não houver artefato válido, regenera com Blender 4.2 e verifica novamente; se isso também falhar, o site é publicado com o livro procedural. A origem do modelo aparece no resumo do job.

No navegador, `src/objects/AlbumLoader.js` valida hierarquia, pivô, escala e rotação antes de trocar qualquer peça; o pivô animado da capa e as folhas procedurais são preservados e não há conversão extra de eixos. Para desenvolvimento local, extraia o GLB do ZIP do artefato para `public/models/album.glb`. Aceite visual de abrir, fechar e folhear com o modelo do Blender ainda pendente.

## Mão provisória (etapa 14)

`src/objects/Hand.js` cria uma mão simples com primitivas, separada do livro. `HandController` move os dedos até o contato configurado em `src/config/dimensions.js`, acompanha o ponto local da capa durante a abertura ou o fechamento e recolhe a mão antes de liberar o estado da navegação. Com `prefers-reduced-motion`, a mão fica oculta. A mão provisória ainda não participa da virada de páginas; isso depende das etapas seguintes.


Registro da etapa 15 (08/12/2026): [workflow 48179107272](https://github.com/lianeheidemann/my_portfolio/actions/runs/48179107272) aprovado, quatro clipes e GLB ≤ 2 MB verificados, aceite visual informado pela autora. Uso em testes não comerciais; publicação e recuperação pelo deploy permanecem bloqueadas até confirmação da licença.


### Etapa 16 — integração experimental

`HandLoader.js` carrega os quatro clipes com AnimationMixer; `SequenceController.js` coordena fases canceláveis do folheamento. Para teste local não comercial, extraia `hand.glb` do artefato para `public/models/`, execute `npm run dev` e acrescente `?realHand=1` à URL local. O modelo restrito não é recuperado pelo deploy. Testes de integração, alinhamento anatômico e aceite visual pendentes.


**Validação técnica da etapa 16 (08/12/2026):** [workflow 48181336706](https://github.com/lianeheidemann/my_portfolio/actions/runs/48181336706) concluído com sucesso: npm ci, testes, build, recuperação dos dois GLBs, Playwright e upload das capturas. [Artefato de revisão visual](https://github.com/lianeheidemann/my_portfolio/actions/runs/48181336706/artifacts/16225784292). Aceite visual da autora e autorização de publicação ainda pendentes; nenhuma publicação realizada.
