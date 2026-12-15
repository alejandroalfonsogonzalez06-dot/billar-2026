## Título (ES)

Pocket Chaos · Sesión de reglas completas y duelo contra la CPU

## Título (EN)

Pocket Chaos · Complete Rules and CPU Duel Session

## Descripción (ES)

Sesión de trabajo para sustituir las reglas, la puntuación, las rondas y la CPU de prueba por las reales y poder jugar una partida completa contra la máquina. Recoge qué hay hecho, qué falta, qué decisiones hay que tomar antes de programar y qué necesita cada área para llegar al objetivo.

## Descripción (EN)

Working session to replace the placeholder rules, scoring, rounds and CPU with the real ones and play a complete match against the machine. It records what is done, what is missing, which decisions must be made before coding and what each area needs to reach the goal.

## Contenido (MD) ES

### Objetivo de la sesión

Al terminar la sesión se puede abrir el juego, elegir un duelo de **bola 8** o de **bola 9**, elegir el nivel de la CPU (fácil, normal o difícil) y jugar la partida entera hasta que alguien gane, con las reglas reales. Además, el modo Run puntúa los tiros con las reglas reales de puntuación y de rondas.

El trabajo se divide en dos entregas:

- **Entrega A · Jugable.** Duelo clásico contra la CPU (bola 8 y bola 9).
- **Entrega B · Reglas completas.** Puntuación Chaos, reglas reales del Run (tiros, objetivos, recarga y monedas) y Duelo Chaos.

### Punto de partida

**Comprobado con las pruebas actuales:** `pnpm check` pasa con 142 tests, el backend con 16 y los scripts con 7. Todo lo que existe funciona, pero las pruebas no cubren reglas, puntuación ni CPU porque son piezas de prueba.

| Ya está hecho | Todavía es de prueba |
|---|---|
| Física y gráficos 3D reales (Billiards Reality), cámaras, apuntado, tiro y cámara lenta | **Reglas** (`MockRules`) |
| Motor de partida: fases, turnos, bola en mano, turno de la CPU y fin de partida (`src/engine/game-engine.ts`, líneas 389-426) | **Puntuación** (`MockScoring`) |
| Guardado local y sincronización con el servidor | **Rondas y economía** (`MockRun`) |
| Rack real de bola 9 y de triángulo de 15 bolas (`src/physics/rack.ts`) | **CPU** (`MockCpu`, tira al azar) |

- Las cuatro piezas de prueba viven en `src/engine/mocks/index.ts` y se enchufan en `src/app.ts` (línea 98). **No existen** `src/rules`, `src/scoring`, `src/ai` ni `src/run`.
- El duelo solo se puede iniciar desde el panel temporal (`src/debug/debug-panel.ts`, línea 74). No hay menú de duelo.

### Hallazgos que condicionan el trabajo

Estos puntos salen de leer el código y obligan a tomar decisiones antes de programar:

1. **Solo existe un rack de duelo y es de bola 9.** `createRack` coloca 9 bolas en rombo para `duel` y 15 en triángulo para `run`. No hay forma de pedir un duelo de bola 8, y el Run siempre usa el triángulo aunque `docs/04-reglas-y-diseno.md` dice que los actos 2 y 4 usan la mesa Clásico.
2. **Las reglas no tienen memoria.** `RulesPort.evaluate()` recibe solo el tiro actual. En bola 8 hay que recordar quién tiene lisas y quién rayadas.
3. **La CPU no sabe qué bolas puede tocar.** `CpuPort.chooseShot(state, level)` no recibe el grupo asignado ni la bola objetivo, y sin eso no puede tirar legalmente en bola 8 ni en bola 9.
4. **Una bola que cae de la mesa no genera evento.** La física solo la marca como `potted` en el estado final (`src/reality/game-physics.ts`, línea 97). Las reglas deben detectarla comparando el estado anterior y el posterior.
5. **El orden de los ids en `ball_collision` no está garantizado.** La blanca puede ser `a` o `b`. La regla del primer contacto debe comprobar los dos.
6. **El duelo no puntúa.** `evaluateDuelShot` nunca llama a la puntuación, y `ScoreInput` exige un `RunState`, que un duelo no tiene.
7. **Chaos Clear no puede ganar la ronda.** `RunPort.roundStatus(run, after)` no recibe el desglose de puntuación, así que no puede saber que hubo Chaos Clear.
8. **El coste de un tiro no está medido.** La simulación es síncrona y el HANDOFF lo marca como pendiente. La CPU solo dispone de 2 s (RNF-04) y todo su diseño depende de esa cifra.

