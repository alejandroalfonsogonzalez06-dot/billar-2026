# Fibras e interacción del paño

## Integración local del 14 de diciembre de 2026

En ambas mesas se verificaron los modos, F8 y la recuperación. Véanse los resultados *-gpu.json, switches.json y las secuencias *-recovery.webp en evidence/integration. Unrestricted se interrumpió deliberadamente.

## Documentación de las etapas anteriores

[Abrir el sandbox](Billiards-Reality.html) · [Ver vídeos y comparaciones](evidence/fibers/index.html) · [Mediciones](BENCHMARKS.md) · [20 casos de validación](TESTING.md)

## Probar la mesa completa

1. Desde **J · Sandbox libre**, pulsa **B** o abre **Configuración → Fiber Rendering**. El panel se llama **Fiber Rendering & Simulation**.
2. En **Rendering**, elige **Full Table Geometry**. El selector de modo prepara una densidad inicial de 1 fibra/mm², desactiva **LOD por distancia** y marca **Distancia ilimitada**. Usa **0,5** para la primera prueba orbital o introduce otro valor. Pulsa **Aplicar cambios**. La densidad y los ajustes de simulación se confirman juntos.
3. Pulsa **D**. Comprueba el modo, alcance, densidad y número de tiles. En **Vista textil → Cobertura** el verde indica dónde el plan asigna geometría y el dorado sale del fragment shader de las cintas. Aleja la cámara. La población de la mesa permanece constante. Una hebra de 21 µm apenas ocupa una fracción de píxel en vista general.
4. Vuelve a **Material**. Haz **Alt + clic** (Opción + clic en macOS) en cualquier punto del paño. Con la rueda y el arrastre ajusta el encuadre. Para ver un grupo denso, prueba **64** o **210 fibras/mm²** ya en macro. En una vista casi horizontal se puede ver una gran parte de la mesa incluso desde cerca.
5. Antes de volver con **1** a la vista general, baja manualmente a **0,5** si quieres una respuesta rápida. **F8** interrumpe el trabajo en curso y pasa a **Performance**. En cargas grandes también aparece el botón de emergencia en pantalla.

![Controles de geometría en el sandbox](evidence/fibers/controls.jpg)

## Seguir un tiro y volver a ver el surco

- Para distinguir el efecto con facilidad, elige **Magnified Interaction** y aplica. Es una ampliación experimental. Si quieres esa ampliación sobre toda la superficie, cambia después el modo a **Full Table Geometry** y escribe la densidad al final. Para el vídeo ampliado con la bola amarilla se usaron 37 fibras/mm², 5 segmentos, sombreado y filtrado altos.
- Apunta la blanca, ajusta la potencia y el efecto. Selecciona la bola mediante **Cámaras → Macro → Bola** o pulsa **M** y elige su número. **C** sigue el contacto de la bola seleccionada. Puedes disparar con **Intro** desde esa cámara. El tiro siempre lo ejecuta la blanca.
- Elige **0,01×** en el control inferior. Para evitar esperar la preparación del taco a esa velocidad también puedes disparar a 1× y bajar el ritmo durante la marcha. **Espacio** pausa o reanuda. **.** adelanta 1/60 s de simulación y deja la imagen pausada.
- Abre de nuevo **Cámaras**. Ajusta la distancia de trabajo (3–85 mm en el control), el ángulo y la luz de inspección (inicialmente +1,5 EV). Se limita la inclinación junto a la esfera. **Antes / después** desplaza el punto observado hasta 20 mm en cada sentido. La vista se orienta con la dirección de marcha al activar el seguimiento. Tras un rebote, pulsa **C** de nuevo para alinearla o gira con el ratón.
- Pulsa **Fijar aquí** para dejar pasar la bola delante de la cámara. Mira la transición en **D → Recuperación** y contrástala con **Material**. **Mostrar deformación** permite comparar dos imágenes del mismo instante pausado. **1** y **C** alternan entre la vista general y el seguimiento sin reiniciar el tiro. **R** sí reinicia la escena.

[Tiro y seguimiento sin cambiar de simulación](evidence/fibers/sandbox-shot.mp4) · [Vídeo a escala nominal](evidence/fibers/actual.mp4) · [Vídeo ampliado](evidence/fibers/magnified.mp4) · [Tiro en general](evidence/fibers/shot-orbit.jpg) · [Mismo instante en seguimiento](evidence/fibers/shot-follow.jpg)

## Auditoría previa

