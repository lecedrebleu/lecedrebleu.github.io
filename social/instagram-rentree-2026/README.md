# Carrousel Instagram — Rentrée 2026

Ce dossier contient la source et les exports du carrousel « À vous de jouer ».

## Régénérer les visuels

Depuis la racine du projet :

```sh
NODE_PATH="/Users/witold/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules" node social/instagram-rentree-2026/render.cjs
```

Les huit PNG de 1080 × 1350 px et la planche d’aperçu sont écrits dans `exports/`.

Le gabarit utilise directement le logo, la photographie et les polices déjà présents dans le projet. Aucun tarif ni aucune durée ne figurent dans les visuels.

La proposition de légende et les textes alternatifs se trouvent dans `publication.md`.
