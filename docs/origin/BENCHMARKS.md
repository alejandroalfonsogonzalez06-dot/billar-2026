# Rendimiento medido

## Integración local del 14 de diciembre de 2026

Apple M2, Brave Chromium 158, 1280 × 800. Series consecutivas sin capturas simultáneas mediante node scripts/fiber-bench.mjs y su variante --vintage. Datos en evidence/integration/*-benchmark.json y *-solo.log. Las primeras pasadas coincidieron parcialmente con otras tareas y se excluyen de la tabla. El orden, la temperatura y la carga del equipo pueden influir. Una pasada por modelo no permite atribuir causalidad.

| Modo | Fibras/mm² objetivo | Vista | FPS Studio | FPS Vintage |
|---|---:|---|---:|---:|
| Texture Only | 0 | orbital | 49.46 | 33.13 |
| Adaptive LOD | 46 | macro | 47.85 | 39.79 |
| Adaptive LOD | 210 | macro | 25.85 | 24.33 |
| Adaptive LOD | 460 | macro | 17.51 | 16.23 |
| Dynamic Ball Zones | 1 | orbital | 46.07 | 38.22 |
| Dynamic Ball Zones | 8 | orbital | 25.93 | 37.37 |
| Dynamic Ball Zones | 14 | orbital | 18.77 | 27.83 |
| Full Table Geometry | 0.12 | orbital | 38.34 | 55.48 |
| Full Table Geometry | 0.5 | orbital | 23.34 | 34.14 |
| Full Table Geometry | 1 | orbital | 13.15 | 20.06 |
| Full Table Geometry | 2 | orbital | 6.91 | 11.58 |
| Full Table Geometry | 8 | orbital | 1.92 | 3.62 |
| Full Table Geometry | 8 | macro | 15.97 | 20.25 |
| Adaptive LOD | 210 | orbital | 48.51 | 59.96 |


## Documentación de las etapas anteriores

[Visor interactivo](evidence/fibers/index.html) · [Series textiles](evidence/fibers/benchmark.json) · [Unrestricted](evidence/fibers/stress.json) · [Perfiles generales](evidence/benchmark.json)

## Lectura rápida

En el Apple M2 probado, Full Table Geometry a 0,5 fibras/mm² mantuvo 51,28 FPS en la vista general de 1280 × 800. A 1 fibra/mm² se observaron 20,13 FPS y a 8 fibras/mm², 3,46 FPS. En seguimiento macro, a la misma densidad de 8, se observaron 20,26 FPS. El recorte de tiles fuera del encuadre reduce el trabajo en cámara y mantiene la cobertura lógica.

**Unrestricted a 460 fibras/mm² completó una imagen en 24,3396 s.** Se enviaron 1 482 384 097 instancias y 14 823 840 970 triángulos textiles en 1271 tandas. La GPU acumuló 15,7098 s de trabajo según el temporizador. Este ensayo comprueba que la imagen termina con todos los envíos previstos. Hay una sola observación, sin estimación de FPS sostenidos ni percentil. [Imagen obtenida](evidence/fibers/unrestricted.jpg).

## Equipo y condiciones

- MacBook Air, Apple M2, CPU de 8 núcleos, 16 GiB de memoria unificada, macOS sobre Darwin 25.6.0 arm64.
- Brave en modo headless, motor 158.0.8127.108 informado por Playwright. WebGL 2 mediante ANGLE Metal Renderer Apple M2. Tamaño máximo de textura 16 384 px, máximo de 4 muestras, temporizador GPU disponible.
- Compilación local de desarrollo. Un único equipo, sin carga de fondo ni temperatura controladas. Todos los casos terminaron con código de error WebGL 0. No se midieron otros chips ni WebGPU.

## 1. Modos textiles y densidad

El [ensayo](scripts/fiber-bench.mjs) usa J con 16 bolas, de las que cuatro reciben velocidades iniciales. La escala es 1, con 1280 × 800 píxeles de render, MSAA 4×, mapa de sombras 2048, esferas de 96 segmentos, reflejos dinámicos, sombras de contacto, física a 1440 Hz y cinco iteraciones base. Profundidad de campo y desenfoque de movimiento apagados. La cámara es orbital a 4,56 m o de seguimiento de la blanca con 17 mm de distancia de trabajo.

Se mantiene Realistic como base textil con 320 µm de longitud nominal, 21 µm de grosor, 3 tramos, microsombras, sombreado y filtrado medios. El campo persistente de 2048 × 1024 se muestrea a 720 Hz con precisión media. Se usa alcance ilimitado y solo Adaptive tiene LOD por distancia. Los radios de detalle y de zonas son 48 y 35 mm. Texture Only conserva la dinámica sin enviar cintas ni ejecutar sus microsombras. La fila 15 usa el perfil Unrestricted completo, con 5 tramos, precisión, sombreado y filtrado altos, campo 4096 × 2048 y muestreo a 1440 Hz. La optimización adaptativa está desactivada.

### Población y cobertura

Densidades en fibras/mm². **Mesa** es la población candidata lógica. **Envío** es la media por imagen de instancias de WebGL contadas con `drawElementsInstanced`. El script exige coincidencia con el plan visible y el contador del motor. El descarte por boca y transición se produce después. **Media** es la densidad efectiva estimada sobre toda el área útil. La cobertura estima la superficie que recibe población, sin descontar la oclusión o las fibras subpíxel. En el modo adaptativo puede alcanzar el 100 % manteniendo solo una densidad residual en casi toda la mesa.

| ID | Modo | Cámara | Solicitada | Mesa | Envío | Media ≈ | m² ≈ | % ≈ |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 1 | Texture Only | Orbital | — | 0 | 0 | 0,0000 | 0,0000 | 0,00 |
| 2 | Adaptive LOD | Macro | 46 | 429 299 | 125 204 | 0,1068 | 3,2185 | 100,00 |
| 3 | Adaptive LOD | Macro | 210 | 1 328 900 | 523 521 | 0,2918 | 3,2185 | 100,00 |
| 4 | Adaptive LOD | Macro | 460 | 2 700 259 | 1 130 721 | 0,5737 | 3,2185 | 100,00 |
| 5 | Dynamic Ball Zones | Orbital | 1 | 107 435 | 107 435 | 0,0228 | 0,1003 | 3,12 |
| 6 | Dynamic Ball Zones | Orbital | 8 | 855 775 | 855 775 | 0,1827 | 0,1003 | 3,12 |
| 7 | Dynamic Ball Zones | Orbital | 14 | 1 497 327 | 1 497 327 | 0,3198 | 0,1003 | 3,12 |
| 8 | Full Table Geometry | Orbital | 0,12 | 386 704 | 386 704 | 0,1200 | 3,2185 | 100,00 |
| 9 | Full Table Geometry | Orbital | 0,5 | 1 611 285 | 1 611 285 | 0,5000 | 3,2185 | 100,00 |
| 10 | Full Table Geometry | Orbital | 1 | 3 222 570 | 3 222 570 | 1,0000 | 3,2185 | 100,00 |
| 11 | Full Table Geometry | Orbital | 2 | 6 445 146 | 6 445 146 | 2,0000 | 3,2185 | 100,00 |
| 12 | Full Table Geometry | Orbital | 8 | 25 780 588 | 25 780 588 | 8,0000 | 3,2185 | 100,00 |
| 13 | Full Table Geometry | Macro | 8 | 25 780 588 | 1 996 901 | 8,0000 | 3,2185 | 100,00 |
| 14 | Adaptive LOD | Orbital | 210 | 177 240 | 177 240 | 0,0550 | 3,2185 | 100,00 |
| 15 | Unrestricted | Orbital | 460 | 1 482 384 097 | 1 482 384 097 | 460,0000 | 3,2185 | 100,00 |

### Tiempos y memoria textil

Todos los tiempos en ms por imagen completa. **N** es el número de imágenes, **tandas** el promedio por imagen. **Huella** es parte del tiempo de física. **Plan** incluye cobertura y preparación de descriptores y es parte del envío CPU. **GPU** incluye toda la escena. El campo CPU se mide con `byteLength`. **GPU ≈** estima MiB de datos textiles contando una copia del campo, descriptores, la rejilla y la geometría reutilizable. Se excluyen cachés del controlador, otros materiales, objetivos HDR, memoria de JS y asignaciones temporales. No se midió memoria residente total. En memoria unificada los dos valores no se deben sumar para inferir la cantidad física ocupada.

| ID | N | Tandas | FPS | ms | p95 | Física | Huella | CPU render | Plan | GPU | Campo CPU MiB | GPU ≈ MiB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 48 | 1 | 60,44 | 16,55 | 17,60 | 0,106 | 0,052 | 3,36 | 0,03 | 9,79 | 32 | 32,32 |
| 2 | 48 | 1 | 60,36 | 16,57 | 17,60 | 0,085 | 0,042 | 1,96 | 1,11 | 9,36 | 32 | 32,38 |
| 3 | 48 | 1 | 39,70 | 25,19 | 45,00 | 0,085 | 0,037 | 24,28 | 1,04 | 21,71 | 32 | 32,38 |
| 4 | 48 | 1 | 21,16 | 47,25 | 62,70 | 0,085 | 0,042 | 46,18 | 1,06 | 42,45 | 32 | 32,38 |
| 5 | 48 | 1 | 60,50 | 16,53 | 17,60 | 0,067 | 0,029 | 1,23 | 0,42 | 8,84 | 32 | 32,38 |
| 6 | 48 | 1 | 52,19 | 19,16 | 20,10 | 0,133 | 0,056 | 18,27 | 0,68 | 16,35 | 32 | 32,41 |
| 7 | 48 | 1 | 37,78 | 26,47 | 28,80 | 0,150 | 0,050 | 25,59 | 0,91 | 22,94 | 32 | 32,44 |
| 8 | 48 | 1 | 60,25 | 16,60 | 17,30 | 0,085 | 0,037 | 2,22 | 1,43 | 9,88 | 32 | 33,31 |
| 9 | 48 | 1 | 51,28 | 19,50 | 20,70 | 0,108 | 0,054 | 18,87 | 1,84 | 16,45 | 32 | 33,31 |
| 10 | 20 | 2 | 20,13 | 49,69 | 50,60 | 0,170 | 0,090 | 3,64 | 2,29 | 25,79 | 32 | 33,31 |
| 11 | 20 | 4 | 12,06 | 82,91 | 84,20 | 0,170 | 0,090 | 4,12 | 2,44 | 45,35 | 32 | 34,31 |
| 12 | 8 | 15 | 3,46 | 288,70 | 449,90 | 0,163 | 0,050 | 7,10 | 3,10 | 198,95 | 32 | 34,31 |
| 13 | 18 | 2 | 20,26 | 49,36 | 50,90 | 0,150 | 0,072 | 2,35 | 1,08 | 20,64 | 32 | 32,44 |
| 14 | 48 | 1 | 60,12 | 16,63 | 17,30 | 0,098 | 0,056 | 2,98 | 2,34 | 9,80 | 32 | 33,31 |
| 15 | 1 | 1 271 | — | 24 339,60 | — | 0,300 | 0,100 | 291,50 | 8,00 | 15 709,82 | 128 | 132,31 |

El ensayo sustituye el programador de la interfaz por una secuencia controlada. Mantiene el mundo, cámara, shaders, barreras y postprocesado del producto. Avanza la física 1/120 s por imagen para comparar el mismo trabajo. La serie de 48 imágenes cubre 0,4 s simulados, aunque el tiempo de pared sea distinto. Se descartan cinco imágenes iniciales salvo en la prueba de estrés. El inicio de cada imagen y cada tanda posterior esperan a `requestAnimationFrame` y a la disponibilidad del trabajo anterior. Al cierre se lee un píxel para sincronizar. El tiempo total incluye esperas y el FPS se calcula como imágenes completas entre segundos transcurridos. La ventana corta y la fase del refresco explican medias algo superiores a 60.

Se usa `performance.now()` para el trabajo CPU. Los tiempos GPU suman consultas `EXT_disjoint_timer_query_webgl2` de todas las tandas de una imagen. En esta ejecución se obtuvieron respuestas válidas para todas ellas. CPU, GPU y espera del navegador se solapan. El p95 se toma de los intervalos entre inicios de imagen, incluido el último hasta la lectura final. Con ocho muestras puede coincidir con el máximo. El JSON de una sola imagen conserva el inverso de su duración en `fps` y la duración en `p95` por uniformidad de formato.

## 2. Perfiles gráficos generales

La [prueba general](scripts/bench.mjs) usa el bucle y la interfaz de la aplicación con el textil Realistic predeterminado. Ventana de 1440 × 900 píxeles CSS. Cada perfil cambia resolución, MSAA, detalle de la escena y frecuencia física. Se descartan 18 callbacks iniciales y se miden al menos tres segundos y 40 intervalos de animación. C adelanta 3,2 s antes del calentamiento. Esta serie mide cadencia de callbacks. Para configuraciones que requieran varias tandas por imagen debe usarse la primera serie.

| Perfil | Escena | Render | MSAA | Intervalos | FPS | ms | p95 | CPU ms | GPU ms | Último plan visible |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Low | J | 1008 × 630 | 0 | 181 | 60,00 | 16,67 | 16,80 | 3,58 | 7,29 | 177 240 |
| Medium | J | 1440 × 900 | 0 | 180 | 60,00 | 16,67 | 16,70 | 3,36 | 8,38 | 177 240 |
| High | J | 1440 × 900 | 2 | 181 | 60,00 | 16,67 | 16,80 | 3,46 | 8,84 | 177 240 |
| Ultra | J | 1944 × 1215 | 4 | 179 | 59,34 | 16,85 | 16,80 | 8,91 | 13,89 | 177 240 |
| Extreme | J | 2880 × 1800 | 4 | 105 | 34,81 | 28,73 | 50,00 | 24,33 | 25,30 | 177 240 |
| High | A | 1440 × 900 | 2 | 181 | 60,00 | 16,67 | 16,70 | 3,18 | 15,68 | 561 793 |
| Extreme | A | 2880 × 1800 | 4 | 83 | 27,36 | 36,54 | 50,10 | 36,50 | 33,13 | 564 214 |
| Extreme | C | 2880 × 1800 | 4 | 107 | 35,47 | 28,19 | 33,40 | 9,89 | 25,43 | 92 584 |
| Extreme | G | 2880 × 1800 | 4 | 84 | 27,69 | 36,11 | 66,70 | 31,86 | 32,06 | 177 240 |

J corresponde al sandbox, A al contacto textil, C a la cesta múltiple y G a la apertura. La columna CPU de esta segunda serie contabiliza simulación y envío en el hilo principal, con posibles esperas del controlador. GPU es la media de la última lectura asíncrona disponible en cada muestra. El plan visible es una observación al final del caso.

## Interpretación y límites

La geometría escala con el área visible, densidad y tramos. En vista completa, 8 fibras/mm² implican unos 25,8 millones de instancias antes del recorte de bocas. El trabajo dominante al aumentar la densidad es el envío y procesamiento de geometría, además del intervalo entre tandas. La división evita construir una matriz por raíz y deja responder al navegador, pero añade latencia. El número de descriptores depende de la representación binaria de la población, de modo que su memoria no crece linealmente con la densidad.

La actualización de la simulación emplea un campo compartido. El tiempo de muestreo se refiere a las escrituras barridas, sin aislar el coste completo de fricción, lectura de estado o sincronización de texturas. En el bucle interactivo un intervalo superior a 120 ms por imagen ralentiza el reloj simulado. Los resultados son mediciones breves y específicas de este dispositivo. No permiten inferir autonomía, máximos sin sincronización, rendimiento sostenido ni tiempos de otros equipos.

## Edición Vintage con ambos modelos activos

Medición local con Apple M2, ANGLE Metal, 1280 × 800, MSAA 4×, perfil gráfico Custom y cámara orbital salvo las filas macro. Son ensayos de este dispositivo y de cada encuadre. La densidad y la distancia de render se ajustan por separado del perfil gráfico.

| Modo | Fibras/mm² solicitadas | Imágenes medidas | Tiempo medio | FPS |
| --- | ---: | ---: | ---: | ---: |
| Texture Only | sin geometría | 48 | 16,67 ms | 59,98 |
| Adaptive LOD, orbital | 210 | 48 | 16,72 ms | 59,80 |
| Adaptive LOD, macro | 210 | 48 | 22,26 ms | 44,91 |
| Adaptive LOD, macro | 460 | 48 | 34,75 ms | 28,78 |
| Dynamic Ball Zones | 14 | 48 | 36,72 ms | 27,23 |
| Full Table Geometry | 0,5 | 48 | 28,86 ms | 34,65 |
| Full Table Geometry | 8 | 8 | 376,48 ms | 2,66 |

El [ensayo extremo](evidence/equipment/stress.json) completó un único fotograma Unrestricted a 460 fibras/mm². El navegador envió 1.482.384.097 candidatas antes de los descartes locales, con cobertura lógica completa. Tiempo total de 27,38 s para esa imagen en 1.271 tandas. El resultado ilustra el coste de la inspección exhaustiva. Para apuntar y tirar se recomienda Adaptive LOD. F8 recupera Performance. [Serie completa](evidence/equipment/benchmark.json) · [Fotograma de estrés](evidence/equipment/unrestricted.jpg).
