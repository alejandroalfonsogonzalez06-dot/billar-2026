# Guía de revisión / Review guide

| Consulta / Question | Archivos / Files |
|---|---|
| Alcance y procedencia / Scope and origin | INTEGRATION_REPORT.md, CONTRIBUTION_HISTORY.md, CHANGELOG.md, git.txt, revision.txt |
| Diseño y extracción / Design and extraction | ARCHITECTURE.md, POCKET_CHAOS_READINESS.md, tree.txt |
| Lógica crítica / Core logic | src/sim/world.ts, cloth.ts, net.ts, cue.ts, replay.ts, table.ts |
| Render y selección / Rendering and selection | src/view/render.ts, coverage.ts, fibers.ts, fiber-material.ts, baize.ts, wear.ts, uniforms.ts, basket.ts, src/equipment.ts, src/ui/interface.ts |
| Pruebas / Tests | TESTING.md, evidence/integration/status.txt, test*.log, offline.json, switches.json, memory.json, tests.json, main-*.log |
| Cobertura / Coverage | FIBERS.md, EQUIPMENT_RECONSTRUCTION.md, PHYSICS.md, RENDERING.md, *-gpu.json |
| Rendimiento / Performance | BENCHMARKS.md, *-benchmark.json, *-solo.log |
| Recursos / Assets | ASSETS.md, assets.txt, dependencies.tsv, package-lock.json, public/THREE-LICENSE.txt |
| Imágenes / Images | evidence.txt, evidence/integration/comparison.jpg, frames.json |
| Integridad / Integrity | SHA256SUMS, rebuild.log |

Las rutas cortas de resultados se resuelven desde evidence/integration. El inventario completo incluye evidencias del ZIP completo. Para examinar el código, extraer el ZIP Source. Los SHA del manifiesto excluyen el propio manifiesto. Las licencias proceden del lockfile. No se distribuyen referencias privadas.

Short result paths are relative to evidence/integration. The inventory includes evidence from the full ZIP. Extract Source to inspect code. The hash list excludes itself. License metadata comes from the lockfile. Private reference images are excluded.