La [captura de la versión anterior](evidence/fibers/audit-before.json) registra el adaptador, las llamadas a `drawElementsInstanced`, el espaciado y la atenuación. Se contrastó con la lógica anterior del generador y de los shaders. Son datos históricos. Las pruebas ordinarias de la nueva versión los conservan.

| Situación con perfil gráfico Extreme anterior | Instancias enviadas | Separación | Atenuación |
|---|---:|---:|---:|
| Sandbox en vista orbital, 4,56 m | 0 | — | — |
| Extreme Macro a 10 mm y sandbox a 16 mm | 459 684 | 45 µm | 1 |
| Sandbox a 30 / 70 / 95 mm | 459 684 | 64 / 99 / 160 µm | 1 |
| Sandbox a 200 / 300 / 339 mm | 459 684 | 160 µm | 0,7 / 0,2 / 0,005 |
| Desde 340 mm con multiplicador 1 | 0 | — | — |

El límite provenía del diseño del generador. El presupuesto de 460 000 se redondeaba a una cuadrícula de 678 × 678. Se generaba una sola zona alrededor del objetivo de cámara próximo al plano, con comprobación de los límites de la mesa y de altura inferior a 64 mm. Los cambios de paso se producían alrededor de 18, 49 y 92 mm. En la macro más cercana, el lado del cuadrado medía 30,51 mm. El disco inscrito ocupaba como máximo 0,000731 m² antes de la atenuación periférica y los descartes. Las instancias eran candidatas. La extensión dependía del zoom y de un presupuesto gráfico fijo.

La atenuación empezaba hacia 14 cm y se dejaba de enviar geometría a 34 cm con el ajuste por defecto. El escenario I colocaba la cámara dentro de ese intervalo y usaba el mismo generador que J. Al volver a orbital se conservaron 136 celdas del campo mientras la llamada geométrica desapareció. La documentación anterior describía una zona macro. Interpretar su contador como las fibras reales de toda la mesa sobrestimaba la cobertura.

El shader anterior ya modificaba vértices localmente y la simulación guardaba un campo. La proximidad al centro de una esfera podía inducir carga visual sin apoyo, la dirección dependía sobre todo de la traslación y la lectura del deslizamiento precedía a su cálculo en el contacto. La nueva versión parte del apoyo resuelto y calcula la velocidad material directamente. La [física del paño](PHYSICS.md) explica el modelo y su acoplamiento con la fricción.

## Modos y perfiles independientes

| Modo | Población que se calcula |
|---|---|
| Texture Only | Cero cintas. Material procedural con el mismo campo de inclinación y compresión si está activo. |
| Adaptive LOD | Mayor densidad alrededor del objetivo y transición por distancia configurable. El fondo conserva hasta 0,055 fibras/mm². La cobertura puede ser del 100 % con una densidad media muy baja. |
| Dynamic Ball Zones | Unión de las áreas de las bolas activas sobre la mesa y de las zonas en recuperación. Las áreas solapadas usan el máximo, de modo que no se duplica la población. La zona de detalle puede seguir una bola en vuelo. La carga requiere contacto. |
| Full Table Geometry | Densidad uniforme sobre todo el plano de juego, descontando las seis bocas, con LOD desactivado y alcance ilimitado. El usuario puede habilitar explícitamente los dos recortes de distancia. |

| Perfil textil | Modo inicial | Fibras/mm² | Tramos | Campo | Muestreo solicitado |
|---|---|---:|---:|---:|---:|
| Performance | Texture Only | — | — | 1024 × 512 | 120 Hz |
| Balanced | Adaptive LOD | 46 | 2 | 2048 × 1024 | 360 Hz |
| Realistic | Adaptive LOD | 210 | 3 | 2048 × 1024 | 720 Hz |
| Extreme | Adaptive LOD | 460 | 5 | 4096 × 2048 | 1440 Hz |
| Unrestricted | Full Table Geometry | 460 o manual | 5 | 4096 × 2048 | 1440 Hz |
| Magnified Interaction | Dynamic Ball Zones | 14 | 3 | 2048 × 1024 | 720 Hz |
| Custom | Conserva los valores del panel | Manual | 1–12 | 512–4096 de ancho | 30–1440 Hz |

El perfil textil inicial es Realistic salvo recuperación o rasterización por software. El perfil gráfico general controla resolución, MSAA, sombras del estudio, esferas y pasos físicos. Cambiarlo mantiene los parámetros textiles. La frecuencia de escritura efectiva está limitada por la de los subpasos disponibles. En reposo se espacian las escrituras mientras se mantiene el apoyo analítico.

## Controles y alcance físico

