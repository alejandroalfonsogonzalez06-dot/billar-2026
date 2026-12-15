# Informe final de Billiards Reality

## Integración local del 14 de diciembre de 2026

[Resultado consolidado](INTEGRATION_REPORT.md). La validación nueva está en evidence/integration. El registro de 1.600 selecciones acabó con 21 programas, 86 geometrías, 25 texturas y 38 oyentes. La prueba Full Table independiente estabilizó 88 geometrías en su configuración. La reconstrucción del HTML coincide por SHA-256.

## Documentación de las etapas anteriores

**Resultado entregado.** Aplicación local de billar 3D con diez escenarios, cinco cámaras, perfiles configurables, simulación independiente del render, herramientas técnicas y fotografía progresiva. Se puede [abrir el archivo autónomo](Billiards-Reality.html) o [compilar desde el código fuente](README.md). No necesita cuenta, servicio remoto ni contenido de pago.

![Detalle de las bolas de resina](evidence/02-resina.jpg)

## Resultado de la ampliación textil

**La vista general de J y la cámara de contacto utilizan el mismo paño.** El panel B ofrece Texture Only, Adaptive LOD, Dynamic Ball Zones y Full Table Geometry. Esta última variante permite desactivar el LOD, mantener el alcance ilimitado y exigir una densidad común para toda la superficie de juego. El perfil gráfico general y los siete perfiles textiles se eligen por separado.

En el [tiro del sandbox](evidence/fibers/sandbox-shot.mp4) la cámara cambia de orbital a seguimiento, se detiene sobre un punto de la trayectoria y muestra la recuperación del tejido. Los [otros dos vídeos](evidence/fibers/index.html) permiten apreciar el efecto a escala nominal y con ampliación de inspección. La [guía del paño](FIBERS.md) detalla cómo reproducirlo, las limitaciones ópticas de las fibras a distancia y las diferencias respecto a la versión anterior.

El cambio central fue reemplazar la zona de cámara por una distribución reproducible sobre 19 980 regiones con paño. La CPU prepara bloques y la GPU genera cintas curvas. El modelo físico usa el contacto resuelto, la velocidad lineal y angular y un campo persistente. El sombreado, la geometría y la modulación débil de la fricción consultan ese mismo estado. La cámara no interviene en la escritura de huellas.

## Qué se consiguió

El punto más convincente de la escena es la relación entre el movimiento de las bolas y su aspecto. Las marcas y los números giran con el cuerpo. Los reflejos consultan la posición y orientación de otras bolas incluso fuera de pantalla. El mismo estado dinámico que determina la fricción alimenta el sombreado y la geometría del paño. Las cestas conservan las bolas embocadas y responden a su carga.

Las vistas de [contacto](evidence/04-contacto.jpg) y [deformación](evidence/05-campo.jpg) muestran el mismo instante. La [secuencia de caída](evidence/README.md) permite distinguir el paso por la abertura, el contacto y el peso acumulado. El panel técnico y las pruebas automáticas permiten comprobar cada mecanismo sin deducirlo de una captura aislada.

## Alcance técnico y grado de fidelidad

