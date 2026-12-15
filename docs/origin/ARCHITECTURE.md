# Arquitectura

## Integración local del 14 de diciembre de 2026

World y View comparten una sola instancia de Cloth por mundo. La selección de equipo cancela la acumulación de imagen y conserva el reloj, las bolas y las redes. Las 32 alternancias de scripts/integration.mjs comparan el estado antes y después del cambio.

## Documentación de las etapas anteriores

Billiards Reality es una aplicación de una sola página en TypeScript estricto. Usa WebGL 2 a través de Three.js y Web Audio. No tiene backend, almacenamiento remoto ni dependencias de red durante la experiencia.

## Mapa del proyecto

| Módulo | Responsabilidad |
|---|---|
| `src/main.ts` | Comprueba WebGL, selecciona el perfil inicial y crea la aplicación. |
| `src/app.ts` | Une reloj, entrada, escenas, sonido, pausa, repetición y exportación. |
| `src/config.ts` | Perfiles gráficos generales y opciones de visualización. |
| `src/fiber-settings.ts` | Perfiles textiles, parámetros de simulación, unidades y validación de los límites de representación. |
| `src/sim/table.ts` | Dimensiones, centros de los agujeros, tramos de goma y generador reproducible. |
| `src/sim/ball.ts`, `world.ts` y `cue.ts` | Estado rígido, contactos, tiro e integración temporal. |
| `src/sim/cloth.ts` y `net.ts` | Memoria direccional de la tela y grados de libertad de las seis cestas. |
| `src/sim/scenarios.ts` y `replay.ts` | Preparación de pruebas, cronología y captura física del último tiro. |
| `src/view/model.ts`, `table.ts`, `basket.ts` y `stick.ts` | Estudio, sólidos, tuberías barridas de la cesta y piezas del taco. |
| `src/view/resources.ts` y `uniforms.ts` | Texturas procedurales, mapas de datos y enlace CPU–GPU. |
| `src/view/resin.ts` y `baize.ts` | Material de las esferas y funciones compartidas de trama, memoria, iluminación y diagnóstico. |
| `src/view/coverage.ts` | Plan espacial de población, zonas y transiciones, contadores y descarte por cámara. |
| `src/view/fibers.ts` y `fiber-material.ts` | Cintas indexadas, tablas de descriptores, envío por tandas y generación procedural de vértices. |
| `src/ui/fibers.ts` | Edición provisional de parámetros, estimaciones, avisos y lectura de métricas. |
| `src/view/render.ts`, `camera.ts` y `post.ts` | Cámara, render, profundidad, óptica y acumulación. |
| `src/view/guide.ts`, `particles.ts`, `debug.ts` y `metrics.ts` | Ayuda de puntería, partículas, visualizaciones y medidas. |
| `src/audio.ts` | Síntesis, espacialización, ambiente y reverberación. |
| `src/ui/` | HTML, CSS, iconos SVG, paneles, teclado y puntero. |
| `tests/` y `scripts/` | Pruebas numéricas, navegador, capturas, medición, servidor y empaquetado. |

## Ciclo de una imagen

1. El puntero y el teclado actualizan los parámetros de tiro, la cámara o la configuración. Las posiciones sobre el tablero se obtienen mediante un rayo en coordenadas de cámara y una intersección con el plano de los centros.
2. `requestAnimationFrame` proporciona el intervalo de pared. `Director` convierte el intervalo a segundos simulados y lo divide en los límites exactos de las acciones de cada prueba. Un acumulador consume pasos físicos uniformes. Un cambio de cámara puede retirar la animación del visor sin cancelar las acciones físicas pendientes.
3. `World` resuelve el tiro, la gravedad, la superficie, los contactos y las redes. Los impactos publican tipo de material, centro u origen de contacto, normal, índice, instante e impulso. Las colas de diagnóstico y partículas tienen una capacidad acotada.
4. `View` lee los vectores, los cuaterniones y las filas del tejido modificadas. El estado físico determina la posición de las mallas, los reflejos, el hundimiento de las bandas y la forma de los cordones. Una vez por imagen se determina la población de toda la mesa según el modo, se recortan tiles por la cámara y se preparan descriptores compactos. La GPU genera la geometría a partir de direcciones espaciales estables.
5. Se dibujan las sombras y la escena en un búfer con profundidad. Si hacen falta varias tandas se reutilizan el objetivo y la profundidad con la cámara congelada. El bucle consulta una barrera sin espera activa y retorna al navegador entre tandas. Se aplican las microsombras y los controles fotográficos y se presenta la imagen completa. La interfaz DOM se superpone fuera del lienzo, por lo que la exportación no requiere ocultarla.
6. El oyente se orienta como la cámara. Se actualizan las fuentes continuas y se leen las mediciones de GPU disponibles, con retraso. El panel de texto se refresca aproximadamente cada 220 ms.

El simulador no importa DOM, audio ni render. Comparte las clases matemáticas de Three.js. `Director` sí conoce la cámara y la configuración, y los tests numéricos pueden instanciarlo sin generar un contexto gráfico.

## Estado del tejido

`World.cloth` posee un campo denso de cuatro flotantes por celda, un conjunto de índices activos, las filas pendientes de subir, el último contacto por bola y las muestras recientes por tile. Solo el solucionador físico escribe las huellas. `sync` enlaza la textura y los datos de las dieciséis bolas. Los shaders y el plan de cobertura son lectores del mismo estado. El generador no modifica el reloj del campo.

