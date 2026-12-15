# Verificación

## Integración local del 14 de diciembre de 2026

Resultados nuevos en evidence/integration. Las suites históricas se ejecutaron sobre una copia para preservar las evidencias. status.txt registra códigos de salida. Con el servidor npm run dev activo se pueden repetir test:browser, test:fibers, test:equipment y evidence:integration mediante npm run. test:offline, test:equipment:memory y test:integration usan archivos locales. El nuevo test alterna 32 veces Full Table a 0,12 fibras/mm² sin LOD ni límite de distancia y compara los recursos tras calentar. Después prueba F8 en Vintage. Las secuencias usan una bola con velocidad inicial controlada. Se necesita Brave o BROWSER_PATH y Python con Pillow para las animaciones.

## Documentación de las etapas anteriores

## Cómo reproducirla

Desde la raíz, ejecuta `npm ci` y después los siguientes comandos.

```sh
npm run check
npm test
npm run build
npm run test:offline
npm run dev
```

En otra terminal, con el servidor de desarrollo abierto en 5173, ejecuta cada prueba por separado para no mezclar las cargas de GPU.

```sh
npm run test:browser
npm run test:fibers
npm run bench
npm run bench:fibers
npm run bench:stress
npm run evidence
npm run evidence:fibers
npm run evidence:movies
npm run evidence:gallery
```

El adaptador `scripts/browser.mjs` usa Brave en su ruta estándar de macOS o el ejecutable indicado por `BROWSER_PATH`. Sin esos dos, Playwright necesita un Chromium previamente instalado en su caché. Los scripts no descargan navegadores. `PORT` debe coincidir entre servidor y pruebas. Las pruebas generales usan 1440 × 900. Las series textiles usan 1280 × 800 y la comprobación de vértices 1100 × 720 de ventana inicial. Deja `WIDTH` y `HEIGHT` sin definir para reproducir estas condiciones. `npm run inspect` escribe un JPEG temporal en `.tmp`.

Los informes de navegador, capturas y benchmark se regeneran en `evidence/`. Para volver a guardar el registro físico usa `npm test > evidence/physics.txt`. Las capturas con tiempo controlado llaman al mismo director, render y solucionador que la experiencia. Los tiempos se expresan en segundos físicos, con independencia del factor de cámara lenta.

El ensayo `bench:stress` procesa una imagen de 460 fibras/mm² sin LOD ni límite de distancia. Puede tardar mucho y requiere una GPU capaz de completar las tandas. Es independiente del ensayo de rendimiento habitual. `evidence:movies` utiliza un ejecutable FFmpeg con libx264 en el PATH o señalado por `FFMPEG`. Guarda los JPEG intermedios en `.tmp/film`. La galería se reconstruye con los JSON, JPEG y MP4 existentes y se prueba sin conexión. No requiere FFmpeg para ver los vídeos.

`npm run package:verify` requiere Python 3, el ejecutable de navegador y la caché local de npm poblada por `npm ci`. Genera el ZIP, comprueba los CRC, extrae a un directorio temporal, instala con `npm ci --offline`, reconstruye, ejecuta las pruebas numéricas, abre la aplicación por archivo local sin red y verifica el visor. Se comparan byte por byte los HTML de juego y evidencias. No se incluyen dependencias ni la carpeta temporal.

## Ejecuciones realizadas

| Prueba | Resultado | Evidencia |
|---|---|---|
| TypeScript estricto y construcción | Completados, sin errores | `npm run build` y [HTML resultante](Billiards-Reality.html) |
| Simulación y escenarios | 50 comprobaciones originales y 26 textiles superadas | [Registro físico](evidence/physics.txt) |
| Funcional en Brave con GPU | 70 comprobaciones superadas, sin errores registrados de consola ni excepciones de página | [Informe funcional](evidence/functional.json) |
| Integración textil | 36 comprobaciones de modos, cámara, tiro, cambios de perfil, interrupción y recuperación | [Informe textil](evidence/fibers/browser.json) |
| Geometría en GPU | Posiciones, persistencia, cortes y puntas comprobadas mediante transform feedback | [Datos de la GPU](evidence/fibers/geometry-gpu.json) |
| HTML autónomo | Carga, tiro, pausa, Full Table Geometry a 0,5 fibras/mm², C y F8 sin solicitudes HTTP ni error GL | [Informe sin red](evidence/offline.json) |
| Rendimiento | 9 casos generales, 14 series textiles y 1 imagen Unrestricted con error GL 0 | [Informe y datos](BENCHMARKS.md) |
| Inspección | 18 capturas generales, 46 imágenes en el visor textil, 11 comparaciones y 3 vídeos de 211 fotogramas | [Índice visual](evidence/README.md) |

