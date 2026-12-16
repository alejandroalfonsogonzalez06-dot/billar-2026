# Pocket Chaos · Notas de versión / Release notes

## Unreleased

### Added / Añadido

- [2026-12-16-rules-scoring-cpu](docs/changes/2026-12-16-rules-scoring-cpu.md) — Se añaden reglas locales de bola 8, puntuación de Run y CPU basada en IGNITE con Worker; la integración de duelo espera la variante/rack de A1. / Add local 8-ball rules, Run scoring and an IGNITE-backed CPU Worker; duel integration awaits A1's table variant and rack.
- [2026-12-15-reality](docs/changes/2026-12-15-reality.md) — El juego y el sandbox comparten la física y los gráficos 3D de Billiards Reality. / The game and sandbox share Billiards Reality physics and 3D graphics.

### Changed / Modificado

- [2026-12-16-ignite-saneamiento](docs/changes/2026-12-16-ignite-saneamiento.md) — El motor de Billiards Reality pasa a llamarse IGNITE, queda autocontenido en src/ignite y se conecta al juego solo desde src/adapters/ignite. / The Billiards Reality engine is renamed IGNITE, kept self-contained in src/ignite and connected to the game only from src/adapters/ignite.
- [2026-12-15-compiled-dist](docs/changes/2026-12-15-compiled-dist.md) — La distribución incluye el juego y el sandbox listos para servir por HTTP. / The distribution includes the game and sandbox ready to serve over HTTP.

### Fixed / Corregido

- [2026-12-15-production-base](docs/changes/2026-12-15-production-base.md) — El juego, el sandbox y la PWA funcionan en subdirectorios. / The game, sandbox and PWA work in subdirectories.

### Removed / Eliminado

### Security / Seguridad

### Performance / Rendimiento

### Documentation / Documentación

- [2026-12-15-governance](docs/changes/2026-12-15-governance.md) — Se exige un registro bilingüe por PR con autoría, pruebas y uso de IA. / Each PR requires a bilingual record of authorship, tests and AI use.
- [2026-12-15-rules-cpu-session](docs/changes/2026-12-15-rules-cpu-session.md) — Se documenta la sesión para terminar las reglas y jugar contra la CPU. / The session to finish the rules and play against the CPU is documented.

### Breaking Changes / Cambios incompatibles