### Qué toca ahora

#### Fase 0 · Antes de programar

| Tarea | Resultado |
|---|---|
| **0.1 Medir un tiro.** Cronometrar `gamePhysics.simulate` con tiros típicos y extremos | Milisegundos por tiro, anotados en la tarea. Decide cuántos tiros candidatos puede probar la CPU |
| **0.2 Cerrar las decisiones abiertas** de la sección «Decisiones abiertas» | Reglas escritas en `docs/06-decisiones.md` |
| **0.3 Ampliar el contrato** (hallazgos 1, 2, 3, 6 y 7) y avisar a todos los grupos | `CONTRACTS_VERSION` subida y cambios documentados en `docs/05-arquitectura-y-contratos.md` |

Cambios de contrato que hay que acordar (propuesta):

- Una **variante de mesa** (`eightBall` / `nineBall`) que seleccione el rack, además de `GameMode`.
- Un **estado de reglas** que el motor guarda y devuelve a `evaluate()` (por ejemplo, el grupo de cada jugador). Debe entrar en el guardado, con su migración de `src/storage/save-schema.ts`.
- Un **contexto para la CPU** con las bolas que puede tocar de forma legal.
- Una forma de puntuar un duelo sin `RunState` (racha propia por jugador).
- Que `roundStatus` o `applyShot` conozcan el Chaos Clear.

#### Entrega A · Duelo jugable contra la CPU

**A1 · Racks de bola 8 y bola 9.**
Añadir el rack de bola 8 (triángulo de 15 bolas, 8 en el centro, una lisa y una rayada en las esquinas traseras) y mantener el de bola 9. *Hecho cuando:* ambos racks salen con la misma semilla de forma idéntica y se prueban con tests.

**A2 · Reglas de bola 8 (`src/rules`).**
Lógica pura, sin depender de gráficos. Debe resolver:
- Asignación de lisas (1-7) o rayadas (9-15) con la primera bola embocada de forma legal.
- Faltas: embocar la blanca, no tocar ninguna bola, tocar primero una bola del rival o la 8 antes de tiempo (`wrong_ball_first`), y no tocar banda tras el contacto (`no_cushion_after_contact`).
- La 8: solo se juega cuando ya no quedan bolas propias. Meterla antes de tiempo, o junto con la blanca, hace perder.
- Mantener el turno al embocar de forma legal. Tras una falta, bola en mano para el rival.

**A3 · Reglas de bola 9.**
Hay que tocar primero la bola de número más bajo. Gana quien emboca la 9 de forma legal. Mismas faltas y bola en mano. *Hecho cuando* A2 y A3 pasan una batería de casos: cada falta y cada victoria tiene al menos un test, incluidos los casos límite (bola 8 y blanca a la vez, bola fuera de la mesa, 9 en el saque).

**A4 · CPU real (`src/ai`).**
1. Buscar bolas que se pueden meter y en qué tronera, y descartar los tiros imposibles.
2. Simular con la física real varias fuerzas y efectos para cada tiro posible, puntuar el resultado y quedarse con el mejor.
3. Añadir un error de puntería intencionado, mayor cuanto más fácil sea el nivel.
4. Colocar la blanca cuando le toca bola en mano.
5. Ejecutarse en un Web Worker con límite de 2 s y, si algo falla, hacer al menos un tiro legal. Es necesario comprobar que la simulación funciona dentro del Worker. Las pruebas actuales corren en Node, lo que sugiere que no necesita el DOM, pero no está verificado.

