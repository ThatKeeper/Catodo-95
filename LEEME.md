# Catodo-95

Un roguelike que ocurre dentro de un ordenador antiguo. Cada noche, a las 02:11, el equipo se enciende solo y abre la **sesión 412**: aparece un disco `D:` que se va estropeando. Hasta las 06:00 tienes que encontrar el archivo que el equipo intenta recuperar, reparar sus sectores y sacarlo en el disquete (`A:`). Lo que haya en el disquete al amanecer se queda en el equipo: documentos, programas e instaladores.

Para jugar, abre `index.html` con doble clic (o la versión publicada en Vercel). No hay que instalar nada. Primero se llega a casa: enciende la luz del rellano, escribe tu nombre en la etiqueta de la llave y la contraseña en la cadena de la puerta 412. Si es tu primera vez, la llave no entra: di que vienes a vivir y elige contraseña y una palabra para esconder bajo el felpudo (sirve para recuperarla). Para empezar una noche, abre **Sesión nocturna** en el escritorio o elige **Esperar a las 02:11** en el menú Inicio. **Salir de casa**, en el menú Inicio, cierra la sesión.

Las cuentas viven en el navegador (sin servidor): cada una tiene su partida, sus ajustes y su disco. La primera cuenta que se crea se queda con la partida que hubiera de antes. No es seguridad de verdad: cualquiera con acceso al mismo navegador podría verlo.

## Cómo se juega

- **El tiempo avanza con lo que haces.** Abrir una carpeta, copiar un archivo o finalizar un proceso cuesta minutos. Mientras no haces nada, el reloj no se mueve. Cada 5 minutos hay un *tic*: las anomalías actúan y el daño del disco se extiende.
- **La memoria es limitada.** Cada programa abierto (también minimizado) ocupa memoria. La consola ocupa menos que el Explorador.
- **Los fragmentos** (`.frg`) tienen sectores perdidos: archivos `FILE000x.CHK` repartidos por `D:`. Hay que llevar los que tienen la firma correcta a la carpeta del fragmento y usar *Reparar*. Algunas noches también falta una palabra, que se escribe en el Bloc de notas.
- **Las anomalías** son procesos (`svch0st.exe`, `mstask.exe`...). El Visor de sucesos dice dónde trabajan y el Administrador de tareas puede finalizarlas, pero vuelven si su archivo de origen sigue en el disco.
- **Si la estabilidad llega a 0**, aparece una pantalla azul: la noche termina y deja una secuela.

## Dónde está cada cosa

