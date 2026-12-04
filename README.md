# Ciel — prototype météo

Application météo multi-écrans : aujourd'hui, recherche, fiche d'un lieu, détail
d'une journée, villes suivies et réglages. React, Vite, Tailwind, données Open-Meteo.

```bash
npm install
npm run dev
```

Routes : `#/`, `#/recherche`, `#/lieu`, `#/jour`, `#/villes`, `#/parametres`.

## Vérifier

```bash
npm run lint
npm test
npm run build
```

## L'usine

Le dépôt suit une usine agentique : un besoin en une phrase donne une Pull Request
testée, relue avant merge.

```text
Idée -> Architecte -> Builder -> Reviewer -> Pull Request -> validation humaine
         (plan)      (code + tests   (audit,
                      jusqu'au vert)  nettoyage)
```

Prérequis : Claude Code, GitHub CLI connecté (`gh auth login`).

```text
/factory ajouter une API de gestion de tâches
/retro
```

`/factory` crée la branche, fait le plan, le code et les tests, l'audit, puis ouvre la PR.
`/retro` propose des améliorations des règles de l'usine.

Règles dans [CLAUDE.md](CLAUDE.md) : aucun emoji, code minimal, explications minimales,
l'essentiel d'abord.
