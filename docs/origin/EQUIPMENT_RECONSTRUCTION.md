# Reconstrucción del equipamiento

## Integración local del 14 de diciembre de 2026

Las pruebas de integración registran cero raíces visibles dentro de los seis rectángulos de reparación. Las instantáneas GPU miden un muestreo concreto. No equivalen a una medida del área geométrica exacta de cinta.

## Documentación de las etapas anteriores

## Lectura previa de las referencias

Registro de los PNG adjuntos por el usuario, con origen de coordenadas arriba a la izquierda. Se conservan en los adjuntos privados. No se incluyen los originales en el repositorio ni en el ZIP, ni se presuponen derechos de redistribución.

* Mesa, 1760 × 1060, SHA-256 `c9b80bd28ca22b0388e01dcf5a52ac3425dbc948737577b30adc10350d800787`.
* Taco, 2049 × 132, SHA-256 `67485d99b9babe88dbbd60f2552d288d470c00f1bb74fe20687b27ea5d3cad88`.

**Observado en la mesa.** Contorno rectangular de esquinas redondeadas, aproximadamente 1,66 a 1. Seis tramos de madera castaña con veta paralela al borde, golpes oblicuos hacia x=390, 630 y 1120, grietas oscuras con labios claros, filetes y juntas negras. Tres rombos marfil de unos 20 px por tramo, centrados a intervalos de unos 200 px. Cuatro cantoneras doradas con dos fijaciones oscuras cada una y dos placas centrales más cortas, entradas cóncavas, interiores casi negros. Bandas oliváceas de unos 45 px con cortes en las bocas y cantos más claros. Campo útil aproximado de (98,110) a (1662,960). Línea vertical gastada en x=477. Cercos a izquierda, arriba y abajo a la derecha, calvas diagonales (665,330) y (1300,550), quemaduras o roturas pequeñas en (367,470), (343,775), (1096,394), (1440,724) y (192,642). Reparaciones gris verdoso junto a ambas bandas largas y cortas y una diagonal a la derecha.

**Observado en el taco.** Remate oscuro redondeado, anillo ocre entre x=40 y 112, madera rojiza hasta 420, envoltura oscura con vueltas inclinadas y cruces hasta 840, transición hacia madera rubia veteada y afinada, virola clara desde 1950, borde de cuero y residuo azul en el extremo. La envoltura tiene hebras sueltas y zonas grises pulidas. Diámetros aparentes de unos 100 y 48 px.

**Inferido.** Uso el rectángulo funcional de 2,54 × 1,27 m, mapeando por separado ambos ejes del dibujo. Conservo el largo de 1,47 m y los radios funcionales del taco, pues la ilustración exagera su grosor. Interpreto el metal como latón patinado, los rombos como nácar, los remiendos como cinta de tela y la empuñadura como tiras textiles enceradas. La sección circular, las caras ocultas, los ensambles bajo el tablero, las patas torneadas y las redes de cordón se deducen de la construcción y del espacio libre necesario para las bolas. La iluminación de los dibujos no se incorpora al albedo.

## Uso y comparación

Abre [el HTML autónomo](Billiards-Reality.html) o Billiards Reality.app en un Mac con Apple Silicon. Abre **Equipment** con el icono del taco situado a la izquierda del altavoz. Cada fila selecciona una pieza. **Restaurar originales** recupera ambas versiones Studio. Si el taco está oculto durante la rodadura, espera a que la blanca se detenga. El equipamiento activo se aplica al siguiente golpe.

[Galería interactiva con comparadores y secuencias](evidence/equipment/index.html). Los deslizadores superponen tomas reales obtenidas con la misma cámara. Las comparaciones del taco usan el paño correspondiente a cada edición. Para probarlo sobre la otra mesa basta con cambiar Table Model.

| Studio | Vintage |
| --- | --- |
| ![Mesa original](evidence/equipment/17-original.jpg) | ![Mesa reconstruida](evidence/equipment/01-plan.jpg) |
| ![Taco original](evidence/equipment/18-original-cue.jpg) | ![Taco reconstruido](evidence/equipment/13-cue.jpg) |
| ![Empuñadura original](evidence/equipment/19-original-grip.jpg) | ![Empuñadura reconstruida](evidence/equipment/15-grip.jpg) |

## Construcción

Las piezas se generan localmente en metros a partir de secciones, curvas y semillas deterministas. Las imágenes de referencia no intervienen en el render. Las miniaturas de selección proceden de las cámaras del propio proyecto. Ningún objeto depende de la dirección de la cámara para su volumen.

