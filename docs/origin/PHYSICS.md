# Modelo físico

## Integración local del 14 de diciembre de 2026

La prueba cruzada de los cuatro equipos obtuvo trayectorias coincidentes en las muestras. Los registros studio-basket.json y vintage-basket.json de evidence/integration contienen carga y desplazamiento de la cesta por fotograma.

## Documentación de las etapas anteriores

La simulación evoluciona en tres dimensiones. El origen se encuentra en el centro del plano superior del paño. X sigue el lado largo, Z el corto e Y apunta hacia arriba. Las distancias están en metros, el tiempo en segundos y la masa en kilogramos. La gravedad actúa en −Y. Los vectores angulares están en rad/s.

## Parámetros principales

| Parámetro | Valor de partida |
|---|---|
| Superficie entre narices | 2,54 × 1,27 m |
| Centro de la nariz de banda | 36,3 mm sobre el paño |
| Diámetro y masa de cada bola | 57,15 mm y 170 g |
| Inercia escalar de esfera maciza | I = 2mR²/5 |
| Gravedad | 9,81 m/s² |
| Fricción cinética del paño | 0,20, modulada por el tejido |
| Resistencia de rodadura | 0,0115 veces el peso |
| Deceleración de giro vertical | 6,7 rad/s² |
| Restitución bola–bola en mesa | 0,945 por encima del umbral de impacto |
| Fricción tangencial bola–bola | 0,056 |
| Restitución de banda | 0,83 − 0,02 × rapidez normal, acotada a 0,60–0,83 |
| Rozamiento en banda | 0,17 |
| Restitución pizarra en salto | 0,46. En contacto simultáneo con goma, 0,115 |
| Radio de los cortes circulares | 66 mm |
| Masa efectiva del taco | 540 g |

