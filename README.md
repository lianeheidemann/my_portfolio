# My Portfolio — Liane Heidemann

<img src="assets/badge/project-under-construction-gear-v1.svg">

Portfólio artístico digital interativo de desenhos e poesias, inspirado em um álbum físico de linho bege natural com encadernação por parafusos.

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

Blender → GLB → Three.js. GSAP (opcional) e AnimationMixer para movimentos; JSON e CanvasTexture para conteúdo; HTML para interação.

## Estrutura planejada do projeto

```text
art-portfolio-3d/
├── index.html
├── package.json
├── src/
│   ├── main.js
│   ├── core/
│   │   ├── Scene.js
│   │   ├── Camera.js
│   │   └── Renderer.js
│   ├── objects/
│   │   ├── Book.js
│   │   ├── Cover.js
│   │   ├── Page.js
│   │   └── Hand.js
│   ├── animations/
│   │   ├── BookAnimation.js
│   │   ├── HandAnimation.js
│   │   └── PageDeformation.js
│   ├── controllers/
│   │   ├── InteractionController.js
│   │   └── BookController.js
│   └── styles/
│       └── main.css
├── public/
│   ├── models/
│   │   ├── book.glb
│   │   └── hand.glb
│   ├── textures/
│   ├── artworks/
│   └── data/
│       ├── artworks.json
│       └── poems.json
├── blender/
│   ├── book.blend
│   └── hand.blend
├── docs/
└── README.md
```

A árvore representa a estrutura proposta, não arquivos já implementados. O nome da raiz é ilustrativo; o repositório é my_portfolio. As imagens originais de referência estão em `assets/`. Verificar licenças antes de publicar ou reutilizar texturas e modelos.

## Roadmap

[x] 00 — Inspeção  
[x] 01 — Base do aplicativo  
[x] 02 — Fundo e câmera  
[x] 03 — Contrato geométrico  
[x] 04 — Geometria do livro  
[x] 05 — Animação de abertura  
[x] 06 — Folheamento  
[x] 07 — Modelo de dados  
[x] 08 — Renderização das páginas (validar)  
[x] 09 — Curvatura procedural  
[x] 10 — Folheamento reverso  
[x] 11 — Modelagem no Blender  
[ ] 12 — Integração GLB  
[ ] 13 — Materiais realistas  
[ ] 14 — Mão provisória  
[ ] 15 — Mão realista com rig  
[ ] 16 — Sincronização das animações  
[ ] 17 — Conteúdo autoral  
[ ] 18 — Mobile e acessibilidade  
[ ] 19 — Revisão final  

## Desenvolvimento

Consulte o [guia incremental de implementação](docs/step-by-step.md). A estrutura acima adota public/data/ para os JSON; alinhar a etapa 07 do guia a essa decisão antes de implementar.
