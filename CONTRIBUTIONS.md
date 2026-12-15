# Contribuciones / Contributions

[Índice por versión / Version index](RELEASE_NOTES.md) → [registros por fecha / dated records](docs/changes/).

ES · Cada enlace identifica un cambio. Abre el registro para consultar responsable, colaboradores, funciones, modelos y pruebas. Para buscar por persona o modelo y resolver `git` y `github`, ejecuta lo siguiente en main tras la fusión. Usa el primer SHA de incorporación para consultar el PR y su pestaña Commits. Antes de fusionar usa la rama y el PR abierto.

EN · Each link identifies a change. Open its record for the owner, collaborators, roles, models and tests. To search by contributor or model and resolve `git` and `github`, run the following on main after merge. Use the original addition SHA to find the PR and its Commits tab. Before merge use the branch and open PR.

```sh
git grep -i -e "$name" -- 'docs/changes/*.md'
git log --follow --format='%H %as %an %s' -- "docs/changes/$id.md"
gh api "repos/{owner}/{repo}/commits/$sha/pulls" --jq '.[].html_url'
git tag --contains "$sha"
```

ES · Para cambios anteriores al protocolo, consulta [Git](https://github.com/thedevhub-uea/billar-2026/commits/main/) y los PR originales sin inferir uso de IA.
EN · For earlier changes use [Git](https://github.com/thedevhub-uea/billar-2026/commits/main/) and original PRs without inferring AI involvement.

## Distribución compilada / Compiled distribution

[2026-12-15-compiled-dist](docs/changes/2026-12-15-compiled-dist.md) · [Ejecución y regeneración / Run and rebuild](docs/compiled-dist.md)

[2026-12-15-production-base](docs/changes/2026-12-15-production-base.md) · [Despliegue en subdirectorios / Subdirectory deployment](docs/compiled-dist.md)