La escala deriva de las [especificaciones de la WPA](https://wpapool.com/wp-content/uploads/2024/01/RECOMMENDED-EQUIPMENT-SPECIFICATIONS.pdf) y de los [rangos de propiedades de equipo](https://drdavepoolinfo.com/FAQ/physics/physical-properties/). El corte de troneras, las propiedades del caucho y la rigidez de las redes se ajustaron como parámetros de esta demostración. No se midieron en una mesa real.

## Reloj e integración

`World.advance` acumula segundos y consume intervalos completos de 1/hz. El render entrega como máximo 120 ms de tiempo de pared de cada imagen para evitar una cola de integración ilimitada después de una suspensión del navegador. Si un dispositivo tarda sistemáticamente más, el reloj simulado pierde ritmo respecto de la pared. El ralentí multiplica el intervalo de entrada. El botón de paso añade 1/60 s al acumulador y deja la imagen pausada.

Cada intervalo se subdivide según el máximo desplazamiento previsto. El objetivo es que un centro avance como máximo 0,17 radios por subpaso a la velocidad al inicio del intervalo. Con más de siete bolas activas en una cesta se buscan al menos 1180 subpasos/s y las iteraciones de contacto pueden superar el mínimo del perfil. Es detección discreta adaptativa. Un impulso puede cambiar la velocidad dentro del intervalo, de modo que no hay garantía matemática de CCD.

La integración actualiza primero velocidades y luego posiciones. Las bolas en cestas se integran tras los impulsos predictivos de contacto. Se separan las esferas solapadas en partes iguales. El solucionador aplica varias pasadas si quedan contactos, usa restitución nula en impactos lentos y normaliza los cuaterniones tras aplicar la rotación diferencial en ejes mundiales.

## Impulsos, fricción y orientación

En un punto relativo **r** la velocidad material es **u** = **v** + **ω** × **r**. Un impulso **J** modifica el centro en **J**/m y el giro en (**r** × **J**)/I. Las dos bolas reciben impulsos opuestos. La masa tangencial efectiva para dos esferas iguales es m/7. Para una esfera contra una superficie fija es m/3,5. El impulso tangencial se limita por la fricción de Coulomb y por el necesario para anular el deslizamiento relativo. Así pueden aparecer transferencia de giro y desvío tangencial durante el choque.

Sobre el paño se calcula **u** en (0,−R,0). El contacto se desliza mientras la fricción disponible no pueda imponer velocidad tangencial nula. Cuando alcanza la adherencia se aplica la restricción de rodadura, ωx = vz/R y ωz = −vx/R, con disipación progresiva. Esta adherencia idealizada sustituye a un coeficiente estático independiente y a una huella elástica completa. Se disipa por separado el giro alrededor de Y.

La banda se colisiona contra tramos tridimensionales de la nariz y las caras oblicuas de la boca. La altura de la nariz produce una reacción vertical. Hay apoyo superior simplificado en el marco, un suelo y límites laterales de estudio para los saltos largos. Las patas y todos los redondeos decorativos no son obstáculos físicos independientes.

## Taco

El golpe se define por azimut, elevación y dos desplazamientos en un plano perpendicular al eje del taco. El radio de desplazamiento se limita al 52 % del radio de la bola. La intersección con la esfera proporciona el brazo del impulso. La retirada y la aceleración final se calculan hasta el instante de impacto, donde se resuelve una colisión impulsiva.

La rapidez de la suela es 0,16 + 6,9 × potencia^1,5 m/s. La masa inversa efectiva suma las inversas de las masas del taco y de la bola y el término |**r** × **d**|²/I para la dirección de impulso **d**. La tiza influye sobre la pérdida de eficacia en golpes excéntricos. La ligera desviación inicial de **d** es empírica. El giro, la fricción y el ángulo elevado generan cambios posteriores de trayectoria. El rebote de un impulso descendente intenso sobre la pizarra produce el salto.

La compresión y vibración visibles usan el mismo instante y fuerza del tiro. Son aproximaciones visuales, sin malla elástica del taco ni dinámica de la mano. No se comprueba todo el volumen barrido por el mango. Una geometría de tiro poco plausible puede atravesar otra bola o el marco con el taco.

## Paño y memoria direccional

`World.table` marca el apoyo en el plano y llama a `Cloth.contact` al resolver la fricción o el impulso de aterrizaje. Se evalúa la velocidad relativa tangencial antes de aplicar la fricción del subpaso. Con un desplazamiento de la huella (dx, dz) respecto al punto inferior de la esfera, el modelo local usa

```text
ux = vx + R ωz + ωy dz
uz = vz − R ωx − ωy dx
```

Los últimos términos producen cizalla de signo opuesto a ambos lados de la vertical. En rodadura pura el centro de contacto carece de deslizamiento. Una contribución menor proporcional al avance representa el arrastre durante la compresión y la descarga. El retroceso y el giro de avance pueden reforzar o invertir el deslizamiento. Una esfera inmóvil mantiene presión sin arrastre. Una bola elevada sin apoyo no genera estampaciones. Para el contacto instantáneo en GPU también se exige que el centro esté a la altura de apoyo, con tolerancia numérica de 10⁻⁷ m.

La historia RGBA32F almacena inclinación X y Z, compresión normalizada e instante del último depósito dominante. Se usa una respuesta radial de radio configurable, 2,55 mm de partida. Para preservar una huella subcelda, el depósito se extiende como mínimo a 1,08 pasos de la malla. La compresión combina carga estática, rapidez, deslizamiento e impacto normal. La inclinación suma dos contribuciones saturadas con pesos 0,28 para avance y 0,93 para deslizamiento local y depende de la inversa de la raíz de la rigidez. Los coeficientes representan una respuesta reducida sin calibración del módulo elástico. Las intensidades no están en pascales.

Se barre el segmento entre muestras continuas. Se fuerza una muestra al entrar en contacto, producirse un impacto o cambiar de velocidad bruscamente. Un cambio de posición manual o una interrupción de apoyo corta el barrido. La precisión selecciona el espaciado y el núcleo radial. El reloj de muestreo sigue los pasos disponibles de física. Se reutiliza el apoyo en reposo para reducir escrituras. La frecuencia solicitada puede superar la frecuencia de pasos del perfil gráfico.

El campo de 2048 × 1024 ocupa 32 MiB por copia y resuelve aproximadamente 1,24 mm. A 4096 × 2048 son 128 MiB y 0,62 mm. El historial de cada celda decae por `exp(−edad / τ)`, con `τ = recuperación × amortiguación / √rigidez`, inicialmente 1,65 s. La cola se corta después de 6τ, al quedar menos del 0,25 % de la amplitud. La limpieza de índices es periódica. Al cambiar τ se transforma la edad para mantener la amplitud. Al refinar se distribuye el valor previo entre las nuevas celdas y al reducir se conserva la presión dominante. Esta operación pierde detalle fino.

La CPU modula el rozamiento con una anisotropía por eje de hasta un 0,3 % y la proyección de la inclinación sobre el avance hasta aproximadamente un 0,8 %. La GPU evalúa cada muestra a su edad antes de interpolar, combina la carga analítica de las bolas apoyadas y modifica las cintas y el material. La compresión instantánea y la memoria comparten señales cinemáticas, con respuestas visuales distintas. La amplificación del dibujo no altera las fuerzas. La geometría ocurre a escala mucho menor que el campo. No se calcula una colisión ni una fuerza independiente por fibra.

Véanse las [pruebas de contacto](tests/cloth.ts), la [lectura de vértices en GPU](evidence/fibers/geometry-gpu.json) y el [visor de recuperación](evidence/fibers/index.html).

## Caída y soporte de las redes

La pizarra deja de sostener la bola dentro del corte. Primero se resuelve el borde circular y la protección de cuero. Al descender el centro por debajo de Y = 0 dentro de la abertura, la bola se asigna a esa cesta. Conserva masa, velocidad, giro y orientación y sigue en la lista de contactos entre esferas.

Cada cesta tiene un cuello fijo, una base curva de 78 mm de radio y 19 coordenadas dinámicas. Tres desplazan la base y dieciséis permiten expansión radial acoplada entre sectores vecinos. La sección progresa de 66 a 78 mm. El centro de la semiesfera inferior está 151 mm por debajo de la pizarra en reposo. Se usan una masa efectiva de 115 g para la base y masas de 26 g para los modos radiales. Los muelles laterales y verticales parten de 42 y 365 N/m y se endurecen con la deformación. Los términos viscosos disipan energía.

Se predice si la bola cruzará la envolvente durante el subpaso. Se combina su masa inversa con las de los modos vecinos ponderadas por sus funciones de influencia. La reacción opuesta del contacto cambia la velocidad de la base y los dos modos afectados. La fricción tangencial también cambia el giro de la bola. Se incluye una pequeña corrección de penetración limitada a 0,09 m/s. La forma resultante coloca los vértices de las cuerdas. No se resuelve el contacto con cada filamento ni el deslizamiento entre nudos.

Para terminar pilas casi inmóviles se duerme el conjunto tras 0,68 s bajo los umbrales de energía media por bola y velocidad de la base. Se conservan las posiciones deformadas. La siguiente entrada o retirada despierta el conjunto. Por eso un valor final de 0 J en la prueba de carga incluye esta política de reposo.

## Reproducción y validación

El último tiro manual conserva las posiciones, velocidades, orientaciones, cestas, parte activa del campo, contactos previos, historial por tile, parámetros textiles físicos, parámetros de golpe, instante, acumulador, frecuencia y número base de iteraciones. La repetición vuelve a simular. La variación tímbrica del audio, el polvo antiguo y la trayectoria de cámara no forman parte del estado físico reproducido. La comparación determinista se verifica dentro del mismo entorno JS, sin prometer igualdad binaria entre motores.

Los [resultados numéricos](evidence/physics.txt) incluyen choques aislados, rodadura, variación temporal, todas las bocas, carga de dieciséis bolas, efectos y ensayos aleatorios. [TESTING.md](TESTING.md) especifica los criterios. Son pruebas de consistencia del modelo, sin comparación experimental con vídeo de alta velocidad.

## Equivalencia de equipamiento

Studio y Vintage comparten la pizarra de juego, el radio de 66 mm de las seis aberturas, la línea de nariz a 36,3 mm, las posiciones y los modos de la red, y el modelo de contacto del taco. El radio de la bola se conserva en 28,575 mm. La cara visible del paño tiene el desplazamiento de 4 µm de Studio para la profundidad gráfica. El desgaste, las aristas exteriores y el relieve del grip no alteran masas ni coeficientes. La compresión visual de los parches usa las esferas actuales. No se resuelve un segundo contacto sobre el adhesivo.

[Mediciones](evidence/equipment/tests.json) compara 261 vértices de nariz por banda con su segmento central, 192 vértices de contorno por abertura, los centros de las cestas y la posición de la punta al cambiar durante un tiro. La prueba reproduce cinco secuencias durante 0,75 s en cada combinación y exige igualdad numérica de las posiciones, velocidades, asignación de cesta, presión medida y respuesta de la primera red. Las colisiones extremas siguen teniendo los límites propios del simulador de base.
