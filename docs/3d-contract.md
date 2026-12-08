# Contrato geométrico 3D — Etapa 03

Todas as medidas abaixo são provisórias, não medições de um álbum físico. Unidade: metro. Sistema destro. Three.js: X direita, Y cima, Z em direção à borda inferior do álbum. Blender: X direita, Z cima, Y em direção à borda superior. Exportação glTF converte (x,y,z) Blender para (x,z,-y) Three.js; não repetir a conversão no loader.

## Dimensões configuráveis

```json
{
  "coverWidth": 0.24,
  "coverDepth": 0.32,
  "coverThickness": 0.003,
  "pageWidth": 0.21,
  "pageDepth": 0.297,
  "pageStackHeight": 0.015,
  "bindingWidth": 0.025,
  "screwCount": 3,
  "screwDiameter": 0.008,
  "screwZ": [-0.12, 0, 0.12],
  "referenceLeafCount": 30
}
```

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
- Rotação positiva em Z levanta a borda direita. Fechado=0; aberto nominal=PI. A abertura real e as folgas serão validadas nas etapas 04–06; ajustar ângulo final para evitar interpenetração com a faixa e folhas já viradas. Não compartilhar pivôs.
- Coordenadas são locais a BookRoot; posicionamento na cena é responsabilidade do aplicativo.

## Contatos da mão

Pontos de referência no espaço local dos respectivos pivôs, em metros:
- CoverGrip: (0.205, 0.003, 0.09), sobre a capa móvel, próximo à borda livre.
- PageGrip: (0.195, 0, 0.12), próximo ao canto inferior direito da folha móvel.
- Aproximação: 0.06 m acima do ponto de contato em Y do livro fechado.
- Afastamento: 0.08 m acima do ponto de soltura.
- Durante a animação, converter o contato local em coordenadas mundiais; na folha deformada usar a posição efetivamente deformada. Pontos são alvos de referência, não poses definitivas de dedos.

## Blender e exportação

Usar Metric, Unit Scale 1. Manter nomes e origens; aplicar escala e rotação das malhas antes de configurar pivôs/rig. Não aplicar localização indiscriminadamente. Exportar GLB com conversão padrão glTF Y-up. Verificar escala unitária, orientação, nomes e pivôs em exportação de teste antes de modelagem detalhada.

## Aceite e limites

Contrato documental; nenhuma mudança na cena, nenhuma modelagem ou animação nesta etapa. O bloco da etapa 02 continua provisório e não usa estas dimensões. A etapa 04 deve ajustar enquadramento à escala métrica. Conferir dimensões, eixo de abertura, faixa fixa e contatos em protótipo antes de animar a mão. Build e validação visual não executados nesta etapa.
