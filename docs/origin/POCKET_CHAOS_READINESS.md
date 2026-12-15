# Preparación para Pocket Chaos / Pocket Chaos readiness

## Español

**Separación viable por etapas.** El sandbox es una aplicación de navegador con TypeScript, módulos ES2022, Three.js 0.180.0 y WebGL 2. esbuild empaqueta JS y CSS. Web Audio es opcional. Swift y WebKit solo intervienen en macOS. El juego no necesita servidor. El destino no se ha consultado y su arquitectura es desconocida.

1. Extraer primero src/sim. World.advance consume tiempo, acumula fracciones y resuelve pasos de frecuencia e iteraciones configurables. Ball, Net, Cloth y cue.ts comparten geometría de table.ts y vectores de Three. Comparar trayectorias e impactos con los mismos ajustes, orden y pasos. La repetición local no garantiza igualdad binaria entre plataformas.
2. Versionar entradas Shot, eventos Impact y estado. replay.ts guarda vectores, cuaterniones, redes, campo activo, historial y reloj mediante una función de restauración en memoria. Para guardar partidas se necesita un formato de datos, validación y pruebas de ida y vuelta. No existe API pública estable. Las variables de main.ts con test=1 son instrumentos de prueba.
3. Separar View.frame y View.equip del DOM y de config. uniforms.ts conecta el campo físico con baize.ts y fiber-material.ts. coverage.ts planifica instancias. equipment.ts decide acabados sin alterar World. Para otros tamaños habría que parametrizar bandas, bocas, mallas, coordenadas del desgaste y la planificación. Conservar las pruebas de colisionadores.
4. Delegar el reloj, eventos y preferencias al anfitrión. app.ts controla requestAnimationFrame y recarga ante restauración de contexto. ui/input.ts instala oyentes globales. Encapsular cancelación y desmontaje, liberar audio, texturas, materiales, geometrías, destinos y oyentes al cerrar. Las dos mesas y los dos tacos se almacenan en caché durante la sesión. La estabilidad al alternar no valida ciclos de montaje.
5. Conservar escenarios y diagnósticos como banco de pruebas separado. Evaluar presupuesto GPU, cancelación de trabajos parciales, compatibilidad del navegador, licencias y requisitos de sincronización antes de ofrecer adaptadores. La asistencia de F8 debe seguir accesible. No existe integración con el destino.

## English

**A staged extraction is feasible.** The offline sandbox uses TypeScript, ES2022 modules, Three.js 0.180.0, WebGL 2 and esbuild for JS and CSS. Web Audio is optional. Only macOS uses Swift and WebKit. The target was not accessed and its architecture is unknown.

1. Extract src/sim first. World.advance accumulates time and runs configurable fixed steps and iterations. Ball, Net, Cloth and cue.ts use table.ts geometry and Three vectors. Compare trajectories and impacts at equal settings, ordering and steps. Local replay does not guarantee bitwise cross-platform determinism.
2. Version Shot inputs, Impact events and state. replay.ts captures vectors, quaternions, nets, active field, history and clocks in a restore closure. Saved games need a data format, validation and round-trip tests. There is no stable public API. The test=1 globals in main.ts are instrumentation.
3. Separate View.frame and View.equip from DOM and config. uniforms.ts connects the physical field to baize.ts and fiber-material.ts. coverage.ts plans instances. equipment.ts selects finishes independently of World. Other sizes require parameterized rails, pockets, meshes, damage coordinates and planning. Retain collider tests.
4. Let the host own scheduling, events and preferences. app.ts uses requestAnimationFrame and reloads after context restoration. ui/input.ts registers global listeners. Add cancellation and teardown for audio, textures, materials, geometry, targets and listeners. Both tables and cues are cached for the session. Switching stability does not validate repeated mounting.
5. Keep scenarios and diagnostics as a separate test harness. Evaluate GPU budgets, partial frame cancellation, browser support, licensing and synchronization requirements before providing adapters. Preserve access to F8. No target integration has been implemented.