- **Rendering** admite densidad decimal en fibras/mm², longitud y grosor nominales en µm, complejidad, microsombras, sombreado y filtrado. Realistic usa 320 µm de longitud nominal y 21 µm de grosor. Hay variaciones por raíz. Magnified Interaction usa 930 y 64 µm, radio de interacción de 5 mm y amplificación 3,2×. Las dimensiones son parámetros de diseño. Se desconoce la densidad exacta de un tejido comercial.
- El **LOD** varía la densidad entre las distancias de inicio y final (45–420 mm de partida). La suavidad regula la curva y el ancho de las transiciones. El radio de alta resolución de Adaptive empieza en 48 mm y el de cada bola en Dynamic en 35 mm. La **distancia máxima** opcional aplica una transición antes de cortar por raíz. Se mide desde la cámara, en metros. Las opciones que carecen de efecto en un modo se ocultan.
- **Simulación** controla la carga, la memoria, la rigidez, la amortiguación, el tiempo de recuperación, el radio, el muestreo y la precisión del barrido. **Amplificación visual** cambia el desplazamiento mostrado. La precisión y la resolución sí afectan a la discretización física. Las opciones son independientes de la densidad geométrica.
- Desmarcar **Simulación dinámica** detiene nuevas escrituras y elimina la contribución del campo al rozamiento y a la imagen. Se conserva la física ordinaria de la bola. Sin **Deformación persistente**, solo se aplica el contacto en curso. El historial existente sigue envejeciendo con el reloj de simulación. Para una comparación puramente visual, alterna **Mostrar deformación** en D con la escena pausada.

## Cómo se genera y se dibuja una hebra

1. [Coverage](src/view/coverage.ts) divide el plano de 2,54 × 1,27 m en 200 × 100 tiles de 12,7 mm de lado. 19 980 tienen superficie de juego. Se integra la fracción de paño de cada tile cortado por una boca con 128 × 128 muestras. El área estimada es 3,218493 m². La raíz se contrasta en el shader con las circunferencias reales. En una fracción mínima de paño se reserva una primera raíz válida.
2. Una raíz se identifica por el índice de tile y su número de orden dentro de él. Una secuencia bidimensional de baja discrepancia con aritmética entera y desplazamiento por tile reparte las raíces. Al subir la densidad se añaden ordinales. En zonas constantes se redondea la población fraccionaria de forma determinista. En transiciones se envía un máximo conservador y el shader evalúa la demanda en cada raíz. Con LOD se desvanece la franja de ordinales que entra o sale. El modo uniforme ilimitado omite esa transición.
3. Los planos del volumen de visión descartan tiles completos usando un margen para el largo y la flexión. Se conserva la población lógica fuera de cámara. Las zonas activas se resuelven radialmente por raíz, con una máscara de 16 bits para identificar las bolas cercanas. La estela usa interpolación de un campo de distancias limitado por la recuperación. El mismo material cubre toda la base.
4. [Fibers](src/view/fibers.ts) descompone la cantidad en bloques de potencias de dos. Cada descriptor RGBA32F de 16 bytes codifica tile, ordinal de inicio, indicadores de recorte y contacto, y máscara de bolas. Hasta 24 tamaños de bloque comparten el mismo shader. `gl_InstanceID` selecciona descriptor y raíz mediante [dibujo indexado con instancias de WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/drawElementsInstanced). Se evita reservar matrices o cuerpos por fibra.
5. El [shader de vértices](src/view/fiber-material.ts) genera una cinta de dos triángulos por tramo con eje curvo, torsión, estrechamiento de punta, flexión, compresión y raíz fija. Se reconstruye una normal cilíndrica y se modulan la respuesta anisótropa, el color y los brillos. El filtrado atenúa variaciones de reflectancia subpíxel. En modo uniforme ilimitado mantiene las dimensiones y la cantidad geométrica. Las [microsombras](src/view/post.ts) combinan oclusión local y 4, 8 o 12 muestras de profundidad en pantalla. No cubren capas ocultas ni alcanzan precisión de trazado completo.
6. Las imágenes grandes se dividen en tandas. Se conservan cámara, física, luz, color y profundidad hasta completar la imagen. Una barrera de GPU permite ceder el control al navegador. El presupuesto inicial por tanda es la parte entera de `7 000 000 / (tramos + 1)`. La optimización opcional ajusta el tamaño de las tandas según la espera. Se verificó el mismo resultado de imagen y el mismo total de instancias al distribuir el trabajo entre dos y cinco tandas.

