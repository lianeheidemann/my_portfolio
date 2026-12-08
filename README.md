# My Portfolio — Liane Heidemann

Portfólio artístico digital interativo de desenhos e poesias, inspirado em um álbum físico de linho bege natural com encadernação por parafusos.

## Referências visuais

### Estrutura do livro
![Vista explodida do álbum](docs/images/book-structure.png)

### Materiais
| Linho bege natural | Papel marfim | Metal escovado |
| --- | --- | --- |
| ![Linho](docs/images/linen.jpg) | ![Papel](docs/images/paper.jpg) | ![Metal](docs/images/metal.jpg) |

### Mão realista e rigging
![Referência anatômica](docs/images/hand-reference.jpg)

![Rigging no Blender](docs/images/hand-rigging.jpg)

### Deformação das páginas
![Curvatura da folha](docs/images/page-deformation.png)

### Arquitetura tecnológica
![Fluxograma](docs/images/architecture.png)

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

A árvore representa a estrutura proposta, não arquivos já implementados. O nome da raiz é ilustrativo; o repositório é my_portfolio. As referências visuais devem ser colocadas em docs/images/ com os nomes acima. Verificar licenças antes de publicar ou reutilizar texturas e modelos.

## Desenvolvimento

Consulte o [guia incremental de implementação](docs/step-by-step.md). A estrutura acima adota public/data/ para os JSON; alinhar a etapa 07 do guia a essa decisão antes de implementar.
