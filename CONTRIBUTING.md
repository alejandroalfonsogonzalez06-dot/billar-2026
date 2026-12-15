# Pocket Chaos · Protocolo común / Common policy

## Español

1. Toda persona y todo agente, con cualquier herramienta, debe leer AGENTS.md y este protocolo antes de editar. Revisa estado, ramas, historial, documentación y arquitectura. Conserva el trabajo ajeno, las atribuciones y los contratos. Sigue el [flujo del club](docs/flujo-de-trabajo.md).
2. Trabaja en rama. Cada PR, incluidos los automatizados, añade un [registro](docs/changes/README.md) por cambio relevante. Actualízalo durante la revisión. Solo se eximen PR limitados a la guía docs/changes/README.md para aclarar el formato sin cambiar el producto. Un bot necesita responsable humano. Si se desconoce, indica `unknown` y consigue responsable antes de fusionar. Nunca inventes datos. Usa `unknown` para datos desconocidos y `none` cuando no proceda. No incluyas datos personales innecesarios.
3. Distingue al responsable de colaboradores y agentes. Detalla funciones, herramientas, proveedores, modelos y esfuerzo conocido. Explica motivación, decisiones, componentes, riesgos, incompatibilidades y limitaciones. Ejecuta las pruebas aplicables y registra comandos, resultados reales y bloqueos.
4. En [Unreleased](RELEASE_NOTES.md) añade bajo Type la línea exacta indicada abajo por cada registro. Para incompatibilidades usa Breaking Changes y explica la migración. Conserva el historial publicado. Consulta el [índice](CONTRIBUTIONS.md) para PR y SHA derivados.
5. Prepara commits pequeños en inglés imperativo. Ejecuta los comandos de abajo tras el commit y antes del push. Abre PR a main con la plantilla y solicita revisión de otro grupo y de CODEOWNERS. Sin fallos, hilos abiertos ni push directo. CI compara árboles Git, comprueba estructura y enlaces. El revisor verifica veracidad, traducciones, cobertura del diff, licencias y procedencia.
6. Importaciones solo al integrar. En Origin enlaza un inventario con proyecto, repositorio si existe, rama, SHA, commits, fechas, autores, colaboradores y modelos originales. Conserva documentos, notas e historial originales en un directorio de procedencia separado. Enumera funciones y pruebas declaradas en origen. El registro local identifica por separado fecha, responsables, adaptaciones, pruebas posteriores y PR de integración.
7. SemVer de package.json (actualmente 0.1.0). MAJOR rompe compatibilidad, MINOR añade funciones compatibles, PATCH corrige errores compatibles. Reinicia componentes inferiores a cero. Usa none para mantenimiento sin efecto público. Versiona contratos y motor por separado según shared/version.ts. En el PR de publicación actualiza package.json, mueve el bloque anterior a una sección vX.Y.Z fechada conservando categorías y enlaces, y deja Unreleased con las ocho categorías y el registro administrativo del PR. Tras fusionar, etiqueta el SHA revisado y publica sus notas bilingües con los comandos inferiores.

## English

1. Every human and agent using any tool must read AGENTS.md and this policy before editing. Inspect status, branches, history, documentation and architecture. Preserve others’ work, attribution and contracts. Follow the [club workflow](docs/flujo-de-trabajo.md). Use grupo-N/short-description for group branches, notify all groups about shared changes, use English code and comments, localize player text, document asset origins and licenses and avoid mandatory paid services.
2. Work on a branch. Every PR including automation adds a [record](docs/changes/README.md) per relevant change. Update it during review. Only changes confined to docs/changes/README.md are exempt to clarify format without affecting the product. Bots need a human owner. If unknown, state `unknown` and obtain an owner before merge. Never fabricate data. Use `unknown` for missing facts and `none` where inapplicable. Minimize personal data.
3. Separate the accountable human from collaborators and agents. Specify roles, tools, providers, models and known reasoning effort. Explain motivation, decisions, components, risks, incompatibilities and limitations. Run applicable tests and record commands, actual outcomes and blockers.
4. Under Type in [Unreleased](RELEASE_NOTES.md) add the exact line below per record. For incompatible changes use Breaking Changes and explain migration. Preserve published history. See the [index](CONTRIBUTIONS.md) for derived PRs and SHAs.
5. Make small English imperative commits. Run the commands below after commit and before push. Open a templated PR to main and request cross-group and CODEOWNERS review. Resolve failures and threads. Never push directly. CI compares Git trees and checks structure and links. Reviewers verify truth, translations, diff coverage, licenses and provenance.
6. Import only at integration. Link Origin to a manifest of original project, repository if available, branch, SHA, commits, dates, authors, collaborators and models. Preserve source documents, notes and history in a separate provenance directory. List features and reported upstream tests. The local record separately identifies integration date, owners, adaptations, post-integration tests and PR.
7. Apply SemVer to package.json (currently 0.1.0). MAJOR breaks compatibility, MINOR adds compatible features, PATCH fixes compatible bugs. Reset lower components to zero. Use none for maintenance without public impact. Version contracts and engine independently per shared/version.ts. In a release PR update package.json, move prior entries into a dated vX.Y.Z section preserving categories and links, and leave all eight headings and the administrative PR record in Unreleased. After merge tag the reviewed SHA and publish its bilingual notes as below.

## Formato y comandos / Format and commands

`- [ID](docs/changes/ID.md) — ES / EN`

```sh
git fetch origin main
python3 -B -m unittest discover -s scripts
python3 -B scripts/contributions.py origin/main
pnpm check && pnpm format:check
(cd backend && DJANGO_DEBUG=true python3 manage.py test)
```

Solo publicación / Release only (tag=vX.Y.Z, sha=commit, notes=extracto bilingüe / bilingual excerpt)

```sh
git tag -a "$tag" "$sha" -m "$tag"
git push origin "$tag"
gh release create "$tag" --verify-tag --notes-file "$notes"
```

## Administración / Administration

ES · Tras fusionar y ejecutar CI, en Settings → Rules → Rulesets → Protección de main, conserva PR, una aprobación de propietarios, invalidación al subir cambios y bloqueo de borrado y force push. Exige resolución de conversaciones, rama actualizada y checks de GitHub Actions `frontend`, `backend`, `secrets`, `contributions`. Revisa excepciones, elimina bypass injustificados, guarda y verifica con otro PR. Santiago Fernández Sánchez (@S-Santiago) es responsable principal. Se conserva al copropietario existente para revisión independiente, incluido el protocolo.

EN · After merge and CI, open Settings → Rules → Rulesets → Protección de main. Keep mandatory PRs, one owner approval, stale approval dismissal and deletion and force push blocks. Require resolved conversations, up-to-date branches and GitHub Actions checks `frontend`, `backend`, `secrets`, `contributions`. Audit exceptions, remove unjustified bypasses, save and verify on another PR. Santiago Fernández Sánchez (@S-Santiago) is primary owner. The existing co-owner remains for independent review including policy changes.