| Categoría | Implementado | Límites |
|---|---|---|
| Simulación de cuerpos rígidos | Posición, velocidad, masa, gravedad, inercia, giro tridimensional, impulsos, fricción y rebote. | Esferas homogéneas y contactos discretos adaptativos. Sin prueba de estabilidad universal. |
| Aproximación física del tiro | Masa efectiva, brazo de palanca, giro, pérdidas, efecto del ángulo y del estado de la tiza, salto y desvío. | Algunos coeficientes son empíricos. Falta la flexión distribuida del taco, la mano y la colisión del mango. |
| Interacción con las cestas | Diecinueve modos por red, impactos recíprocos, oscilación amortiguada, peso colectivo y colisiones entre bolas. | Envolvente analítica deformable. No se simula la tensión ni el roce de cada hilo. |
| Tejido híbrido | Campo persistente de presión, inclinación y recuperación con influencia en el rozamiento. Cintas instanciadas en cualquier región, con flexión y compresión geométricas. | La carga se aproxima con una huella compartida y una presión normalizada. No hay un cuerpo físico por fibra. Las sombras microscópicas usan profundidad de pantalla y términos locales. |
| Aproximación visual dinámica | Reflejos analíticos, contacto, rebote cromático, compresión de la goma y la punta, vibración y marca sobre la blanca. | La compresión de la banda no modifica la forma de su colisionador y los reflejos no cubren todos los objetos del estudio. |
| Recursos procedurales | Vetas, cuero, costuras, cuerda, suelo, rayaduras, pigmentos, partículas con gravedad y resistencia del aire. | Patrones sintéticos. No hay escaneos de materiales ni transferencia acumulativa completa de cada resto de tiza. |
| Óptica y presentación | HDR con alternativa, MSAA, exposición, apertura, foco, desenfoque de esfera por velocidad y captura progresiva con muestreo de lente. | La profundidad de campo interactiva usa la profundidad visible. La integración fotográfica no resuelve iluminación global por caminos. |
| Audio | Impactos con HRTF, rodadura y deslizamiento espacializados, filtros, variación tímbrica, reverberación y ambiente. | Síntesis sin una respuesta acústica medida. Se comprobó señal, sin evaluación auditiva perceptual. |
| Sistemas de uso | Colocación, guía opcional, tiro, pausa, escalas temporales, paso, repetición física, vuelo, diagnóstico y PNG. | La repetición de un tiro no guarda sonido, polvo anterior ni movimientos de cámara. El diseño prioriza escritorio. |

No se implementaron un backend WebGPU, colisiones entre fibras, una reconstrucción de cada hilo de la trama, path tracing global, GI multirrebote, iluminación volumétrica física, simulación de polvo ambiental perturbado por el aire, autocolisión de cuerdas o una reconstrucción de materiales a partir de mediciones ópticas. Se priorizaron las interacciones reales, los primeros planos y la posibilidad de inspeccionarlos. Tampoco hay reglas de competición, red, progreso o rivales.

## Incidencias y resultados

Las iteraciones de inspección permitieron resolver interferencias de profundidad entre pizarra y paño, una protección de esquina incompleta, vibraciones de pilas de bolas, errores en el búfer de diagnóstico y obstáculos visuales de la cámara orbital. La primera prueba de red conservaba movimiento apreciable tras 20 segundos. La versión final predice el contacto, acopla los modos al impulso, subdivide más los pasos cuando se acumula peso y duerme conjuntos de baja energía.

- [76 comprobaciones numéricas y de escenarios](evidence/physics.txt) superadas. Se ensayaron 2000 pares oblicuos, 180 tiros aleatorios, seis bocas, cargas de hasta 16 bolas, deslizamiento, giro lateral, retroceso, barrido y recuperación.
- [70 verificaciones funcionales](evidence/functional.json) y [36 de integración textil](evidence/fibers/browser.json) superadas. Se verificaron [los 20 casos de aceptación](TESTING.md), la [copia sin red](evidence/offline.json) y la restauración del contexto WebGL de prueba.
- [Lecturas de GPU](evidence/fibers/geometry-gpu.json). A 0,2 fibras/mm² se contaron 643 733 raíces válidas repartidas entre todas las regiones de juego. En una prueba de contacto a 64 fibras/mm² se desplazaron 2535 de 20 106 puntas muestreadas más de 1 µm sin alterar sus raíces. En otro ensayo, la huella de un paso sin geometría visible reapareció al recuperar el render y se relajó con el reloj de simulación.
- [18 capturas generales y 46 imágenes de inspección](evidence/README.md), tres vídeos y [24 casos medidos](BENCHMARKS.md). Con perfil general Extreme y textil Realistic a 2880 × 1800 se observaron 34,81 FPS en J, 27,36 en A, 35,47 en C y 27,69 en G. En el ensayo textil independiente a 1280 × 800, la vista orbital con Full Table Geometry a 0,5 fibras/mm² alcanzó 51,28 FPS. Una imagen de Unrestricted a 460 fibras/mm² tardó 24,34 s, con más de 1482 millones de instancias enviadas antes de recortar por troneras. La memoria gráfica textil estimada de ese caso fue 132,31 MiB. La memoria residente total se desconoce.

