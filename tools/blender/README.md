# Etapa 11 — Modelo modular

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

O workflow instala Blender e python3-numpy no Ubuntu 24.04 e verifica a importação de NumPy antes da exportação. Os artefatos ficam disponíveis por 30 dias. Não são automaticamente enviados ao repositório ou ao GitHub Pages.

## Geração local (opcional)

Com Blender 4.x e NumPy disponível no Python do Blender, execute na raiz:

```bash
blender -b --python-exit-code 1 --python tools/blender/create_album.py -- public/models
```

| Saída | Finalidade |
| --- | --- |
| album.blend | Modelo editável no Blender |
| album.glb | Modelo glTF binário para futura integração Three.js |

## Contrato e validação

Unidades métricas, escala 1, conversão glTF Y-up padrão. Hierarquia: BookRoot contém BackCover, BindingStrip, Screw_01..03 e CoverPivot; FrontCover é filho de CoverPivot. Pivô esperado no Three.js: (-0.095, 0.018, 0).

O workflow verifica cabeçalho GLB, existência dos arquivos, nomes, hierarquia e posição do pivô. Ainda é necessário validar escala, orientação, abertura e carregamento no GLTFLoader. Materiais provisórios; folhas e mão não incluídas.

## Roadmap

- [x] Script de modelagem
- [x] Automação de exportação
- [ ] Confirmar geração e validação estrutural
- [ ] Validar carregamento no Three.js
- [ ] Etapa 12: integração ao portfólio
- [ ] Etapa 13: materiais realistas

Na primeira execução o BLEND foi salvo, mas a exportação GLB falhou por ausência de NumPy. A dependência foi adicionada ao workflow; consulte a execução mais recente para confirmar o resultado. Não substitua o livro atual nesta etapa.
