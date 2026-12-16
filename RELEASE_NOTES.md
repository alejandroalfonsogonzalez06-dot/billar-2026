# Pocket Chaos · Notas de versión / Release notes

## Unreleased

### Added / Añadido

- [2026-12-15-reality](docs/changes/2026-12-15-reality.md) — El juego y el sandbox comparten la física y los gráficos 3D de Billiards Reality. / The game and sandbox share Billiards Reality physics and 3D graphics.

### Changed / Modificado

- [2026-12-16-sandbox-oficial](docs/changes/2026-12-16-sandbox-oficial.md) — Al abrir la URL se entra directamente en la mesa de IGNITE, que ahora se llama Pocket Chaos, y el panel de desarrollo pasa a debug.html. / Opening the URL goes straight into the IGNITE table, now named Pocket Chaos, and the development panel moves to debug.html.
- [2026-12-16-ignite-saneamiento](docs/changes/2026-12-16-ignite-saneamiento.md) — El motor de Billiards Reality pasa a llamarse IGNITE, queda autocontenido en src/ignite y se conecta al juego solo desde src/adapters/ignite. / The Billiards Reality engine is renamed IGNITE, kept self-contained in src/ignite and connected to the game only from src/adapters/ignite.
- [2026-12-15-compiled-dist](docs/changes/2026-12-15-compiled-dist.md) — La distribución incluye el juego y el sandbox listos para servir por HTTP. / The distribution includes the game and sandbox ready to serve over HTTP.

### Fixed / Corregido

- [2026-12-15-production-base](docs/changes/2026-12-15-production-base.md) — El juego, el sandbox y la PWA funcionan en subdirectorios. / The game, sandbox and PWA work in subdirectories.

### Removed / Eliminado

- [2026-12-16-remove-unused-engines](docs/changes/2026-12-16-remove-unused-engines.md) — Se retiran el motor de física propio, el render 2D, las cámaras, el input y la demo de gráficos, que el juego no usaba. / The own physics engine, the 2D render, cameras, input and graphics demo that the game did not use are removed.
- [2026-12-16-ignite-dead-code](docs/changes/2026-12-16-ignite-dead-code.md) — Se elimina código sin uso en IGNITE y en el motor del juego. / Unused code is removed from IGNITE and the game engine.
### Security / Seguridad

### Performance / Rendimiento

### Documentation / Documentación

- [2026-12-15-governance](docs/changes/2026-12-15-governance.md) — Se exige un registro bilingüe por PR con autoría, pruebas y uso de IA. / Each PR requires a bilingual record of authorship, tests and AI use.
- [2026-12-15-rules-cpu-session](docs/changes/2026-12-15-rules-cpu-session.md) — Se documenta la sesión para terminar las reglas y jugar contra la CPU. / The session to finish the rules and play against the CPU is documented.

### Breaking Changes / Cambios incompatibles
