# My Portfolio — Liane Heidemann

<img src="assets/badge/project-under-construction-gear-v1.svg">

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
  <img src="assets/book-structure.png" alt="Vista explodida do álbum" width="70%">
</p>

### Materiais
| Linho bege natural | Papel marfim | Metal escovado |
| --- | --- | --- |
| ![Linho](assets/linen.webp) | ![Papel](assets/paper.webp) | ![Metal](assets/metal.webp) |

### Mão realista e rigging
![Referência anatômica](assets/hand-reference.webp)

![Rigging no Blender](assets/hand-rigging.webp)

### Deformação das páginas
<p align="center">
  <img src="assets/page-deformation.png" alt="Curvatura da folha" width="50%">
</p>

### Arquitetura tecnológica
<p align="center">
  <img src="assets/architecture.png" alt="Fluxograma" width="50%">
</p>

Arquitetura alvo: Blender → GLB → Three.js. Atualmente o livro usa geometria procedural, WebGL, JSON e CanvasTexture, com animações via requestAnimationFrame e controles HTML. A integração GLB substitui as capas, faixa e parafusos quando o modelo é válido; AnimationMixer e a mão com rig são planejados; GSAP é opcional e não está instalado.

## Estrutura atual do projeto

Principais arquivos implementados:

```text
my_portfolio/
├── .github/workflows/
│   ├── deploy.yml
│   └── generate-album.yml
├── assets/                     # Referências visuais
├── docs/
│   ├── step-by-step.md
│   └── 3d-contract.md
├── tools/blender/
│   ├── create_album.py
│   └── README.md
├── src/
│   ├── main.js
│   ├── core/
│   │   ├── Scene.js
│   │   ├── Camera.js
│   │   └── Renderer.js
│   ├── objects/
│   │   ├── Book.js
│   │   └── PageTexture.js
│   ├── animations/PageDeformation.js
│   ├── data/
│   │   ├── artworks.json
│   │   ├── poems.json
│   │   └── pages.json
│   └── styles/main.css
├── index.html
├── package.json
└── README.md
```

Os modelos `public/models/album.blend` e `public/models/album.glb` são saídas do workflow, disponibilizadas como artefatos quando a geração é bem-sucedida; não são automaticamente versionados. As imagens de referência estão em `assets/`. Verificar licenças antes de reutilizar texturas e modelos.

## Roadmap

13 de 20 etapas implementadas ou documentadas; testes visuais ainda pendentes. As marcações indicam implementação, não certificação de aceite.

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
- [ ] 13 — Materiais realistas  
- [ ] 14 — Mão provisória  
- [ ] 15 — Mão realista com rig  
- [ ] 16 — Sincronização das animações  
- [ ] 17 — Conteúdo autoral  
- [ ] 18 — Mobile e acessibilidade  
- [ ] 19 — Revisão final  

## Desenvolvimento

Requisitos: Node.js compatível com Vite 8 (recomendado Node.js 24 LTS) e npm.

```bash
git clone https://github.com/lianeheidemann/my_portfolio.git
cd my_portfolio
npm install
npm run dev
```

Para gerar e visualizar o build:

```bash
npm run build
npm run preview
```

## GitHub Actions

| Workflow | Função |
| --- | --- |
| [Deploy Portfolio](https://github.com/lianeheidemann/my_portfolio/actions/workflows/deploy.yml) | Build Vite e publicação no GitHub Pages a cada push na main ou execução manual. |
| [Generate Blender Album](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml) | Baixa Blender 4.2 oficial com NumPy integrado, gera BLEND e GLB, verifica estrutura e disponibiliza artefatos por 30 dias. Acionado por mudanças nos arquivos de modelagem/workflow ou manualmente. |

A geração remota não exige Blender local. O deploy recupera o GLB e o aplicativo substitui apenas componentes rígidos, com fallback procedural. Consulte o [guia de geração](tools/blender/README.md).

## Documentação

- [Guia incremental de implementação](docs/step-by-step.md)
- [Contrato geométrico 3D](docs/3d-contract.md)
- [Modelagem e exportação Blender](tools/blender/README.md)

## Integração GLB (etapa 12)

O deploy recupera o artefato validado da execução [48109885715](https://github.com/lianeheidemann/my_portfolio/actions/runs/48109885715) e copia apenas `album.glb` para `public/models/` antes do build. Se o artefato expirar, tenta regenerar com Blender 4.2. Se falhar, o site mantém o fallback procedural. O GLB não é versionado na branch. O GLTFLoader preserva o pivô animado e as folhas existentes; não aplica conversão adicional de eixos. Para desenvolvimento local, copie o GLB do ZIP para `public/models/album.glb`. Aceite visual de abrir, fechar e folhear ainda pendente.