**Mesa.** La superficie comparte con Studio la pizarra recortada con seis huecos, los perfiles de las gomas y las coordenadas del simulador. Los seis largueros de Vintage usan un barrido de 640 tramos con radios en los cantos. Hay 27 puntos de pérdida de material por larguero. Las muescas desplazan vértices en el canto y aclaran la madera expuesta. Las fisuras tienen un contorno que se afina hacia el interior. El centro oscuro y la franja de madera expuesta comparten trazado con el relieve y la rugosidad. Cada una de las 18 marcas tiene dos sólidos extruidos y biselados. El cerco y el nácar penetran en el larguero sin sustraer una cavidad interna.

Las cantoneras combinan hombros rectos, arco exterior, abertura interior y un labio de cuero. Los tornillos incluyen base, cabeza octogonal, centro y ranura representada por contraste de relieve. La parte inferior usa cuatro patas de revolución con aros, bloques de unión, faldón y travesaños. La cesta mantiene la geometría animada de dos familias de 16 cuerdas y los mismos anclajes. Un atributo de color por segmento y la textura de trenza modulan el acabado de cáñamo. Las piezas fijas se agrupan por material. Los objetos que requieren geometría cambiante se conservan aparte.

**Taco.** El origen local se sitúa en la punta y el eje positivo recorre el taco hasta el talón. La base dinámica de cuero y tiza se comparte con Studio. En Vintage, la virola llega a 28 mm, la madera clara termina a 867 mm, la envoltura ocupa hasta 1.168 mm y la madera oscura hasta 1.392 mm. El casquillo llega a 1.441 mm y el remate curvo a 1.470 mm. La virola se tornea con un bisel en cada extremo. Conserva surcos finos y una mancha residual cerca del cuero incluso al agotarse la tiza de la punta. La cinta helicoidal tiene quince vueltas, variación de radio, arrugas, solapes, dos refuerzos cruzados, puntadas y extremos sueltos. Estas hebras pertenecen al agarre rígido. Las fibras móviles del paño son un sistema aparte. El golpe conserva el mismo eje, flexión, compresión de la punta, color por cantidad de tiza y emisión de polvo.

### Materiales y reflejos

Los mapas de madera del bastidor y de latón miden 1.024 × 1.024. La pátina varía con ruido a varias escalas y se muestrea en zonas distintas para cada protector. El barniz conserva una capa especular. En el [larguero](evidence/equipment/05-wood.jpg), un atlas de 1.536 × 1.536 distribuye seis zonas de desgaste independientes. El relieve se deriva a ambos lados de cada muestra y se combina con el poro más fino. El tono del [nácar](evidence/equipment/07-inlay.jpg) varía según el ángulo.

La [transición entre maderas](evidence/equipment/32-splice.jpg) interpreta la cuña oscura del perfil como un ensamble de cuatro puntas alrededor del taco. El número de puntas ocultas es una inferencia. Las vetas cambian de separación con el radio y la posición angular. El mapa de 384 × 3.072 reserva dos tramos para flecha y culata. La forma cónica corresponde a la geometría. El dibujo del ensamble queda a ras de la superficie.

Las luces del estudio, las sombras y los difusores prefiltrados son comunes. En el modo de reflejos dinámicos, el [latón](evidence/equipment/33-glance.jpg) consulta la posición, orientación y pigmento de las bolas antes de evaluar la reflexión especular. La rugosidad difumina las siluetas. Esta aproximación representa esferas, franjas y círculos claros, sin reproducir sus números en el metal. Los reflejos de las bolas incorporan el tinte de la mesa y aproximan los objetos próximos.

## Material textil compartido

El registro suministra tinte lineal y un generador opcional de desgaste. La edición antigua usa un campo RGBA de 2.048 × 1.024. El rojo oscurece manchas, el verde representa abrasión, el azul roturas y el alfa marcas claras. Una mezcla de contornos irregulares, variación de borde y pequeños puntos evita escalar los píxeles de los dibujos. Las coordenadas de la imagen solo sirven de guía espacial.

El sombreador compartido consulta el campo al colocar cada raíz. La abrasión reduce hasta un 74 % la probabilidad de conservar una candidata y puede acortar o alargar hebras residuales, alterar su dirección y aplanarlas. Una rotura intensa puede eliminar toda la pelusa local. El sombreado de base descubre la trama. Las manchas por sí solas no cambian la población. Las raíces restantes reciben los mismos campos de presión y cizalla y los mismos controles globales de recuperación e iluminación que en Studio.

Los seis remiendos tienen rejillas de 120 × 56 celdas, perfil ondulado, extremos irregulares, bordes levantados y variación óptica del adhesivo. El espesor visual máximo en reposo es inferior a 0,72 mm. Se comprimen visualmente bajo la esfera. La máscara usa las mismas dimensiones y orientación de cada parche, ampliadas 1,1 y 0,5 mm por eje para cubrir el borde roto. Descarta raíces y recorta fragmentos de hebras vecinas que podrían sobresalir por la cinta. La simulación común sigue calculando la carga subyacente. El paño oculto no se borra al seleccionar otro modelo.