*Hecho cuando:* decide en 2 s o menos sin congelar la pantalla y, en una herramienta que enfrente CPU contra CPU muchas veces, la difícil le gana a la fácil casi siempre.

**A5 · Interfaz del duelo.**
Elegir bola 8 o bola 9 y el nivel de la CPU desde un menú real (hoy solo existe el panel temporal), indicar de quién es el turno y qué grupo tiene cada jugador, avisar de cada falta con texto localizado, permitir colocar la blanca con bola en mano y mostrar la pantalla de victoria o derrota. *Hecho cuando* una persona que no conoce el proyecto puede jugar un duelo sin tocar el panel temporal.

**A6 · Pruebas y comprobación final.**
Tests de reglas, de la CPU (siempre devuelve un tiro legal) y del motor con las piezas reales. Una partida completa de punta a punta, repitiendo Shoot, recarga y guardado a mitad de partida. *Hecho cuando* `pnpm check` y `pnpm format:check` pasan.

#### Entrega B · Reglas completas

**B1 · Puntuación (`src/scoring`).** Se escribe primero el conjunto de casos de prueba y después el código.
- Puntos por bola: `(100 + 25 × bandas) × factorOrden`. Se cuentan como máximo 4 bandas. Si la bola no entra, no suma. Los rebotes de la blanca no cuentan.
- Multiplicador por bolas embocadas en el mismo tiro (×N).
- Racha de orden (+0,2 por continuación). Se conserva entre tiros, un tiro sin embocar no la rompe y una falta sí. Si entran varias bolas, se ordenan por el instante de entrada y, en caso de empate, por número.
- Chaos Clear: ×3 adicional al embocar de golpe todas las bolas restantes, siendo al menos 3.
- El desglose se entrega completo para poder mostrarlo en pantalla. El hueco de multiplicadores de cartas, amuletos y bolas especiales queda vacío y preparado, porque esos poderes están fuera de esta sesión.

**B2 · Reglas reales del Run (`src/run`).**
- 8 tiros en Americano y 6 en Clásico, y la mesa que toca en cada acto.
- Tabla de objetivos de `docs/04-reglas-y-diseno.md` (apartado 3.4).
- Fin de ronda ganada al alcanzar el objetivo o con Chaos Clear. Fin de la partida si se acaban los tiros.
- Recarga: si se vacía la mesa y quedan tiros, se vuelven a colocar las bolas con el rack de la mesa actual.
- Monedas: 3 por ronda, +1 por cada tiro que sobre e interés de +1 por cada 5 monedas guardadas, con máximo +5.

**B3 · Duelo Chaos.** Duelo en el que se muestran la puntuación y los combos, y gana quien tiene más puntos al terminar la partida. Requiere que el motor puntúe también los tiros del duelo y que cada jugador tenga su racha.

**B4 · Pruebas y equilibrado básico.** Tests de cada fórmula, un simulador que juegue rondas automáticas para comprobar que los objetivos no son imposibles ni triviales, y los mismos controles de calidad que la Entrega A.

### Qué necesitamos de cada área

| Área | Qué se le pide |
|---|---|
| **1 · Física y mesa** | Rack de bola 8. Medir el coste de un tiro. Confirmar el orden de ids en los choques y valorar un evento para la bola que cae de la mesa |
| **2 · Gráficos y cámaras** | Mostrar la bola en mano y su colocación. Mantener la cámara lenta y los efectos con los eventos reales |
| **3 · Reglas, puntuación y CPU** | Reglas de bola 8 y 9, puntuación, CPU y su Worker. Son las tareas A2-A4 y B1 |
| **4 · Modo roguelike** | Reglas reales del Run (B2) y revisión de la puntuación |
| **5 · Infraestructura** | Cambios de contrato, migración del guardado y configuración del Worker en la compilación |
| **6 · Interfaz y contenido** | Menú del duelo, marcador, avisos de falta, pantalla de resultado y textos localizados |
| **7 · Arte y sonido** | Sonidos y avisos de falta, victoria y derrota. Solo si hay tiempo, no bloquea la entrega A |

