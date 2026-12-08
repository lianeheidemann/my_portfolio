# Modelo Blender do álbum (etapas 11–12)

![Blender](https://img.shields.io/badge/Blender-4.x-E87D0D?style=flat-square&logo=blender&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-013243?style=flat-square&logo=numpy&logoColor=white)
[![Generate Blender Album](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml/badge.svg?branch=main)](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml)

Modelo modular de álbum conforme o [contrato geométrico](../../docs/3d-contract.md).

## Geração remota (sem instalação local)

1. Abra [Generate Blender Album](https://github.com/lianeheidemann/my_portfolio/actions/workflows/generate-album.yml).
2. Se necessário, selecione Run workflow na branch main.
3. Aguarde o sucesso da execução.
4. Na seção Artifacts, baixe album-blender-glb.

O workflow usa a ação composta [`setup-blender`](../../.github/actions/setup-blender/action.yml), que baixa Blender 4.2 oficial com NumPy integrado no Ubuntu 24.04 e verifica a importação de NumPy antes da exportação. Os artefatos ficam disponíveis por 30 dias. O GLB é recuperado pelo workflow de deploy e publicado com o site; o BLEND permanece no artefato.

## Geração local (opcional)

Com Blender 4.2 (versão usada no CI) e NumPy disponível no Python do Blender, execute na raiz:

```bash
blender -b --python-exit-code 1 --python tools/blender/create_album.py -- public/models
```

| Saída | Finalidade |
| --- | --- |
| album.blend | Modelo editável no Blender |
| album.glb | Modelo glTF binário para integração Three.js |

Verifique o resultado com o mesmo script usado no CI:

```bash
python3 tools/blender/verify_glb.py public/models/album.glb
```

## Contrato e validação

Unidades métricas, escala 1, conversão glTF Y-up padrão. Hierarquia: BookRoot contém BackCover, BindingStrip, Screw_01..03 e CoverPivot; FrontCover é filho de CoverPivot. Pivô esperado no Three.js: (-0.095, 0.018, 0).

`verify_glb.py` verifica cabeçalho GLB, nomes, hierarquia, posição do pivô (TRS ou matriz) e escala unitária; o workflow também confere a existência do BLEND. No navegador, `src/objects/AlbumLoader.js` repete a validação antes de substituir peças. Ainda é necessário o aceite visual de orientação e abertura com o modelo do Blender. Materiais provisórios; folhas e mão não incluídas.

## Roadmap

- [x] Script de modelagem
- [x] Automação de exportação
- [x] Confirmar geração e validação estrutural
- [x] Validar carregamento no Three.js (estrutura e fluxo testados; aceite visual pendente)
- [x] Etapa 12: integração ao portfólio (aceite visual pendente)
- [x] Etapa 13: materiais realistas (aceite visual pendente)

Na primeira execução o BLEND foi salvo, mas a exportação GLB falhou por ausência de NumPy. A distribuição oficial resolveu a falha; a execução 48109885715 concluiu com sucesso. A etapa 12 integra apenas os componentes rígidos, mantendo as folhas procedurais.

## Integração GLB (etapa 12)

O deploy procura o artefato `album-blender-glb` mais recente e não expirado da main (não usa mais um ID de execução fixo), verifica-o com `verify_glb.py` e copia apenas `album.glb` para `public/models/`. Se não houver artefato, regenera com Blender 4.2 e verifica de novo; se falhar, o site mantém o fallback procedural. A origem do modelo é registrada no resumo do job. O GLB não é versionado (`public/models/` no `.gitignore`). Para desenvolvimento local, copie o GLB do ZIP para `public/models/album.glb`.

## Mão feminina — rig editável (preparação da etapa 15)

Fonte: `tools/blender/sources/hand/female_hand.glb` (deep3dstudio, Sketchfab, **CC BY-NC**; consulte `sources/hand/LICENSE`). **Não publicar em portfólio comercial/promocional sem autorização específica do autor.**

O workflow **Generate Hand Rig** roda no `develop`, importa o GLB no Blender 4.2, cria um esqueleto inicial (pulso, palma e três segmentos por dedo), aplica pesos de deformação aproximados e salva `tools/blender/sources/hand/hand_rigged.blend`. Ele também publica o artefato `hand-rigged-blend` com o .blend e o relatório JSON, e versiona os dois arquivos na branch `develop`. A execução [48178409500](https://github.com/lianeheidemann/my_portfolio/actions/runs/48178409500) passou: 4.390 vértices, 17 ossos e comprimento nominal de 0,18 m (estimativa provisória).

Execução local equivalente (Blender 4.2 com NumPy):

```bash
blender -b --python-exit-code 1 --python tools/blender/rig_hand.py
blender -b tools/blender/sources/hand/hand_rigged.blend --python-exit-code 1 --python tools/blender/verify_hand_rig.py
```

**Importante:** a distribuição dos ossos é heurística (eixos PCA da malha) e não equivale a um rig anatômico final. Conferir orientação, posições de cada articulação, texturas e deformation/weight paint em Blender antes de criar clipes; o script não implementa IK/FK nem as quatro animações da etapa 15. Os testes automatizados validam apenas a estrutura. A geração ainda não representa a conclusão da etapa 15 ou aceite visual.


Registro da etapa 15 (08/12/2026): [workflow 48179107272](https://github.com/lianeheidemann/my_portfolio/actions/runs/48179107272) aprovado, quatro clipes e GLB ≤ 2 MB verificados, aceite visual informado pela autora. Uso em testes não comerciais; publicação e recuperação pelo deploy permanecem bloqueadas até confirmação da licença.
