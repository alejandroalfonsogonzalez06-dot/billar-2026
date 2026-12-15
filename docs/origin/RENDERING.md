# Rendering y óptica

## Integración local del 14 de diciembre de 2026

El planificador mide cobertura antes de la máscara. La prueba GPU de integración distingue las 19.980 teselas planificadas de las 19.693 con raíces visibles en Vintage. La cinta también descarta fragmentos de fibras inclinadas.

## Documentación de las etapas anteriores

## Pipeline

Se usa WebGL 2, Three.js y GLSL. La imagen se dibuja en un objetivo lineal RGBA16F si `EXT_color_buffer_float` está disponible. Si falta, el programa avisa y usa RGBA8, con pérdida de rango dinámico. La ruta configura un búfer de profundidad, consulta por separado las muestras admitidas para color y profundidad y elige una cantidad compatible. El multiplicador de resolución actúa sobre píxeles CSS, también en Retina.

El estudio tiene superficies de hormigón, listones, techo, difusores, una fuente direccional cálida, relleno frío y ambiente hemisférico. Una escena auxiliar genera iluminación de entorno prefiltrada mediante PMREM. El mapa de sombras usa PCF. En la vista orbital se ocultan los cerramientos interpuestos cuando la cámara cruza al exterior. El suelo usa texturas con ruido multiescala, modulación espacial de luz y oclusión aproximada bajo el cuerpo y las patas.

### Resina

El shader de `resin.ts` reconstruye la normal radial y transforma la posición superficial con el cuaternión inverso de cada cuerpo. Las bandas, medallones, números, suciedad y microrrayaduras se anclan en ese espacio. El atlas de 2048 × 2048 se genera en Canvas 2D. La transición de pigmentos depende del tamaño de píxel proyectado. La marca de tiza de la última tacada se conserva en coordenadas de la blanca.

Se calcula reflectancia de Fresnel con un valor base de 0,046. El rayo reflejado consulta planos luminosos y una aproximación del paño y el límite de banda. En modo dinámico se busca la intersección más próxima con las otras quince esferas y con el volumen aproximado del taco. El segundo objeto esférico se sombrea con su pigmento y orientación reales. La iluminación incluye oclusión por las demás bolas y el oscurecimiento del paño reflejado debajo de cada esfera.

Es trazado analítico parcial en el fragment shader. No hay recorrido de una BVH de toda la escena. La madera, las costuras, las propias cuerdas, los tornillos y todos los rebotes secundarios no se reflejan individualmente. La rugosidad varía el ancho de los brillos y las imperfecciones. La respuesta de resina se ajustó visualmente y no es una medición espectral.

![Resina y reflejos](evidence/02-resina.jpg)

### Tejido

`baize.ts` combina estructura periódica de urdimbre y trama perturbada, variación de tinte, microrelieve, brillo rasante y una modulación direccional. Dos proyecciones con penumbra variable y un término local de oclusión aproximan sombras de las bolas. También se proyectan el taco y el oscurecimiento de bandas y troneras.

El [sistema textil](FIBERS.md) genera geometría en los diez escenarios. **Full Table Geometry** con alcance ilimitado y LOD desactivado conserva la población del plano de juego aunque se aleje la cámara. **Adaptive LOD** combina una densidad de fondo con un área radial de detalle. **Dynamic Ball Zones** calcula la unión de zonas actuales y en recuperación. **Texture Only** usa la trama y el campo sin cintas. En todas las variantes la historia sobrevive al cambio de vista.

Cada hebra es una cinta curva con dos triángulos por tramo, de uno a doce tramos. La raíz se genera de forma reproducible a partir de las coordenadas del tile y de un ordinal. Varían longitud, dirección, torsión, ancho, brillo y color. El perfil nominal parte de 320 µm de longitud y 21 µm de grosor. El eje discurre cerca de la trama. La punta se estrecha. El shader aplica flexión direccional y reduce altura según el campo persistente y la carga actual.

El sombreado usa una sección cilíndrica aproximada y brillos anisótropos. El filtro por tamaño proyectado atenúa las variaciones de reflectancia cuando el ancho cae por debajo de un píxel. Las microsombras aproximan oclusión entre hebras con profundidad visible y muestreo corto hacia dos luces. Se evalúan también durante la acumulación fotográfica. Persisten posibles reflejos intermitentes en ángulos rasantes y limitaciones en geometría oculta. El MSAA se controla en el perfil general.

![Detalle de fibras a escala nominal tras el paso de la bola](evidence/fibers/actual-trail.jpg)

### Madera, metal, cuero, goma y cuerda

La veta tiene anillos deformados, variaciones de frecuencia y poros. La madera vista usa `MeshPhysicalMaterial` con recubrimiento transparente. Otros sólidos emplean `MeshStandardMaterial` con combinaciones de metalicidad, color, relieve y rugosidad. Los protectores se construyen por revolución con costuras de tubos Bézier y anillas. El taco combina arce procedural, junta, virola, punta, acabado metálico y empuñadura.

Los seis segmentos de goma tienen secciones biseladas. Un desplazamiento de vértices se concentra en la posición de cada impacto con amplitud limitada a 3,5 mm y envolvente amortiguada. Esta respuesta visual no modifica el colisionador. Las cuerdas son tubos entrelazados de ocho caras por sección, con color y relieve trenzado. La forma proviene de la envolvente deformada por el simulador.