El envío por tandas permite completar imágenes costosas sin reducir la densidad solicitada y deja un acceso de emergencia a Performance. Su precio es latencia entre imágenes. Para observación interactiva conviene ajustar densidad y encuadre. A cargas extremas el tiempo simulado progresa más despacio. Una pérdida de contexto restaurada con éxito reinicia la aplicación y descarta el tiro.

## Autoevaluación

La calidad visual es una valoración del autor. No se hizo un ensayo ciego frente a fotografías. Las composiciones de estudio y los primeros planos de resina se acercan a una fotografía de producto. A escala milimétrica todavía se reconoce la síntesis, especialmente en las hebras, las transiciones de detalle y la respuesta demasiado regular de algunos materiales. No afirmo indistinguibilidad de una filmación real.

| Criterio | Peso | Nota sobre 10 | Justificación |
|---|---:|---:|---|
| Fotorrealismo general | 25 % | 8 | Escala, composición y contacto consistentes. El entorno de estudio y las superficies grandes siguen siendo simplificados. |
| Microdetalle | 20 % | 8 | Geometría de tejido, rayaduras, costuras y tiza visibles. Hay repetición procedural y aproximaciones de oclusión. |
| Precisión física | 20 % | 8 | Pruebas numéricas amplias y giro real. Falta ajuste experimental y detección continua general. |
| Deformaciones dinámicas | 15 % | 8 | Flexión verificada en GPU y recuperación comprobada incluso fuera de cámara. El modelo de hilos y elastómeros es reducido. |
| Iluminación y reflejos | 10 % | 8 | Reflejos de esferas, taco y estudio, con límites en geometría secundaria e indirecta. |
| Rendimiento | 5 % | 7 | Hay perfiles interactivos e interrupción rápida. El ensayo de geometría máxima requiere segundos por imagen. |
| Calidad del código | 5 % | 8 | Tipado estricto, módulos aislados y pruebas reproducibles. Queda margen en cobertura de dispositivos y pruebas de larga duración. |

**Media ponderada estimada de 7,95/10.**

## Mejoras de mayor valor

1. Calibrar goma, tiza y paño con trayectorias filmadas, incluyendo la dispersión de parámetros entre tiros.
2. Comparar el modelo reducido con una red de partículas validada por fuerza y desplazamiento y medir el coste de sustituirlo.
3. Comparar las microsombras de pantalla con transporte de luz entre hebras y medir densidad, sección y distribución de longitudes en muestras de paño.
4. Ampliar el modo fotográfico con intersección de la geometría completa e iluminación secundaria convergente.
5. Contrastar rendimiento sostenido, variabilidad térmica, audio y compatibilidad en más navegadores y dispositivos.

## Actualización de equipamiento

Se mantienen los originales y se añaden Vintage Worn Edition y Vintage Worn Cue. [Galería](evidence/equipment/index.html) · [Memoria de reconstrucción](EQUIPMENT_RECONSTRUCTION.md) · [Mediciones](evidence/equipment/tests.json). Los resultados de la edición inicial descritos más arriba corresponden a su configuración de origen.

Se verificaron los cuatro emparejamientos, la persistencia, la restauración, la continuidad durante un golpe, las cestas cargadas, las cámaras y los escenarios. El intercambio conserva el sistema textil, el audio y el mundo físico. El campo de desgaste local, las partes inferiores de la mesa y el reverso del taco son interpretaciones de las referencias. La versión macOS incluye una aplicación WebKit local compilada para Apple Silicon. Su verificación automática recorre los cuatro emparejamientos mediante el selector, restaura los originales, realiza un tiro y comprueba el dibujo del equipo Vintage sin errores de WebGL. Las pruebas de interacción completas se realizaron en Chromium. La firma de la aplicación es local y no se ha notarizado.
