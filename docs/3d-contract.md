# Contrato geométrico 3D

Definido na etapa 03 e usado pelo código desde a etapa 04. Todas as medidas abaixo são provisórias, não medições de um álbum físico. No código, a fonte única é [`src/config/dimensions.js`](../src/config/dimensions.js) (`dimensions`, `layout`, `contacts`, `handProxy`, `motion`); alterar este documento e esse arquivo juntos. Unidade: metro. Sistema destro. Three.js: X direita, Y cima, Z em direção à borda inferior do álbum. Blender: X direita, Z cima, Y em direção à borda superior. Exportação glTF converte (x,y,z) Blender para (x,z,-y) Three.js; não repetir a conversão no loader.

## Dimensões configuráveis

```json
{
  "coverWidth": 0.24,
  "coverDepth": 0.32,
  "coverThickness": 0.003,
  "pageWidth": 0.21,
  "pageDepth": 0.297,
  "pageStackHeight": 0.015,
  "leafWidth": 0.200,
  "bindingWidth": 0.025,
  "screwCount": 3,
  "screwDiameter": 0.008,
  "screwZ": [-0.12, 0, 0.12],
  "referenceLeafCount": 30
}
```

Derivados (`layout`): `hingeX = -coverWidth/2 + bindingWidth = -0.095`; `stackTop = coverThickness + pageStackHeight = 0.018`; `leafThickness = pageStackHeight / referenceLeafCount = 0.0005`.

## Coordenadas locais do livro

Origem: centro da projeção do álbum fechado, na face inferior da contracapa. X varia de -0.12 a +0.12; Z de -0.16 a +0.16. Contracapa ocupa Y=0 a 0.003. Bloco ocupa Y=0.003 a 0.018. Capa ocupa Y=0.018 a 0.021. Folhas centralizadas em Z e ocupando X=-0.105 a +0.105. Faixa fixa de encadernação X=-0.12 a -0.095. Parafusos em X=-0.1075, Y=0.021 (face superior), Z conforme configuração. Cabeças não devem invadir a parte móvel.

```text
Vista superior (Y positivo)
          Z negativo
   +-------------------------+
   | o |                     |
   |   |                     |
   | o |     área móvel      |  X positivo →
   |   |                     |
   | o |                     |
   +-------------------------+
       ^ eixo paralelo a Z
          Z positivo
```

## Hierarquia e pivôs

- BookRoot: origem local acima; escala unitária.
- BackCover, BindingStrip, Screw_01..03: fixos.
- CoverPivot: (-0.095, 0.018, 0); eixo local Z; FrontCover filho com geometria deslocada à direita do pivô. Faixa fixa separada da capa móvel.
- PagePivot_i: (-0.095, 0.003 + (i+0.5)*0.015/N, 0), i=0..N-1 de baixo para cima; N=30 provisório. Cada folha tem faixa presa de 0.010 m e parte móvel de 0.200 m. Espessura de referência 0.015/N. Pivôs independentes da capa.
- Rotação positiva em Z levanta a borda direita. Fechado=0; aberto nominal=PI. Valor implementado (`motion.coverOpenAngle`): 0.82·PI, deixando folga acima da faixa fixa. Não compartilhar pivôs.
- Folhas viradas (`src/animations/leafLayout.js`): a k-ésima folha virada (k=0 a primeira) repousa em `coverOpenAngle − passo·(k+1)`, com `passo = min(0.02·PI, (coverOpenAngle − 0.6·PI)/N)`. A folha mais recente fica sempre por cima das anteriores e nenhuma passa do ângulo da capa; o ângulo nunca fica abaixo de 0.6·PI.
- Implementação: `PagePivot_i` existe apenas para as folhas com conteúdo, de cima para baixo a partir de `stackTop`; o `PageStack` encolhe para manter a altura total (e fica oculto se as N folhas forem conteúdo real). A parte móvel da folha (`leafWidth` = 0.200 m) começa no eixo da dobradiça.
- Coordenadas são locais a BookRoot; posicionamento na cena é responsabilidade do aplicativo.

## Contatos da mão

Pontos de referência no espaço local dos respectivos pivôs, em metros. A fonte única dos valores é `contacts` em `src/config/dimensions.js`:
- CoverGrip: (0.205, 0.003, 0.09), local a `CoverPivot`, sobre a capa móvel, próximo à borda livre.
- PageGrip: (0.195, 0, 0.12), local a cada `PagePivot`, próximo ao canto inferior direito da folha móvel.
- Aproximação: 0.06 m acima do ponto de contato no eixo Y do mundo.
- Afastamento: 0.08 m acima do ponto de soltura no eixo Y do mundo.
- Durante abertura e fechamento, converter o contato local da capa em coordenadas mundiais a cada quadro para a mão acompanhar a rotação. Na folha deformada, a etapa 16 usará a posição efetivamente deformada. Pontos são alvos de referência, não poses definitivas de dedos.
- A mão provisória usa primitivas com proporções relativas a `coverWidth`, centralizadas em `handProxy` no mesmo arquivo de configuração; ela fica oculta com `prefers-reduced-motion`.

## Blender e exportação

Usar Metric, Unit Scale 1. Manter nomes e origens; aplicar escala e rotação das malhas antes de configurar pivôs/rig. Não aplicar localização indiscriminadamente. Exportar GLB com conversão padrão glTF Y-up. `tools/blender/verify_glb.py` verifica nomes, hierarquia, posição do pivô e escala unitária; `src/objects/AlbumLoader.js` repete a validação no navegador (também rotação identidade de BookRoot/CoverPivot) antes de trocar peças.

## Situação

Contrato implementado no livro procedural (etapas 04–10) e no modelo Blender (etapas 11–12). A etapa 14 usa os pontos de contato para uma mão provisória; aceite visual com o GLB e validação física dos contatos continuam pendentes.