La prueba del HTML autónomo se realiza sin `?test=1`. A través de la interfaz se lanza un tiro, se pausa, se configura Full Table Geometry a 0,5 fibras/mm² y se leen 1 611 285 instancias sin LOD. Se selecciona la bola 8 con seguimiento, se ajusta la distancia a 3 mm y se fija la cámara. Tras volver a orbital, Alt + clic abre una zona del paño y se introduce manualmente 64 fibras/mm². Se comprueba que la población de toda la mesa supera 200 millones, que el encuadre envía una fracción y que el tiempo y las celdas afectadas en pausa permanecen iguales. F8 devuelve la aplicación a Texture Only. La prueba registra todas las peticiones HTTP o HTTPS e impone que la lista esté vacía.

## Matriz de los 20 casos textiles

Los resultados corresponden al [registro numérico](evidence/physics.txt), al [navegador](evidence/fibers/browser.json) y a la [lectura de GPU](evidence/fibers/geometry-gpu.json). Las intensidades e inclinaciones del campo son adimensionales.

| Nº | Caso | Resultado comprobado |
|---:|---|---|
| 1 | Sandbox, cuatro modos | La vista general envió 0, 177 240, 186 765 y 547 833 instancias con las configuraciones del ensayo. Los cuatro modos cargaron con error GL 0. |
| 2 | Toda la superficie | A 0,2 fibras/mm² se verificaron raíces válidas en los 19 980 tiles con paño. [Vista de cobertura](evidence/fibers/coverage.jpg). |
| 3 | Centro y extremos | Cinco inspecciones a 80 fibras/mm² en el ensayo, más capturas a 210 en el [centro](evidence/fibers/cloth-middle.jpg) y las esquinas [NO](evidence/fibers/cloth-nw.jpg), [NE](evidence/fibers/cloth-ne.jpg), [SO](evidence/fibers/cloth-sw.jpg) y [SE](evidence/fibers/cloth-se.jpg). |
| 4 | Alejamiento sin LOD | De 12 mm a 9 m, nueve distancias y 386 704 candidatas en el plano en todas ellas. Solo varió la cantidad dentro del encuadre. |
| 5 | Acercamiento adaptativo | Creció la población central y se mantuvo el fondo de baja densidad. [Distribución](evidence/fibers/adaptive-map.jpg). |
| 6 | Cambio de cámara | Mismo instante, posiciones, revisión e historial al recorrer las cinco cámaras. El campo pasó de 313 a 334 celdas mientras estaba en Texture Only y mantuvo 334 al regresar. [Tiro de la blanca](evidence/fibers/sandbox-shot.mp4). |
| 7 | Reposo | Presión de la celda muestreada 0,428 con inclinación histórica cero. Se mantuvo la carga tras 0,45 s. |
| 8 | Rodadura lenta | A 0,15 m/s y giro de rodadura, inclinación X de 0,142. |
| 9 | Deslizamiento | A igual velocidad sin giro, inclinación X de 0,667. |
| 10 | Efecto lateral | A 120 rad/s sobre Y se obtuvieron signos opuestos de cizalla a ambos lados de la esfera. |
| 11 | Retroceso | A igual velocidad con giro opuesto al de rodadura, inclinación X de 0,761. Con avance excedente se invirtió a −0,465. |
| 12 | Alta velocidad | A 10 m/s y 240 Hz no hubo huecos en 860 muestras del barrido. También se ensayó 9 m/s con muestreo de 30 Hz. |
| 13 | Elevación y vuelo | Sin carga a 0,2 mm de separación durante el primer paso y sin depósitos tras 100 ms de caída desde 24 cm de separación. El impacto posterior sí dejó huella. |
| 14 | Varias bolas | 16 apoyos y 503 celdas afectadas. Una segunda zona solapada aumentó la población sin duplicarla. [Cuatro estelas](evidence/fibers/simultaneous-field.jpg). |
| 15 | Recuperación | Tras una constante de tiempo quedó 0,367879 de la presión. Se comprobó la limpieza posterior y la restitución de las puntas en GPU. |
| 16 | Simulación desactivada | Sin escrituras y con movimiento de la esfera. Se comprobó también la variante sin persistencia y el interruptor exclusivamente visual en un instante pausado. |
| 17 | Densidad | Incremento de 64 a 120 en un disco de radio 3 mm con 1814 direcciones comunes preservadas. [Comparaciones a 8, 64, 210 y 460](evidence/fibers/index.html). |
| 18 | Configuración | Aplicación conjunta de pestañas, perfiles, remuestreo a 4096 y 1024, cambio de tiempo de relajación, repetición y estabilidad al variar las tandas. |
| 19 | Fallos de configuración | Rechazo de densidad y resolución inválidas, interrupción de Unrestricted por F8 y reinicio Low con Performance tras restaurar el contexto. |
| 20 | Rendimiento y memoria | [15 casos textiles](BENCHMARKS.md) con CPU, consultas GPU, tiempos por imagen, tamaño del campo y estimación parcial de datos gráficos. |