Como referencia se estudió [Real-time Fiber-level Cloth Rendering, de Wu y colaboradores](https://people.csail.mit.edu/kuiwu/RTFR/rtfr.pdf#page=1), con generación procedural y niveles de detalle. Aquí se modela la pelusa superficial y la trama subyacente queda en el material. Un sistema de hilos completos y torsión interna requeriría datos textiles adicionales. Se consideraron sustitutos agregados y muestreo estocástico temporal. En la mesa completa se priorizó preservar todas las instancias solicitadas de una imagen.

El equipo ofrecía un adaptador WebGPU y la extensión de dibujo múltiple de WebGL. Se consideró llevar la compactación a compute shaders y generar los argumentos de [dibujo indirecto de WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/GPURenderPassEncoder/drawIndirect). Se conservó una única ruta WebGL 2 para compartir profundidad, materiales, fotografía y ejecución por archivo local. La CPU planifica los tiles y la GPU procesa los vértices en paralelo. No hay un segundo backend, pruebas de rendimiento WebGPU ni dependencia de la extensión de dibujo múltiple.

## Leer el diagnóstico

**B → Medidas** y **D** muestran la configuración aplicada. En imágenes pesadas se distingue la tanda actual de la última imagen completa.

| Indicador | Interpretación |
|---|---|
| Candidatas en la mesa | Población lógica antes del descarte por cámara, tronera y transición por raíz. |
| Previstas en cámara e instancias dibujadas | Total planificado tras el descarte de tiles y suma de las instancias enviadas en llamadas completadas por el motor. No mide píxeles visibles ni garantiza que la GPU haya finalizado. |
| Tras recortes, cobertura y densidad media ≈ | Integración espacial aproximada sobre el plano de juego, independiente de la oclusión. La media incluye las zonas sin hebras. La cobertura indica superficie con población asignada. No es el área opaca ocupada por fibras. |
| Alta resolución | Tiles cuya media supera el 80 % de la densidad solicitada. |
| Regiones y celdas afectadas | Tiles con estampaciones recientes y celdas de la malla de simulación. Se cuentan regiones, sin inventar un recuento individual de fibras deformadas. |
| Compresión e inclinación | Máximos del historial decaído. Las celdas en recuperación se identifican por edad y apoyo. La velocidad relativa corresponde al centro de contacto. El giro alrededor de Y también actúa fuera del centro. |
| Costes | CPU de muestreo, física, planificación y envío. GPU por tanda e imagen cuando hay consultas válidas. Hay solapamiento entre trabajo de CPU y GPU. La memoria gráfica es una estimación parcial de datos conocidos. |

Las vistas **Alta resolución**, **Límites de tiles** y **LOD** explican la distribución. **Contacto** resalta la carga presente. **Vectores** indica la inclinación. **Orientación original** codifica el eje de partida y **Orientación actual** la tangente local, que también depende de la curvatura natural. **Interacción** combina compresión e inclinación. **Recuperación** presenta la carga en naranja y la memoria en azul, con brillo decreciente. Las vistas de inspección permiten ver el paño bajo la silueta de las bolas.

## Límites, seguridad y comprobación

- El intervalo de densidad va desde una candidata por tile completo (1/161,29 fibras/mm²) hasta 104 018 fibras/mm² por la precisión entera de los descriptores de 32 bits. El límite aritmético supera con mucho las densidades ensayadas. **460** es el valor de partida de Unrestricted comprobado sobre la mesa completa. No se determinó un máximo absoluto de rendimiento del equipo.
- El campo RGBA32F de 512, 1024, 2048 o 4096 píxeles de ancho ocupa 2, 8, 32 o 128 MiB por copia. El selector valida el máximo de textura y restringe las asignaciones del campo a esos tamaños. La migración puede mantener dos copias temporalmente. WebGL no proporciona aquí la memoria libre exacta. La estimación textil excluye el resto de la escena, buffers de imagen y sobrecostes del controlador.
- Los valores inválidos se rechazan antes de sustituir la configuración. Ante un error gráfico detectado al aplicar los cambios se avisa y se intenta volver a Performance. Tras una pérdida de contexto la recuperación recarga la escena en Low y Performance cuando está disponible el almacenamiento de sesión. Se pierde el tiro. **F8** durante una imagen conserva la mesa, con remuestreo de la memoria textil.
- [Resultado del ensayo de GPU](evidence/fibers/geometry-gpu.json) y [metodología](TESTING.md). Se comprobó la cobertura por raíces y el movimiento de puntas por separado. [Rendimiento medido](BENCHMARKS.md). La prueba de 460 fibras/mm² sobre todo el plano requirió 24,34 segundos para una imagen en el M2. A esa carga, la simulación transcurre más despacio que el reloj de pared.