| Archivo | Qué contiene |
| --- | --- |
| `js/nucleo/datos.js` | **Las reglas en números**: costes, memoria, anomalías, condiciones, hallazgos |
| `js/nucleo/campana.js` | **El contenido narrativo**: fragmentos, relleno del disco, páginas web, notas |
| `js/nucleo/volumen.js` | Genera con una semilla el disco `D:` de cada noche |
| `js/nucleo/noche.js` | Reglas de una noche: reloj, tics, recursos, anomalías, daño y reparación. Sin interfaz |
| `js/nucleo/comandos.js` | Intérprete de la consola y de los scripts `.bat` |
| `js/nucleo/casa.js` | Progresión permanente y guardado con firma y copia |
| `js/nucleo/juego.js` | Une las reglas con el escritorio: empezar, guardar, reanudar y el amanecer |
| `js/nucleo/bus.js` | Sucesos entre módulos |
| `js/apps/guia.js` | La nota de Marcos: tutorial guiado de la primera noche. Con < y > se vuelve a los pasos anteriores; al terminar se queda pegada arriba a la derecha del escritorio |
| `js/apps/*.js` | Programas: Explorador, Bloc, Administrador de tareas, CATODO.COM, Sesión nocturna, Reproductor, Cátodo Net, Desborde, ada... |
| `index.html`, `js/entrada/` | **La entrada**: el rellano, la llave y la cadena (`portal.js`) y las cuentas (`cuentas.js`) |
| `juego.html` | El juego. Sin sesión abierta, manda a la entrada |
| `vercel.json`, `.vercelignore` | Publicación en Vercel: sitio estático, sin compilar. Cada cambio en `main` se publica solo |
| `js/movil.js`, `js/rendimiento.js` | Controles táctiles, teclado del sistema y modos de cámara; calidad automática |
| `manifest.webmanifest`, `sw.js` | Instalable como aplicación y jugable sin conexión |
| `js/sistema.js` | Escritorio, ventanas, barra de tareas, menús, arranque, pantalla azul |
| `js/archivos.js` | Disco virtual con volúmenes montables (se guarda en el navegador) |
| `js/ui.js` | Botones, casillas, deslizadores y los temas |
| `js/crt.js`, `js/escena.js` | Filtro CRT (WebGL), habitación y monitor |
| `js/ambiente.js` | La hora del cuarto, la luz, la bruma, la lluvia y los sonidos de fuera; lo raro que pasa de noche |
| `js/cuarto.js` | Lo que se toca fuera de la pantalla, los subtítulos y la nota de Marcos vista de cerca |
| `js/pistas.js` | **La trama «Enfrente»**: el registro de pistas, la cadena con sus dudas de rescate y las fechas reales (`docs/PROPUESTA_ARG.md`) |
| `js/cuaderno.js`, `js/telefono.js`, `js/morse.js` | El cuaderno del personaje, el teléfono con contestador y el morse de la ventana de enfrente |
| `js/cintas.js` | Las cintas de E.: escenas, subtítulos y secretos (se ven en el Reproductor) |
| `js/exportar.js` | Lo que se descarga al ordenador del jugador (TXT, WAV, BMP, el cuaderno) y el generador de QR |
| `js/apps/foro.js` | El foro en línea: la cámara se acerca al monitor al entrar |
| `js/voz.js` | **Lo que piensa el personaje**: comentarios al tocar y mover cosas, en los sucesos de la noche y sueltos, por tramos de la historia |
| `js/iconos.js`, `js/iconos_catodo.js`, `js/fuente.js`, `js/fondos*.js` | Iconos, letra y fondos, dibujados por código |
| `img/`, `favicon.ico` | Icono de la aplicación y favicon |
| `docs/` | Propuesta de diseño, lore y bocetos del icono |

## El cuarto

La habitación sigue la hora: fuera de la sesión, la del reloj del ordenador; durante la sesión 412, la de la noche (cada acción que gasta minutos también mueve el cielo). Hay día, atardecer, noche y amanecer, con bruma de madrugada, y algunos días llueve (de noche, con la condición *Tormenta*, hay rayos).

Casi todo se puede tocar con el ratón: la ventana (mirar fuera, y otra vez para bajar la persiana), la bombilla, la nota de Marcos con las teclas (se lee de cerca y tiene algo detrás), el reloj, el calendario, la planta, los disquetes, la taza, el joystick y el propio monitor. Lo que hay en la mesa (planta, disquetes, taza, joystick) se puede agarrar y mover de lado. Al alejarte de la pantalla se ven el teclado, que marca las teclas que pulsas, y el ratón, que sigue al puntero. El personaje lo comenta todo en subtítulos: lo que toca, lo que pasa en la sesión (anomalías, calor, cortes, reparaciones, el amanecer) y, de vez en cuando, algo suelto durante la noche. Lo que dice cambia según lo avanzada que esté la historia. Lo raro solo pasa durante la sesión y casi nunca; con *reducir movimiento* activado en el sistema, no pasa.

## «Enfrente» (la trama del cuarto)

