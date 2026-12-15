# Recursos, licencias y referencias

## Integración local del 14 de diciembre de 2026

Las capturas de evidence/integration proceden del render local. Los cuatro WebP se codifican con Pillow. comparison.jpg reúne vistas de la misma ejecución. Los inventarios assets.txt y evidence.txt del paquete de auditoría identifican recursos y evidencias por SHA-256.

## Documentación de las etapas anteriores

## Contenido distribuido

Las geometrías de la mesa, los herrajes, las costuras, las redes, el taco y el estudio se construyen en el proyecto. El atlas de números utiliza el motor de texto del navegador con Arial o sans-serif del sistema. El código genera las texturas de madera, cuero, cuerda, suelo, ruido, arañazos y el entorno de iluminación. Los iconos son trazados SVG originales. El sonido se sintetiza durante la ejecución. No se distribuye ningún archivo de fuente, foto, textura escaneada, HDRI, vídeo de terceros, muestra de audio, modelo externo o captura de otro producto.

La carpeta `evidence` contiene imágenes y tres vídeos del render de la aplicación. Cada MP4 procede de una secuencia de 211 fotogramas capturados directamente en el lienzo. Para la codificación y verificación se usó FFmpeg 7.1 con libx264. No se distribuye el ejecutable ni se necesita para jugar. El programa no las carga como recursos visuales.

| Dependencia directa | Versión | Uso | Procedencia y licencia |
|---|---|---|---|
| three | 0.180.0 | Motor, utilidades de geometría, matemáticas y shaders base | [Three.js](https://github.com/mrdoob/three.js/tree/r180), MIT. Copyright © 2010–2025 three.js authors. [Texto completo](public/THREE-LICENSE.txt) también integrado en el HTML y copiado a dist. |
| @types/three | 0.180.0 | Declaraciones de tipos | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/three), MIT |
| typescript | 5.9.3 | Comprobación estática | [Microsoft TypeScript](https://github.com/microsoft/TypeScript), Apache-2.0 |
| esbuild | 0.28.2 | Empaquetado y servidor local | [esbuild](https://github.com/evanw/esbuild), MIT |
| playwright-core | 1.66.0 | Automatización de las pruebas locales | [Playwright](https://github.com/microsoft/playwright), Apache-2.0 |
| prettier | 3.10.2 | Formato de código | [Prettier](https://github.com/prettier/prettier), MIT |

Solo Three.js y los módulos propios se empaquetan para ejecución. El árbol de instalación de herramientas se fija en `package-lock.json`. El navegador Brave utilizado para probar no se redistribuye.

## Bibliografía de ingeniería

- [World Pool-Billiard Association, Recommended Equipment Specifications](https://wpapool.com/wp-content/uploads/2024/01/RECOMMENDED-EQUIPMENT-SPECIFICATIONS.pdf). Proporciones del área de juego, dimensiones nominales de las bolas y altura de la nariz de banda.
- [David Alciatore, Pool Physics Property Constants](https://drdavepoolinfo.com/FAQ/physics/physical-properties/). Órdenes de magnitud para rozamiento y restitución. Los parámetros del programa son decisiones de modelado.
- [Pooltool, módulo de física](https://pooltool.readthedocs.io/en/latest/autoapi/pooltool/physics/index.html). Referencia comparativa para separar las resoluciones de taco, bola y banda. No se importa ni se copia su código.
- [Macklin, Müller y Chentanez, XPBD](https://mmacklin.com/xpbd.pdf). Alternativa considerada para restricciones flexibles.
- [Iwan Simonis, 860](https://www.simoniscloth.com/product/simonis-860/). Referencia para la apariencia de un paño de lana peinada de pelo corto. No se reproduce un producto específico ni se incorporan sus fotografías.
- [Wu y colaboradores, Real-time Fiber-level Cloth Rendering](https://people.csail.mit.edu/kuiwu/RTFR/rtfr.pdf#page=1). Generación procedural y niveles de detalle de tejido.
- [MDN, instanciación con WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/drawElementsInstanced) y [dibujo indirecto en WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/GPURenderPassEncoder/drawIndirect). Referencias para la decisión de backend descrita en [FIBERS.md](FIBERS.md).

Estas referencias son fuentes de criterios técnicos. No forman parte del contenido que necesita descargar la aplicación.

## Referencias de equipamiento

Las dos referencias privadas se identifican por resolución y SHA-256 en [EQUIPMENT_RECONSTRUCTION.md](EQUIPMENT_RECONSTRUCTION.md). No se incluyen los PNG ni se atribuye una licencia para su redistribución. Las mallas y los mapas del equipamiento se construyen localmente mediante Three.js, Canvas y GLSL. Las miniaturas y los fotogramas de la galería se obtienen del lienzo WebGL. Las animaciones WebP se codifican con Pillow al regenerar las pruebas. No se descargan modelos, fuentes ni texturas en tiempo de ejecución.