### Decisiones abiertas

Hay que cerrarlas en la fase 0 y registrarlas en `docs/06-decisiones.md`:

1. **Meter la 8 en el saque (bola 8).** Propuesta: pierde, como cualquier otra 8 anticipada. Evita tener que recolocar bolas.
2. **Meter la 9 con falta (bola 9).** Propuesta: pierde quien la emboca. Es la opción más sencilla de implementar.
3. **¿Se canta tronera?** Propuesta: no. Cualquier tronera vale.
4. **`no_cushion_after_contact`.** Propuesta: se aplica en duelo y no en el Run.
5. **Ejemplo de racha del promotor.** `docs/04-reglas-y-diseno.md` ya la marca como pendiente de confirmación (1, 2, 4, 5, 6 → racha en 2, 5 y 6). Hay que confirmarla antes de escribir los tests de B1.
6. **Contrato.** Qué forma exacta toman las ampliaciones de la fase 0.3.

### Orden recomendado

1. Fase 0 completa.
2. A1 y A2, y de ahí A5 en paralelo, ya que con las reglas de bola 8 se puede probar contra la CPU de prueba.
3. A3 y A4.
4. A6 y cierre de la Entrega A. A partir de aquí ya se puede jugar.
5. B1, B2 y B3. B1 y B2 pueden avanzar en paralelo.
6. B4 y cierre de la Entrega B.

### Riesgos

- **Coste del tiro simulado.** Si es alto, la CPU tendrá que probar pocos candidatos y el nivel difícil perderá calidad. Es lo primero que hay que medir.
- **Cambios de contrato.** Afectan a todos los grupos y al guardado. Hay que avisar antes y subir la versión.
- **Partidas guardadas antiguas.** Un duelo guardado antes del cambio tiene que migrar o descartarse con aviso.
- **Reglas con casos límite.** Bola 8 junto con la blanca, saque y bola fuera de la mesa son donde más fallos habrá.

### Criterios de aceptación

- [ ] Se puede jugar un duelo completo de bola 8 y otro de bola 9 contra la CPU en los tres niveles
- [ ] Ninguna falta ni victoria se pita mal en los casos de prueba
- [ ] La CPU decide en 2 s o menos, sin congelar la pantalla, y siempre hace un tiro legal
- [ ] La CPU difícil le gana a la fácil casi siempre
- [ ] El duelo se puede iniciar y jugar desde un menú, sin el panel temporal
- [ ] La puntuación coincide con todos los casos de prueba y se muestra desglosada
- [ ] El Run usa los tiros, objetivos, recarga y monedas reales
- [ ] El Duelo Chaos puntúa y decide ganador por puntos
- [ ] Guardar y recargar a mitad de duelo conserva las reglas y los grupos asignados
- [ ] `pnpm check` y `pnpm format:check` pasan, y cada PR lleva su registro en `docs/changes`

### Reglas que no se negocian en esta sesión

- Los cambios en `shared/` se avisan a todos los grupos antes y suben `CONTRACTS_VERSION`.
- Cada PR lleva su registro en `docs/changes` y la línea bilingüe en `Unreleased`, como pide `CONTRIBUTING.md`.
- Reglas y puntuación como lógica pura, con los casos de prueba escritos antes del código.
- Código y comentarios en inglés; textos del jugador mediante localización.
- Nada se da por hecho sin ejecutar las pruebas y anotar el resultado real.

### Fuera de alcance de esta sesión

Tienda, cartas, amuletos, bolas especiales, jefes (Guardián, El Banquero, Apagón y Chaos), duelos de jefe con 6 tiros por jugador, Fichas y cosméticos, y cualquier multijugador entre personas. El código de esta sesión debe dejarles el hueco preparado pero no implementarlos.

