# My Portfolio — Liane Heidemann

Portfólio artístico digital interativo de desenhos e poesias, inspirado em um álbum físico de linho bege natural com encadernação por parafusos.

## Referências visuais

### Estrutura do livro
![Vista explodida do álbum](assets/book-structure.svg)

### Materiais
| Linho bege natural | Papel marfim | Metal escovado |
| --- | --- | --- |
| ![Linho](assets/linen.svg) | ![Papel](assets/paper.svg) | ![Metal](assets/metal.svg) |

### Mão realista e rigging
![Referência anatômica](assets/hand-reference.svg)

![Rigging no Blender](assets/hand-rigging.svg)

### Deformação das páginas
![Curvatura da folha](assets/page-deformation.svg)

### Arquitetura tecnológica
![Fluxograma](assets/architecture.svg)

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

A árvore representa a estrutura proposta, não arquivos já implementados. O nome da raiz é ilustrativo; o repositório é my_portfolio. As ilustrações vetoriais de documentação já estão em `assets/`. As fotografias e texturas originais devem ser adicionadas separadamente quando disponíveis. Verificar licenças antes de publicar ou reutilizar texturas e modelos.

## Desenvolvimento

Consulte o [guia incremental de implementação](docs/step-by-step.md). A estrutura acima adota public/data/ para os JSON; alinhar a etapa 07 do guia a essa decisão antes de implementar.