**Texture Only** conserva el sombreado de base y el historial de presión. **Adaptive LOD**, **Dynamic Ball Zones** y **Full Table Geometry** añaden las hebras de la cobertura común. Las métricas de población se calculan antes de la máscara local. Cobertura completa significa que se evalúan todas las celdas textiles, incluidas las reparadas, no que sea visible pelo en toda la superficie.

## Comprobaciones y correcciones

* En la primera cenital las protecciones parecían anillos circulares y el corte principal se repetía en cada larguero. Se ajustaron los hombros y los radios de las placas, la pátina, los cortes, el tono del barniz y la luminosidad de los rombos. Se retiraron las bolas y el taco únicamente para las dos tomas cenitales de comparación.
* El primer barrido de los cantos propagaba las deformaciones hasta las incrustaciones. Se añadieron vértices interiores para confinar las pérdidas de material al borde. La vista lateral muestra las uniones y el [bastidor por debajo](evidence/equipment/04-legs.jpg).
* La primera versión de la flecha se veía demasiado uniforme. Se añadieron las cuñas oscuras y se corrigió el solape de la cinta para cubrir el núcleo a lo largo de cada vuelta. En el marco se sustituyeron las primeras grietas salientes por contornos continuos con relieve, dejando las astillas de los bordes en la propia geometría.
* Al aislar el latón mediante capas, el cambio de reflejos de estudio a dinámicos afectó a 7.051 píxeles durante la llegada de la bola y a 108 con la bola en la cesta. El umbral es una diferencia RGB absoluta acumulada superior a cuatro sobre canales de ocho bits. La bola no se dibuja en esta prueba, pero sigue moviéndose en el simulador.
* [Geometría GPU](evidence/equipment/geometry-gpu.json) registra la salida del programa enlazado mediante transform feedback. A 0,2 candidatas por mm² se enviaron 644.511 instancias en 19.980 celdas. Las 11.937 raíces interiores de cinta muestreadas quedaron ocultas. Ninguna celda totalmente descartada quedó fuera de las reparaciones considerando el margen de la prueba. En el ensayo de contacto cambiaron de posición 2.535 puntas de 20.106 observadas, sin desplazamiento de raíces.
* [Recuperación en paño intacto](evidence/equipment/recovery.webp) y [en una calva](evidence/equipment/abrasion.webp) usan el mismo estado inicial relativo. El reloj avanza con pasos físicos. Tras 0,30 s se acelera el muestreo hasta los 19 s. Los JSON homónimos contienen el tiempo y la presión normalizada por fotograma. La presión máxima local fue aproximadamente 0,57 y 0,58 y la final fue cero en ambas tomas. Las diferencias de fase respecto de la cuadrícula explican pequeñas variaciones en las muestras.
* [Pruebas de equipamiento](evidence/equipment/tests.json) comprueban las cuatro combinaciones, persistencia, configuración original, las cinco cámaras, los diez escenarios, los modos textiles y los perfiles gráficos. Se compararon trayectorias con estados iniciales idénticos y se verificó la continuidad durante un golpe y con una bola dentro de la cesta. El ensayo de 80 cambios tras el calentamiento conservó 90 geometrías, 25 texturas y 22 programas en los contadores de Three.js. Esta medición no descarta fugas internas del controlador en sesiones de duración arbitraria.
* En la [prueba de 1.600 selecciones](evidence/equipment/memory.json) se pulsaron los botones del panel y se renderizó cada cambio. Tras el calentamiento el navegador conservó un documento, 211 nodos, 38 manejadores y 148.814.522 bytes de almacenamiento auxiliar. El uso de memoria de JavaScript pasó de 6.937.968 a 7.591.572 bytes y se estabilizó en el tramo final, con 2.792 bytes de diferencia en los últimos 480 cambios. Esta escena a 640 × 400 usa 86 geometrías, 25 texturas y 21 programas en los 21 controles.

## Alcance físico y límites

No se añadió fricción opcional ligada al desgaste. El efecto de las reparaciones se limita a la apariencia, de modo que se pueden comparar tiros idénticos. Las colisiones siguen resolviéndose con las bandas y aberturas del simulador. Las roturas dibujan daños de la capa superficial sin perforar la pizarra. Los parches no crean escalones físicos. Las cestas emplean el modelo reducido original de envolvente y modos elásticos. El taco mantiene el cálculo de contacto de la punta, sin colisión volumétrica de todo el mango contra el mobiliario.

La reconstrucción busca coherencia física a distintas escalas. Los materiales, la forma inferior, las texturas y las dimensiones ocultas son interpretaciones sin mediciones de laboratorio. No se ha certificado equivalencia fotográfica. La fidelidad perceptual puede comprobarse en la galería. Los perfiles generales y la densidad textil se eligen de manera independiente. La primera creación de un modelo puede introducir una pausa de compilación. Las configuraciones de densidad extrema pueden requerir varias pasadas. F8 recupera Performance.