### Cómo se midió geometría real

[verify-gpu.mjs](scripts/verify-gpu.mjs) añade una salida de prueba al mismo programa de vértices antes de enlazarlo. Tras el dibujo indexado, repite una muestra de punta por instancia como puntos sin rasterización con los mismos atributos, uniformes y descriptores. Lee con transform feedback la raíz, el identificador, la posición de la punta y el estado. Esta segunda pasada solo ocurre en la prueba.

- De 644 511 candidatas en vista orbital a 0,2 fibras/mm² se descartaron 778 por las bocas. Quedaron **643 733 raíces válidas**. Las 19 980 regiones conservaron al menos una. No se repitieron direcciones, no hubo raíces fuera del plano ni dentro de los cortes y el error máximo respecto al generador de referencia fue 0,167 µm. Es una comprobación exhaustiva de esa densidad concreta. A 460 se verificaron los envíos y la imagen acabada.
- De 20 106 puntas de una muestra local a 64 fibras/mm², 2535 se movieron más de 1 µm y 2302 descendieron más de 1 µm al habilitar la deformación. El mayor desplazamiento fue 0,317 mm. Ninguna raíz cambió. El control de microsombras modificó 21 745 componentes de color en la comparación específica.
- Con la cámara fuera de la zona y cero instancias durante el paso, se obtuvo una compresión residual de 0,432 al volver a los 0,55 s. Las 1814 puntas examinadas en un disco central se habían desplazado más de 1 µm. Las raíces comunes coincidieron tras elevar la densidad y pasar por Adaptive y Dynamic Ball Zones. La zona dinámica en retirada redujo el número de puntas presentes. A los 11 s todas las puntas de referencia habían vuelto a menos de 1 µm de la posición original.

## Comprobaciones cuantitativas

- En choque frontal, una bola llega a 2 m/s y la otra sale a 1,945 m/s. En 2000 pares con posiciones y velocidades oblicuas pseudoaleatorias, la máxima ganancia de energía cinética observada fue 0 J y el error máximo de momento lineal fue 1,07 × 10⁻¹⁶ kg·m/s. El conjunto incluye pares que ya se separan. El test también exige transferencia de giro.
- Desde 0,40 m, la caída a 100 ms dio 0,350269 m, dentro de 1 mm del modelo de caída libre. Se midió deslizamiento a 50 ms y rodadura pura a 150 ms. Con 1 m/s inicial sin giro, la rapidez a 150 ms fue 0,713818 m/s, próxima a 5/7. La orientación acumulada se contrasta con distancia dividida por radio.
- Se comprobó el signo de las velocidades después de golpes altos y bajos, la desviación lateral de un tiro elevado, el salto y la pérdida de energía en banda.
- Se ensayaron las seis bocas y velocidades de 0,55 a 9 m/s en la lateral. Con ocho bolas en la misma red se midieron 32,33 mm de flecha en reposo. Con dieciséis se registraron máximos de 59,05 a 61,61 mm según frecuencia. La separación mínima de centros al final superó 57,12 mm. Se verificó que el conjunto despierta y vuelve a su forma al retirar la carga.
- Las aperturas terminaron en estados idénticos de posición, velocidad, giro y orientación tras tres segundos alimentados a 30, 60, 144 y 240 FPS lógicos con la misma frecuencia física. Los picos muestreados difieren porque los instantes de observación no coinciden. El caso de bandas también compara 30 y 144 FPS. Un tiro repetido desde la instantánea reprodujo el estado de referencia.
- En 180 tiradas pseudoaleatorias a distintas frecuencias, se detectó una salida que superó la altura de banda y ninguna fuga por debajo del umbral. La energía mecánica observada antes de la captura no superó la inicial. Esto no demuestra estabilidad incondicional ni sustituye un ensayo de laboratorio.
- Las pruebas de A–J comprueban estado, contactos o propiedades de cámara según el escenario. La prueba adicional de C mueve la cámara y exige que las seis bolas sigan entrando.