### Fotografía

- Se usan distancia focal, relación de aspecto y plano de enfoque con convención de formato de 36 mm. El enfoque automático se refiere al objetivo de la cámara y resta un radio cuando sigue el centro de una esfera. La cámara de contacto enfoca el paño directamente y tiene un ajuste propio de exposición.
- En tiempo real, el desenfoque de profundidad reúne hasta 32 muestras de color alrededor del píxel con una distribución espiral y ponderación por profundidad. El diámetro se limita a 32 píxeles. Es posible ver halos en discontinuidades.
- El desenfoque de movimiento optativo reconstruye la posición con la profundidad, proyecta la velocidad de superficie de una bola, incluida su rotación, y toma hasta 12 muestras. Es una aproximación de pantalla para esferas. No cubre el movimiento de todas las mallas ni recupera zonas ocultas.
- La captura progresiva congela el estado y promedia 48 renders lineales. Una secuencia de Halton desplaza la submuestra de píxel. Con profundidad de campo activa también desplaza la cámara por un disco de apertura y compensa la proyección en el plano enfocado. Se sustituye el desenfoque de pantalla por integración de lente. No es path tracing.
- Una curva de altas luces, exposición en EV, viñeteado suave, conversión lineal a sRGB y tramado leve terminan la imagen. Se omiten bloom, aberración cromática y desenfoques de ocultación.

## Perfiles generales

| Perfil | Escala | MSAA | Segmentos de esfera | Sombra | Reflejo | Tiza | Hz | Iteraciones base |
|---|---:|---:|---:|---:|---|---:|---:|---:|
| Low | 0,70 | 0 | 40 | 512 | Estudio | 25 % | 480 | 3 |
| Medium | 1 | 0 | 64 | 1024 | Estudio | 50 % | 600 | 4 |
| High | 1 | 2 | 96 | 2048 | Dinámico | 75 % | 720 | 5 |
| Ultra | 1,35 | 4 | 144 | 2048 | Dinámico | 100 % | 960 | 7 |
| Extreme | 2 | 4 | 224 | 4096 | Dinámico | 150 % | 1440 | 10 |

Custom conserva la configuración y permite variar los presupuestos. El perfil textil se elige aparte en B. Por ejemplo, Extreme general con Performance textil usa esferas de 224 segmentos y cero cintas. Unrestricted textil se puede combinar con cualquiera de los perfiles generales. Los mapas procedurales conservan su resolución entre perfiles. Las sombras de contacto, la contribución indirecta y la reacción del paño se pueden comparar por separado. El interruptor de luz indirecta regula el entorno prefiltrado y el término de rebote de las bolas, pero deja el relleno básico.

## Costes y diagnóstico

Las piezas estáticas se agrupan por material, se comparte la geometría esférica y solo se vuelven a subir las filas modificadas de la textura de estado. Las redes inactivas evitan reconstruir tubos. La ayuda técnica permite ver malla, normales, rugosidad, profundidad, colisionadores, contactos, vectores, giro, deformación, secciones de red y LOD. Son ayudas interpretativas. La rugosidad de algunos sólidos se muestra por material base. La red de líneas muestra la envolvente muestreada y los modos de soporte, no un conjunto de varillas físicas independientes.

El recuento de triángulos incluye pasadas de sombra. El contador de instancias corresponde al envío anterior al descarte por raíz. La estimación textil suma el campo, los descriptores, la rejilla y las cintas reutilizables. La estimación general añade los principales búferes de imagen. El diagnóstico no mide memoria residente total. Las cifras de rendimiento corresponden a [ensayos específicos](BENCHMARKS.md).

## Acabados Vintage

La [reconstrucción](EQUIPMENT_RECONSTRUCTION.md) detalla las dimensiones, el desgaste regional y las comparaciones. `antique.ts` barre los largueros, tornea las patas y extruye las incrustaciones y placas. La normal geométrica de los cantos cambia con las muescas. El atlas de los largueros en `rail-finish.ts` y el de las maderas del taco en `cue-timber.ts` guardan altura y rugosidad en los canales rojo y verde de una misma textura lineal. La textura de color usa sRGB. Las normales de los largueros combinan el gradiente de altura con el poro de la madera. En `brass.ts`, los reflejos dinámicos ponderan la luz del entorno y las bolas cercanas según el tamaño de la esfera, la distancia y la rugosidad del metal. `wrap.ts` barre la cinta del taco en hélice. `wear.ts` define las regiones textiles y la cubierta de cinta. Las fotografías del menú son vistas previas sin efecto en el render 3D.

La base, las hebras y los reflejos de las bolas comparten el uniforme de color lineal. La máscara del paño Vintage se consulta en coordenadas mundiales. El shader de vértices descarta candidatas según el daño y modifica la orientación, longitud y altura de las supervivientes. El recorte de fragmentos impide que una hebra nacida fuera del adhesivo atraviese el borde. Las reparaciones consultan los centros de las esferas y aplanan localmente sus vértices al paso de la bola. Las métricas geométricas contabilizan instancias enviadas antes de descartes. Los cuatro modos textiles y el diagnóstico de GPU utilizan los mismos programas en ambas mesas.
