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

O workflow baixa Blender 4.2 oficial com NumPy integrado no Ubuntu 24.04 e verifica a importação de NumPy antes da exportação. Os artefatos ficam disponíveis por 30 dias. O GLB é recuperado pelo workflow de deploy e publicado com o site; o BLEND permanece no artefato.

## Geração local (opcional)

Com Blender 4.x e NumPy disponível no Python do Blender, execute na raiz:

```bash
blender -b --python-exit-code 1 --python tools/blender/create_album.py -- public/models
```

| Saída | Finalidade |
| --- | --- |
| album.blend | Modelo editável no Blender |
| album.glb | Modelo glTF binário para integração Three.js |

## Contrato e validação

Unidades métricas, escala 1, conversão glTF Y-up padrão. Hierarquia: BookRoot contém BackCover, BindingStrip, Screw_01..03 e CoverPivot; FrontCover é filho de CoverPivot. Pivô esperado no Three.js: (-0.095, 0.018, 0).

O workflow verifica cabeçalho GLB, existência dos arquivos, nomes, hierarquia e posição do pivô. Ainda é necessário validar escala, orientação, abertura e carregamento no GLTFLoader. Materiais provisórios; folhas e mão não incluídas.

## Roadmap

- [x] Script de modelagem
- [x] Automação de exportação
- [x] Confirmar geração e validação estrutural
- [ ] Validar carregamento no Three.js
- [x] Etapa 12: integração ao portfólio (aceite visual pendente)
- [ ] Etapa 13: materiais realistas

Na primeira execução o BLEND foi salvo, mas a exportação GLB falhou por ausência de NumPy. A distribuição oficial resolveu a falha; a execução 48109885715 concluiu com sucesso. A etapa 12 integra apenas os componentes rígidos, mantendo as folhas procedurais.

## Integração GLB (etapa 12)

O deploy recupera o artefato validado da execução [48109885715](https://github.com/lianeheidemann/my_portfolio/actions/runs/48109885715) e copia apenas `album.glb` para `public/models/` antes do build. Se o artefato expirar, tenta regenerar com Blender 4.2. Se falhar, o site mantém o fallback procedural. O GLB não é versionado na branch. O GLTFLoader preserva o pivô animado e as folhas existentes; não aplica conversão adicional de eixos. Para desenvolvimento local, copie o GLB do ZIP para `public/models/album.glb`. Aceite visual de abrir, fechar e folhear ainda pendente.