## Navegador e inspección

Se probaron movimiento, zoom, controles temporales, cambio de potencia, punto de golpe, altura, tiza, guía de puntería, lanzamiento, repetición, recolocación por arrastre, reinicio, cámaras, accesos macro, perfiles, personalización, vistas de diagnóstico, los diez escenarios, silencio, pantalla completa, ayuda, ocultación de interfaz y descarga del modo fotográfico. La captura progresiva alcanzó 48 muestras. El analizador Web Audio conectado al bus registró una señal con pico de 0,0258 en la última pasada. No se realizó una prueba auditiva en auriculares.

Tras 15 reinicios alternos los contadores comparados de Three.js fueron 14 texturas y 88 geometrías en ambos puntos de control. Esto detecta crecimiento evidente, sin garantizar la ausencia total de fugas. Se comparó una región de 360 × 180 de la misma imagen pausada en A con el contacto textil activado y desactivado. 18 671 componentes de color cambiaron en más de dos niveles de 8 bits. La prueba detecta una contribución visual real, sin identificar cuántas hebras se movieron ni medir fidelidad mecánica.

La revisión visual incluyó la vista general, el corte cenital y la parte inferior, el plano rasante, las costuras, la blanca y el taco, el rack, las redes en caída y carga, las vistas de contacto y la gira de cámara. Se inspeccionaron también tamaños de ventana de 390 × 844 y 1920 × 1080. La ventana estrecha se emuló en escritorio.

## Defectos encontrados y correcciones

| Síntoma observado | Corrección y nueva comprobación |
|---|---|
| La madera se veía por encima del paño en grandes bloques | Separación de la pizarra y el tejido. Revisión en cámara orbital y cenital. |
| El antiguo detalle local se terminaba a 34 cm | Distribución fija y evaluación por raíz con modos independientes. Ensayo de 12 mm a 9 m y lectura de vértices. |
| Las bolas parecían suspendidas en planos bajos | Oclusión local más intensa y reflexión del propio sombreado de contacto sobre el paño. Revisión con la 8 y el rack. |
| La red conservaba movimiento residual con muchas bolas | Resolución predictiva antes de integrar posiciones, sesgo acotado, más subpasos según carga y criterio de reposo colectivo. Se repitieron los ensayos con 8 y 16. |
| Una bola podía cruzar la protección tras un rebote bajo | Se añadió el contacto elevado y se ajustó el arco a la envoltura de cuero de esquina. Repetición del barrido de 180 tiros. |
| Error de radio NaN al visualizar los colisionadores | Corrección de la longitud del búfer de tripletas XYZ. Repetición de todas las vistas sin errores. |
| Al orbitar se cancelaba el resto de C | Separación del control de cámara y del calendario físico, con regresión automática. |
| Las paredes o el techo tapaban la escena desde fuera | Secciones de pared retiradas según la posición del observador y techo de una cara. Revisado en tres ángulos. |
| Partículas ocultas en el cuerpo del taco | Emisión desde el perímetro de la suela e integración analítica con gravedad y resistencia. Revisión de la captura 12. |
| Una región menor que un tile podía perderse si el límite de distancia no alcanzaba a sus esquinas | Cota conservadora por punto más cercano y recorte final en shader. A 4,5 mm se conservaron 3133 raíces y ninguna quedó fuera del alcance. |
| Las zonas de bola tenían bordes cuadriculados | Cálculo radial sobre la raíz, máscara de bolas por tile e interpolación de distancia para el rastro. Inspección en vistas de detalle y LOD. |
| Se prolongaban marcas al recolocar una bola o después de un vuelo | Invalidación de la trayectoria anterior y exigencia de apoyo. Ensayos de recolocación y aterrizaje. |
| Cargas extremas podían bloquear la interacción durante el envío | División con barreras de GPU e interrupción por F8. En dos y cinco tandas se obtuvo el mismo hash de los píxeles muestreados. |

## Repetición de las secuencias