Corre en paralelo a la campaña y nunca la bloquea. A partir del capítulo 1 aparecen en D: las **cintas de E.** (`.avi`): se ven en el Reproductor con mandos de vídeo, y cada una esconde algo (un fotograma suelto, una frase al revés o algo que solo se ve a cámara lenta). Desde el capítulo 2 hay un **teléfono** con contestador en la mesa; desde el 4, la **ventana de enfrente** habla en morse, y más tarde se le puede contestar con la bombilla. Todo lo que se descubre lo apunta el personaje en su **cuaderno**, que también da pistas si algo lleva varias noches sin resolverse. Algunos archivos rescatados se pueden **copiar al ordenador de verdad** (clic derecho en C:): un WAV con texto en el espectrograma, un BMP con un mensaje en sus bits, textos y el cuaderno. Hay extras en fechas reales (las 02:11, el 11 de abril, el 2 de septiembre, la luna llena) y un **foro en línea** al que se llega con el QR de la Carta de ajuste. Diseño completo en `docs/PROPUESTA_ARG.md`.

## Móvil y tableta

El juego se adapta solo al dispositivo:

- **De pie** (móvil o tableta en vertical), la ventana, la bombilla, el reloj, la nota y el calendario van encima del monitor, y la mesa se reparte en dos filas debajo.
- **Pantalla y Cuarto**: en el móvil apaisado la cámara se acerca hasta que el monitor llena la vista (para usar el escritorio); el botón del monitor/cuarto cambia entre los dos. En el móvil, tocar el monitor desde el Cuarto acerca la cámara.
- **Gestos**: tocar es clic, dos toques es doble clic, **mantener pulsado es clic derecho**. Agitar el móvil es dar un golpe al monitor.
- **Teclado**: el botón del teclado (o tocar un programa donde se escribe) abre el teclado del sistema, con una fila de teclas que le faltan: Esc, flechas, Supr, F2 e Intro.
- **Vibración** cuando suena el teléfono y con los golpes. Pantalla completa con su botón; se puede añadir a la pantalla de inicio como una aplicación y funciona sin conexión con lo último que se cargó.

Hay historia que solo existe en un sitio: en el **móvil y la tableta**, el personaje tiene su móvil en la mesa y le escribe un número oculto; y quedan huellas en el cristal del monitor (algunas no son tuyas). En el **ordenador**, el teclado de la mesa a veces teclea solo.

## Rendimiento

En *Este equipo > Sistema > Rendimiento*: Automática (por defecto), Alta, Media o Baja. En automático, el juego mide su velocidad y, si va lenta, baja la resolución del lienzo, usa un filtro más ligero (sin la bruma en capas ni el haz de luz) y, en el último escalón, pinta a 30 fotogramas. La pared y la mesa se pintan una sola vez y se reutilizan, y nunca se pinta a más de 60 fotogramas por segundo.

## Pruebas

Las reglas no dependen del navegador, así que se prueban con Node:

```bash
node test/nucleo.test.js
```

## Iconos

`img/icono.svg` (dibujo grande) e `img/favicon.svg` (pixel art de 16 × 16) son los originales. Para regenerar los PNG y `favicon.ico`:

```bash
node tools/generar-iconos.js
```

## Añadir un programa

1. Crea `js/apps/miapp.js` con `Apps.miapp = { titulo, icono, w, h, dibujar(v, x, y, w, h) { ... } }` y enlázalo en `juego.html`.
2. Añade su memoria y su coste de apertura en `Datos.APPS` (`js/nucleo/datos.js`).
3. Añádelo a `PROGRAMAS` en `js/nucleo/juego.js` para que salga en el escritorio y en el menú Inicio.

## Teclas

- Explorador: `Enter` abre, `F2` cambia el nombre, `Supr` borra, `Retroceso` sube un nivel.
- Consola: flechas arriba y abajo para el historial.
- Doble clic en la barra de título: maximizar.
- En *Este equipo > Pantalla*, *Distancia a la pantalla* aleja el monitor para ver más del cuarto (útil en pantallas pequeñas).
- Con la nota de Marcos en la mano: `Enter` o clic le da la vuelta, `Esc` la deja.

Nada de esto toca archivos, procesos ni ajustes reales del ordenador: todo vive en el disco virtual y se guarda en el `localStorage` del navegador.
