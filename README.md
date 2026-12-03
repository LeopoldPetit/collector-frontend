# collector-frontend

Application web du projet **Collector.shop**, construite avec **React + Vite**. Propose le catalogue public d'articles et l'espace vendeur.

## Rôle dans le projet

- Affiche le **catalogue public paginé** des articles publiés (sans authentification)
- Fournit l'**espace vendeur** : connexion via Keycloak, publication d'un article, suivi du statut après contrôle automatique

## Stack

| Composant | Rôle |
|---|---|
| React + Vite | Interface utilisateur, build rapide |
| Keycloak (OIDC/OAuth2) | Connexion/redirection pour l'espace vendeur |
| [`collector-catalog-api`](https://github.com/LeopoldPetit/collector-catalog-api) | API consommée pour le catalogue et la publication d'articles |

## Pages principales

| Page | Description | Auth |
|---|---|---|
| Catalogue public | Articles publiés avec chargement progressif | Public |
| Connexion vendeur | Redirection vers Keycloak (OIDC) | — |
| Espace vendeur | Formulaire de publication d'un article, suivi du statut | Vendeur (JWT) |

## Backlog (US concernées)

- **US1** — Connexion vendeur via Keycloak, redirection frontend
- **US5** — Page catalogue public consommant `GET /articles?status=published`
- Étape 6 — Formulaire de publication d'article dans l'espace vendeur
- **US6** — Pipeline CI/CD (lint, tests, scan de vulnérabilités)

## Démarrage local

Nécessite l'environnement de développement fourni par [`collector-infra`](https://github.com/LeopoldPetit/collector-infra) (Keycloak) et l'API [`collector-catalog-api`](https://github.com/LeopoldPetit/collector-catalog-api) démarrée.

```bash
npm install
npm run dev
```

Le frontend accepte `VITE_API_URL` et `VITE_KEYCLOAK_URL` à la construction.
Pour utiliser la même image dans plusieurs environnements, remplacer le fichier
public `/runtime-config.js` par un script définissant
`window.__COLLECTOR_CONFIG__ = { apiUrl: "...", keycloakUrl: "..." };`.
Ces URL publiques prennent alors priorité sur les valeurs de construction.
Ne pas y placer de secrets : ce fichier est accessible aux navigateurs.
Le chart `collector-service` prend en charge cette configuration via
`runtimeConfig.apiUrl` et `runtimeConfig.keycloakUrl`.

## Tests

```bash
npm run test
```

La CI exécute aussi `npm test -- --coverage` et transmet le rapport LCOV à
SonarCloud. Elle nécessite le secret GitHub Actions `SONAR_TOKEN`.

## Contrôles avant commit

Installer Python 3 et [pipx](https://pipx.pypa.io/stable/installation/), puis,
à la racine de ce clone :

```bash
pipx install pre-commit  # une seule fois
pre-commit install
pre-commit run --all-files  # contrôle manuel facultatif
```

Le hook contrôle automatiquement les fichiers indexés et bloque le commit en
cas d'échec. Si un contrôle corrige un fichier, vérifier la correction,
l'indexer avec `git add` et relancer le commit. Installer le hook dans chaque
clone. Il vérifie les espaces, fins de fichier et de ligne, la syntaxe YAML,
la taille des fichiers, les marqueurs de conflit et les clés privées ; il ne
remplace pas le lint, les tests ou la CI.

## Documentation liée

Voir le repo [`collector-docs`](https://github.com/LeopoldPetit/collector-docs) pour le plan général, l'architecture détaillée et le backlog complet du projet.