Se generaron los tres vídeos dos veces en sesiones distintas del mismo navegador. Los registros JSON de tiempo, compresión, inclinación e instancias de los 633 fotogramas coincidieron byte por byte. Las capturas JPEG y los MP4 derivados de capturas nuevas presentaron pequeñas diferencias de píxel. Para dimensionarlas se comparó el fotograma 42 de cada par de secuencias con el filtro PSNR de FFmpeg. Las relaciones fueron de 74,60 a 74,83 dB. Al codificar de nuevo los mismos JPEG de la serie nominal se obtuvo un MP4 idéntico. [Datos de la repetición](evidence/fibers/reproduction.json).

La verificación del ZIP compara la compilación del juego y la reconstrucción del visor a partir de las evidencias suministradas. Una nueva ejecución de las capturas o de los benchmarks puede producir archivos distintos.

## Alcance

Se probó el motor Chromium de Brave con Metal. Se provocó y restauró una pérdida de contexto con `WEBGL_lose_context`. No se forzó el agotamiento físico de memoria, un fallo del controlador ni una sesión de carga de varias horas. No se ejecutó una matriz de navegadores independientes. Los escenarios reproducibles no validan por sí mismos que la imagen se confunda con una filmación. Los límites de representación se especifican en el [informe final](FINAL_REPORT.md).

## Pruebas de equipamiento

Ejecuta `npm run build` y mantén `npm run dev` en otra terminal. Si usas otro puerto propaga el mismo valor de PORT a los comandos de navegador. La ruta de Brave se detecta en macOS. BROWSER_PATH admite otro Chromium local. Los scripts de pruebas no requieren servicios remotos.

| Comando | Resultado comprobado |
| --- | --- |
| `npm test` | Física, escenarios, precisión temporal y recuperación del paño |
| `npm run test:browser` | Interacción original, sonido, cámaras, perfiles, fotografía, diagnósticos y recursos |
| `npm run test:fibers` | Salida de vértices, cobertura, rangos, interacción, controles y recuperación de contexto |
| `npm run test:equipment:memory` | 1.600 selecciones en el panel sin conexión con muestreo de memoria y recursos cada 80 acciones en Chromium |
| `npm run test:equipment` | HTML en modo desconectado, selector, persistencia, continuidad, cuatro combinaciones, colisionadores, memoria, audio, GPU Vintage y galería |
| `npm run test:offline` | Arranque local, tiro, pausa, cobertura completa, cámara de seguimiento y F8 |
| `npm run evidence:equipment` | Regenera capturas, miniaturas y cinco animaciones con Python 3 y Pillow. Vuelve a compilar el HTML para incorporar las nuevas miniaturas |
| `npm run bench:fibers -- --vintage` | Perfiles de carga sobre la mesa Vintage |
| `npm run bench:stress -- --vintage` | Un fotograma Unrestricted, que puede tardar decenas de segundos |
| `npm run build:mac` | Compila con Swift, firma local y verifica en WebKit las cuatro combinaciones, la restauración, un tiro y el renderizado Vintage sin mostrar una ventana |
| `npm run package:mac` | Recompila HTML y aplicación, incluye fuentes y evidencias y comprueba el ZIP |

El ensayo de reflejos aísla las mallas de latón mediante las capas de cámara. Compara los píxeles obtenidos en modo de estudio y modo dinámico con la bola en la entrada y después en la cesta. El ensayo de recursos calienta las cuatro combinaciones antes de comparar las cuentas iniciales y finales. El de audio espera a que la bola tenga apoyo después del salto inicial. El comparador comprueba que las imágenes se decodifican sin red y que el deslizador responde al teclado. El [informe de equipo](evidence/equipment/tests.json) y la [lectura de vértices Vintage](evidence/equipment/geometry-gpu.json) contienen los datos de las aserciones.

La [prueba prolongada](evidence/equipment/memory.json) se ejecuta en una página nueva a 640 × 400. Tras 40 pulsaciones de calentamiento recorre 400 veces las cuatro combinaciones mediante los botones del panel. Comprueba el estado de las bolas y lee un píxel después de cada tanda de 80 selecciones para sincronizar la GPU. Solicita recolección de memoria y toma una muestra de V8 y otra del DOM. Las 21 lecturas conservan exactamente los mismos contadores de recursos de Three.js y de elementos de la página. Los umbrales de detección de crecimiento son 2 MiB de memoria JavaScript en todo el ensayo, 512 KiB en sus últimos 480 cambios, 1 MiB de almacenamiento auxiliar y 100 nodos de navegador. Estos límites permiten variaciones en compilación y cachés. No representan mediciones de memoria privada del controlador gráfico.