El panel prepara un borrador de los ajustes. Al confirmar, `validate` comprueba los valores y `Cloth.configure` migra la parte activa si varía la resolución o el tiempo de relajación. Después se publica la configuración, se cancela la imagen incompleta y se sincroniza la interfaz. Un cambio de cámara cancela el trabajo gráfico obsoleto y conserva las huellas. Cargar otro escenario reinicia el mundo. La repetición restaura los ajustes de simulación originales y mantiene los parámetros ópticos actuales.

El [informe textil](FIBERS.md) detalla los modos, el cálculo de densidad y las alternativas de instanciación y dibujo indirecto. [Las pruebas](TESTING.md) distinguen el plan de CPU, las llamadas de dibujo, la salida de vértices de GPU y las comparaciones de píxeles.

## Decisiones y alternativas

- **WebGL 2 y shaders propios.** La escena tiene dieciséis esferas y geometría de soporte acotada. Esto permite intersectar las esferas analíticamente y consultar objetos fuera de pantalla. WebGPU y un integrador de caminos general ampliarían la iluminación secundaria. Exigirían otra ruta de compatibilidad y un presupuesto de muestras considerable para converger en movimiento. No se midió una implementación alternativa.
- **Solucionador especializado.** Un motor general simplificaría la creación de cuerpos rígidos. Aquí interesaban particularmente el punto de aplicación del impulso, el cambio de régimen de fricción y las fuerzas recíprocas entre pelota y cesta. Los módulos de simulación se pueden comprobar sin GPU.
- **Red de orden reducido.** Se estudió la opción de partículas y [XPBD](https://mmacklin.com/xpbd.pdf). La integración final usa modos elásticos y una superficie continua de colisión, apropiada cuando el diámetro de la bola excede ampliamente la separación de cordones. No se implementó XPBD.
- **Una hebra como cinta instanciada.** Evita guardar cuerpos y restricciones para cada fibra. El campo persistente existe aunque la cámara esté lejos. La geometría fina puede regenerarse a partir de coordenadas de mundo.
- **Una sola hebra de ejecución JS.** Simplifica la reproducción y permite sincronizar eventos sonoros y visuales dentro de la misma imagen. A cambio, el envío de render puede bloquear el hilo de entrada si se acumula trabajo GPU. Véanse las [mediciones](BENCHMARKS.md).
- **Audio sintetizado.** Osciladores amortiguados, ruido filtrado y una respuesta impulsional generada permiten ajustar intensidad, timbre y posición, sin descargas ni muestras con licencia ajena.

## Recursos y errores

Las piezas estáticas se agrupan por acabado antes de renderizar. Las esferas comparten geometría en cada perfil. Los cordones se actualizan en buffers reutilizables. Reiniciar vacía cuerpos activos, campos, polvo y eventos y vuelve a usar la escena. La fotografía y los cambios de resolución liberan los objetivos de render reemplazados. Los perfiles cambian la esfera y el mapa de sombras cuando procede. Los efectos de audio puntuales tienen fin programado. Se reutiliza como máximo una fuente continua de rodadura por bola.

Sin WebGL 2 se muestra un error. Se consulta el soporte de HDR, tamaños y muestras de color y profundidad. La pérdida de contexto pausa la escena y su recuperación recarga la aplicación, por lo que se pierde el tiro en curso. Un indicador temporal en `sessionStorage` solicita el perfil general Low y el textil Performance después de esa recuperación. Si el navegador bloquea ese almacenamiento, la recarga solo dispone de la selección normal de inicio. No se guarda la partida entre sesiones.

## Construcción

`esbuild` empaqueta los módulos y el CSS. El servidor de desarrollo utiliza `.tmp/dev`. La compilación genera `dist` e inserta el código resultante y la licencia de Three.js en un archivo HTML autónomo. Los scripts de prueba abren `?test=1` para inspeccionar el estado real y avanzar el mismo reloj. Esa opción expone referencias en la ventana local y no se usa en el arranque normal. `scripts/package.py` empaqueta en orden fijo, omite dependencias y temporales, comprueba los CRC y puede reconstruir el HTML y el visor a partir de la copia extraída.

## Equipamiento intercambiable

`src/equipment.ts` registra identificadores, nombre, descripción, fábrica de geometría, fábrica de materiales y, para cada mesa, tinte y generador de desgaste opcional. Se guardan únicamente los dos identificadores en `billiards.equipment.v1`. Una clave desconocida recupera el modelo original de esa categoría. Si falla el almacenamiento la selección sigue operativa durante la sesión. Las miniaturas en `src/ui/previews.ts` son WebP incrustados a partir de tomas de la aplicación.

`View.equip` invalida la acumulación fotográfica o el fotograma parcial, retira temporalmente los materiales de diagnóstico y reutiliza una caché por modelo y acabado. Hay como máximo un grupo de cada mesa y una instancia de cada taco. Una sola mesa está visible y un solo taco está conectado a la escena. El mundo, los objetos de bola y red, la cámara, el campo de presión, la entrada y el audio sobreviven a la operación. La geometría estática se genera bajo demanda. La primera selección cuesta más que las siguientes y las entradas de la caché se conservan hasta cerrar la aplicación.

Para añadir otra variante con el mismo formato físico, añade la entrada y las fábricas en el registro, su miniatura y una prueba de sus combinaciones. Si cambian las cotas funcionales se necesitará un contrato nuevo de colisión y transferencia de estado. Los modelos incluidos comparten el actual. Véase [Reconstrucción del equipamiento](EQUIPMENT_RECONSTRUCTION.md).