## Contenido (MD) EN

### Session goal

By the end of the session a player can open the game, choose a **8-ball** or **9-ball** duel, pick the CPU level (easy, normal or hard) and play the whole match until someone wins, under the real rules. Run mode also scores shots with the real scoring and round rules.

The work is split in two deliveries:

- **Delivery A · Playable.** Classic duel against the CPU (8-ball and 9-ball).
- **Delivery B · Complete rules.** Chaos scoring, the real Run rules (shots, targets, reload and coins) and Chaos Duel.

### Starting point

**Verified with the current tests:** `pnpm check` passes with 142 tests, the backend with 16 and the scripts with 7. Everything that exists works, but the tests do not cover rules, scoring or the CPU because those pieces are placeholders.

| Already done | Still a placeholder |
|---|---|
| Real physics and 3D graphics (Billiards Reality), cameras, aiming, shooting and slow motion | **Rules** (`MockRules`) |
| Match engine: phases, turns, ball in hand, CPU turn and game over (`src/engine/game-engine.ts`, lines 389-426) | **Scoring** (`MockScoring`) |
| Local save and server sync | **Rounds and economy** (`MockRun`) |
| Real 9-ball rack and 15-ball triangle rack (`src/physics/rack.ts`) | **CPU** (`MockCpu`, shoots at random) |

- The four placeholders live in `src/engine/mocks/index.ts` and are wired in `src/app.ts` (line 98). `src/rules`, `src/scoring`, `src/ai` and `src/run` **do not exist**.
- The duel can only be started from the temporary panel (`src/debug/debug-panel.ts`, line 74). There is no duel menu.

### Findings that constrain the work

These come from reading the code and require decisions before coding:

1. **Only one duel rack exists and it is 9-ball.** `createRack` places 9 balls in a diamond for `duel` and 15 in a triangle for `run`. There is no way to request an 8-ball duel, and Run always uses the triangle although `docs/04-reglas-y-diseno.md` says acts 2 and 4 use the Classic table.
2. **Rules have no memory.** `RulesPort.evaluate()` receives only the current shot. In 8-ball the game must remember who has solids and who has stripes.
3. **The CPU does not know which balls it may hit.** `CpuPort.chooseShot(state, level)` receives neither the assigned group nor the target ball, so it cannot shoot legally in 8-ball or 9-ball.
4. **A ball leaving the table produces no event.** Physics only marks it `potted` in the final state (`src/reality/game-physics.ts`, line 97). Rules must detect it by comparing the before and after states.
5. **The id order in `ball_collision` is not guaranteed.** The cue ball can be `a` or `b`. The first-contact rule must check both.
6. **The duel does not score.** `evaluateDuelShot` never calls scoring, and `ScoreInput` requires a `RunState`, which a duel does not have.
7. **Chaos Clear cannot win the round.** `RunPort.roundStatus(run, after)` does not receive the score breakdown, so it cannot know a Chaos Clear happened.
8. **The cost of a shot is not measured.** The simulation is synchronous and the HANDOFF lists it as pending. The CPU only has 2 s (RNF-04) and its whole design depends on that figure.

### What comes now

#### Phase 0 · Before coding

| Task | Result |
|---|---|
| **0.1 Measure a shot.** Time `gamePhysics.simulate` with typical and extreme shots | Milliseconds per shot, written in the task. Decides how many candidate shots the CPU can try |
| **0.2 Close the open decisions** in the "Open decisions" section | Rules written in `docs/06-decisiones.md` |
| **0.3 Extend the contract** (findings 1, 2, 3, 6 and 7) and notify every group | `CONTRACTS_VERSION` bumped and changes documented in `docs/05-arquitectura-y-contratos.md` |

Contract changes to agree on (proposal):

- A **table variant** (`eightBall` / `nineBall`) that selects the rack, in addition to `GameMode`.
- A **rules state** that the engine stores and passes back to `evaluate()` (for example, each player's group). It must enter the save, with its migration in `src/storage/save-schema.ts`.
- A **CPU context** with the balls it may legally hit.
- A way to score a duel without `RunState` (each player's own streak).
- `roundStatus` or `applyShot` must be aware of Chaos Clear.

#### Delivery A · Playable duel against the CPU

**A1 · 8-ball and 9-ball racks.**
Add the 8-ball rack (15-ball triangle, 8 in the centre, one solid and one stripe in the back corners) and keep the 9-ball one. *Done when:* both racks come out identical for the same seed and are covered by tests.

**A2 · 8-ball rules (`src/rules`).**
Pure logic, independent of graphics. It must resolve:
- Assignment of solids (1-7) or stripes (9-15) with the first ball legally potted.
- Fouls: potting the cue ball, hitting no ball, hitting an opponent's ball or the 8 first (`wrong_ball_first`), and no cushion after contact (`no_cushion_after_contact`).
- The 8: only played once no own balls remain. Potting it early, or together with the cue ball, loses.
- Keeping the turn after a legal pot. After a foul, ball in hand for the opponent.

**A3 · 9-ball rules.**
The lowest-numbered ball must be hit first. Whoever legally pots the 9 wins. Same fouls and ball in hand. *Done when* A2 and A3 pass a battery of cases: every foul and every win has at least one test, including edge cases (8-ball and cue ball together, ball off the table, 9 on the break).

**A4 · Real CPU (`src/ai`).**
1. Find which balls can be potted and in which pocket, and discard impossible shots.
2. Simulate several powers and spins for each possible shot with the real physics, score each result and keep the best.
3. Add an intentional aiming error, larger the easier the level.
4. Place the cue ball when it has ball in hand.
5. Run in a Web Worker with a 2 s limit and, if anything fails, still make at least one legal shot. It must be checked that the simulation works inside the Worker. Current tests run in Node, which suggests it does not need the DOM, but this is not verified.

*Done when:* it decides in 2 s or less without freezing the screen and, in a tool that pits CPU against CPU many times, hard beats easy almost every time.

**A5 · Duel interface.**
Choose 8-ball or 9-ball and the CPU level from a real menu (today only the temporary panel exists), show whose turn it is and which group each player has, announce each foul with localised text, allow placing the cue ball with ball in hand and show the win or lose screen. *Done when* a person who does not know the project can play a duel without touching the temporary panel.

**A6 · Tests and final check.**
Tests for rules, for the CPU (it always returns a legal shot) and for the engine with the real pieces. One full match end to end, including saving and reloading mid-match. *Done when* `pnpm check` and `pnpm format:check` pass.

#### Delivery B · Complete rules

**B1 · Scoring (`src/scoring`).** The test cases are written first and the code after.
- Points per ball: `(100 + 25 × cushions) × orderFactor`. At most 4 cushions count. A ball that is not potted scores nothing. Cue ball bounces do not count.
- Multiplier for balls potted in the same shot (×N).
- Order streak (+0.2 per continuation). It carries over between shots, a shot with no pot does not break it and a foul does. If several balls drop, they are ordered by drop time and, on a tie, by number.
- Chaos Clear: an extra ×3 when all remaining balls are potted at once, with at least 3.
- The full breakdown is returned so it can be shown on screen. The slot for card, amulet and special-ball multipliers stays empty and ready, because those powers are outside this session.

**B2 · Real Run rules (`src/run`).**
- 8 shots in American and 6 in Classic, and which table each act uses.
- The target table from `docs/04-reglas-y-diseno.md` (section 3.4).
- Round won on reaching the target or on Chaos Clear. Game over when shots run out.
- Reload: if the table is cleared and shots remain, the balls are re-racked with the current table's rack.
- Coins: 3 per round, +1 for each unused shot and +1 interest per 5 coins saved, capped at +5.

**B3 · Chaos Duel.** A duel that shows the score and combos, and where whoever has more points when the match ends wins. It requires the engine to also score duel shots and each player to have their own streak.

**B4 · Tests and basic balancing.** Tests for every formula, a simulator that plays automatic rounds to check that targets are neither impossible nor trivial, and the same quality checks as Delivery A.

### What we need from each area

| Area | What is asked |
|---|---|
| **1 · Physics and table** | 8-ball rack. Measure the cost of a shot. Confirm the id order in collisions and consider an event for a ball leaving the table |
| **2 · Graphics and cameras** | Show ball in hand and its placement. Keep slow motion and effects working with the real events |
| **3 · Rules, scoring and CPU** | 8-ball and 9-ball rules, scoring, CPU and its Worker. These are tasks A2-A4 and B1 |
| **4 · Roguelike mode** | Real Run rules (B2) and review of scoring |
| **5 · Infrastructure** | Contract changes, save migration and Worker build configuration |
| **6 · Interface and content** | Duel menu, scoreboard, foul notices, result screen and localised texts |
| **7 · Art and sound** | Sounds and notices for fouls, wins and losses. Only if time allows, it does not block Delivery A |

### Open decisions

They must be closed in phase 0 and recorded in `docs/06-decisiones.md`:

1. **Potting the 8 on the break (8-ball).** Proposal: loses, like any other early 8. It avoids having to re-spot balls.
2. **Potting the 9 with a foul (9-ball).** Proposal: the player who pots it loses. It is the simplest option to implement.
3. **Is the pocket called?** Proposal: no. Any pocket counts.
4. **`no_cushion_after_contact`.** Proposal: applies in duel and not in Run.
5. **The promoter's streak example.** `docs/04-reglas-y-diseno.md` already marks it as pending confirmation (1, 2, 4, 5, 6 → streak on 2, 5 and 6). It must be confirmed before writing the B1 tests.
6. **Contract.** The exact shape of the phase 0.3 extensions.

### Recommended order

1. Complete phase 0.
2. A1 and A2, and A5 in parallel, since with the 8-ball rules it can be tested against the placeholder CPU.
3. A3 and A4.
4. A6 and close Delivery A. From here the game is playable.
5. B1, B2 and B3. B1 and B2 can progress in parallel.
6. B4 and close Delivery B.

### Risks

- **Cost of the simulated shot.** If it is high, the CPU can try only a few candidates and the hard level loses quality. It is the first thing to measure.
- **Contract changes.** They affect every group and the save. Notice must be given first and the version bumped.
- **Old saved games.** A duel saved before the change must migrate or be discarded with a notice.
- **Rules edge cases.** 8-ball together with the cue ball, the break and a ball off the table are where most bugs will appear.

### Acceptance criteria

- [ ] A complete 8-ball duel and a 9-ball duel can be played against the CPU on all three levels
- [ ] No foul or win is called wrongly in the test cases
- [ ] The CPU decides in 2 s or less, without freezing the screen, and always makes a legal shot
- [ ] The hard CPU beats the easy one almost every time
- [ ] The duel can be started and played from a menu, without the temporary panel
- [ ] Scoring matches every test case and is shown broken down
- [ ] Run uses the real shots, targets, reload and coins
- [ ] Chaos Duel scores and decides the winner by points
- [ ] Saving and reloading mid-duel keeps the rules and the assigned groups
- [ ] `pnpm check` and `pnpm format:check` pass, and every PR carries its record in `docs/changes`

### Rules that are not negotiable in this session

- Changes in `shared/` are announced to every group first and bump `CONTRACTS_VERSION`.
- Every PR carries its record in `docs/changes` and the bilingual line in `Unreleased`, as `CONTRIBUTING.md` requires.
- Rules and scoring as pure logic, with the test cases written before the code.
- Code and comments in English; player text through localisation.
- Nothing is assumed done without running the tests and recording the actual result.

### Out of scope for this session

Shop, cards, amulets, special balls, bosses (Guardian, The Banker, Blackout and Chaos), boss duels with 6 shots per player, Chips and cosmetics, and any multiplayer between people. The code of this session must leave room for them but not implement them.
