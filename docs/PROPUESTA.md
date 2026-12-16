# Catodo-95 · Propuesta de rediseño

Documento de diseño previo a la implementación. Nada de esto está programado todavía.

---

## 0. Qué hay ahora (análisis del proyecto)

**Tecnología.** HTML + JavaScript sin dependencias ni compilación (se abre `index.html`). Todo se dibuja en un `<canvas>` con una interfaz en *modo inmediato* (`js/ui.js`) y después pasa por un filtro CRT en WebGL (`js/crt.js`). El sonido se sintetiza (`js/sonido.js`) y el guardado usa `localStorage` con el prefijo `catodo.`.

**Sistema operativo simulado** (`js/sistema.js`):
- Registro de programas: `Apps.id = { titulo, icono, w, h, unica, redim, crear(arg), dibujar(v,x,y,w,h), cerrar(v) }` y `Sis.abrir(id, arg)`.
- Ventanas con foco, arrastre, redimensión, maximizar y minimizar. Una ventana minimizada **no se dibuja**, y como el juego actual avanza dentro de `dibujar()`, se pausa al minimizarla.
- Escritorio (`ESCRITORIO`), menú Inicio (`INSTALADOS`), barra de tareas, bandeja, globos de aviso (`Avisos.poner`) y cuadros de diálogo (`Sis.mensaje`).
- Dos temas: **Clásico** (Windows 95) y **Vista** (Aero), además de un tercero que se desbloquea («Vista ámbar»).
- Disco virtual (`js/archivos.js`): nodos `{id, nombre, tipo, padre, dato, oculto}`, papelera con restauración y archivos ocultos. Los archivos reales del usuario no se tocan.

**Juego actual: «Desborde»** (`js/desborde/*`, unas 2.000 líneas):
- Cartas hexadecimales del 0 a la F que se colocan en un «bus», **patrones** que suman bytes × ciclos, **programas** que ocupan RAM y se activan de izquierda a derecha (Jokers), **tienda** con créditos, **cuota** por ronda, **anomalías** como jefes al final de cada sector, calor y purgas (descartes).
- Es Balatro casi pieza por pieza: mano → combinación → puntos × multiplicador → cuota → tienda → jefe.
- Lo valioso que hay que conservar: el **motor sin interfaz** (`motor.js`), que es un objeto de datos puros fácil de guardar y probar; el **guardado con firma y copia** (`perfil.js`); y sobre todo el **sistema de narrativa ambiental** (`historia.js`), que deja documentos en el disco, programas nuevos, fondos y sucesos según los hitos.
- **Lore existente:** E. programó Desborde para jugar con Ada, su hija. El programa grababa cada jugada. «Ada dejó de jugar en abril [de 2007]. El programa no.» El equipo se enciende solo a las 02:11 y se calienta. Hay 412 sesiones, y la última «sigue abierta». La consola `ada` responde. Es una base muy buena, contenida y nada efectista.

**Problemas de arquitectura detectados:**
1. La lógica del juego vive dentro de la ventana: si la ventana está minimizada, el mundo se para. Un juego que ocurre en todo el escritorio necesita su propio reloj, independiente de las ventanas.
2. Las aplicaciones no se comunican entre sí. `Archivos` no avisa cuando algo cambia, así que el juego no puede reaccionar a lo que hace el jugador en el Explorador.
3. No existe el concepto de «archivo de la partida»: todo lo que hay en el disco es permanente.
4. No hay favicon, y el logotipo (tres franjas RGB) es genérico.

---

## 1. Concepto central

> **Cada partida es una noche.** A las 02:11 el equipo se enciende solo. Algo que lleva años funcionando sin nadie delante (la *sesión 412*) se despierta y empieza a reescribir el disco. Tienes hasta las 06:00 para entrar, encontrar lo que se puede salvar y sacarlo antes de que la noche lo sobrescriba o el sistema se caiga.

El jugador no juega *a un programa*: juega *con el ordenador*. El tablero es el disco, las piezas son archivos y procesos, y las herramientas son las aplicaciones del escritorio. **Abrir una aplicación cuesta memoria, usarla cuesta tiempo y dejarla abierta tiene consecuencias.**

Género: roguelike de gestión y deducción en tiempo por turnos. Más cerca de *Hacknet*, *Invisible Inc.* o *Into the Breach* (información perfecta, decisiones con coste) que de un juego de cartas.

---

## 2. Mecánica principal y ciclo de juego

### 2.1 El reloj de la noche (la regla que lo une todo)

- La partida tiene un **reloj de sistema** que va de **02:11 a 06:00**. Sustituye a la hora real de la bandeja mientras dura la noche.
- **El tiempo avanza con las acciones, no solo:** abrir una carpeta, mover un archivo, ejecutar un comando o matar un proceso cuestan minutos. Si no haces nada, el tiempo no corre (se puede leer con calma, pensar, minimizar o cambiar de ventana sin que pase nada).
- Cada vez que pasan **5 minutos de sistema** hay un **tic**: los procesos en segundo plano actúan, las anomalías se mueven, la temperatura cambia y el disco se modifica.
- Así se resuelve el problema de las ventanas minimizadas: el reloj no depende de que ninguna ventana se dibuje.

### 2.2 Recursos (todos visibles en la propia interfaz del sistema)

| Recurso | Dónde se ve | Qué lo consume | Qué pasa si se agota |
| --- | --- | --- | --- |
| **RAM** (p. ej. 16 MB) | Administrador de tareas y bandeja | Cada aplicación abierta (también minimizada), cada proceso y script | No se pueden abrir más programas; con 0 se empieza a usar memoria virtual (lenta: las acciones cuestan el doble de tiempo) |
| **CPU** | Administrador de tareas | Procesos activos en cada tic | Por encima del 100 %, las acciones se retrasan y sube la temperatura |
| **Temperatura** | Bandeja (termómetro) y Panel de control | CPU alta y overclock | A 90 °C, cuelgue: se pierde lo que no estuviera guardado y la estabilidad cae |
| **Estabilidad** | Icono de escudo en la bandeja | Errores, procesos que se matan mal, archivos de sistema dañados | **0 = pantalla azul**: fin de la noche |
| **Espacio en disco** | Explorador (barra de estado) | Lo que rescatas y las copias | No caben más rescates; hay que decidir qué se borra |
| **Tiempo** | Reloj de la barra de tareas | Todo | A las 06:00 amanece y la noche termina |

No hay dinero ni tienda. Lo que mejora el equipo **se encuentra** en el disco (instaladores, controladores, configuraciones) y además **ocupa RAM o espacio** si lo usas.

### 2.3 El disco como tablero

- Al empezar la noche se genera **un volumen nuevo con semilla**: `D:\` («SESION_412»). Es un árbol de carpetas procedural, con nombres y archivos coherentes con la época: copias de seguridad, perfiles de usuario, cachés del navegador, `WINDOWS\TEMP` y carpetas de juegos.
- El disco `C:\` es **la casa**: persiste entre noches y en él se acumula lo que has rescatado. `D:\` se monta al empezar y se desmonta al amanecer (sus archivos desaparecen salvo que los hayas copiado a `C:\Rescate`).
- **La corrupción** (el *residuo*) avanza por el árbol de `D:\`: en cada tic puede pasar de una carpeta a sus vecinas (padre e hijas). Un archivo de una carpeta corrupta pierde sectores: su texto se llena de `░`, las imágenes se pixelan y los sonidos se cortan.

### 2.4 Objetivo de cada noche

1. **Objetivo principal:** recuperar el **fragmento de la noche**, un archivo de la sesión 412 que el sistema anuncia de forma críptica al arrancar (un globo, una línea del registro). Tienes que **localizarlo** (deducción), **repararlo** (reunir sus sectores) y **copiarlo** a `C:\Rescate`.
2. **Objetivos secundarios (opcionales):** instaladores, configuraciones, fotos y documentos. Compiten por el tiempo y el espacio con el principal.
3. **Salida:** puedes terminar en cualquier momento con *Inicio → Apagar*. Apagar bien conserva lo rescatado. Si amanece, también. Si se produce la pantalla azul, solo se conserva lo que ya estaba en `C:\Rescate` y además **te llevas una secuela** (ver 4.3).

### 2.5 Ciclo de una noche

```
02:11 arranque (pantalla BIOS + pista del fragmento)
  → explorar D:\ (Explorador / consola)      ← cuesta tiempo
  → leer pistas (Bloc, Navegador, Reproductor, Visor de sucesos)
  → contener anomalías (Administrador de tareas, Papelera, Panel de control)
  → reparar el fragmento (reunir sectores)
  → copiar a C:\Rescate                       ← cuesta espacio
  → decidir: ¿apagar ya o arriesgar por algo más?
06:00 / apagado / pantalla azul → resumen de la noche → la casa cambia
```

---

## 3. Acciones del jugador y cómo interviene el sistema operativo

Cada acción es una operación real sobre el disco o los procesos simulados. No hay botones de «jugar»: hay programas.

### 3.1 Explorador (navegar y manipular)
- **Abrir una carpeta** cuesta 1 minuto (2 si está corrupta). Una carpeta no explorada aparece como `???`.
- **Copiar, mover, renombrar y borrar** de verdad, con consecuencias: mover un archivo sano a una carpeta corrupta lo daña; mover una anomalía `.exe` a la papelera la deja en cuarentena; **renombrar la extensión** cambia lo que es un archivo (`.txt` → `.bat` lo hace ejecutable; `.wav` → `.txt` muestra los bytes del audio y puede esconder texto).
- **Ver archivos ocultos** (ya existe) es necesario para encontrar ciertos sectores.
- **Propiedades** (clic derecho): fecha, tamaño, atributos y **suma de verificación**. Dos archivos con la misma suma son el mismo dato: así se reconocen las copias falsas.

### 3.2 Administrador de tareas (procesos y recursos) — *nuevo*
- Lista de procesos con PID, RAM y CPU, incluidas **tus propias aplicaciones abiertas**.
- Las anomalías aparecen como procesos con nombres que casi parecen normales (`svch0st.exe`, `mstask.exe`, `desborde.exe`, `ada.exe`).
- **Finalizar proceso**: sirve contra las anomalías, pero si el proceso tiene un archivo de origen en el disco, vuelve a aparecer en unos tics. Matar un proceso del sistema baja la estabilidad.
- **Prioridad** (baja, normal, alta): reparte la CPU. Una anomalía en prioridad baja actúa la mitad de veces.
- **Gráfica de rendimiento**: los picos delatan cuándo actúa cada anomalía, y eso es información para deducir dónde está.

### 3.3 Consola `CATODO.COM` — *nueva* (sustituye y amplía la consola `ada`)
Comandos del juego, no de un sistema real:
- `dir /a`, `cd`, `type`, `copy`, `del`, `ren`: lo mismo que el Explorador, pero **más baratos en tiempo y RAM** (la consola ocupa 1 MB y el Explorador 4). Esta es la decisión de ergonomía frente a eficiencia.
- `scan <carpeta>`: revela el estado de una zona sin entrar en ella.
- `trace <pid>`: indica en qué carpeta está el archivo de origen de un proceso.
- `chkdsk <archivo>`: muestra qué sectores le faltan a un archivo y su firma.
- `mount`, `defrag`, `attrib`... se van desbloqueando con instaladores.
- **Scripts:** un archivo `.bat` escrito en el Bloc de notas con estos comandos se ejecuta **como un proceso en segundo plano** que sigue funcionando mientras haces otras cosas. Ocupa RAM y CPU. Por ejemplo, `scan` en bucle, copiar todo lo `.frg` a `C:\Rescate` o matar `svch0st` cada tic. Es la mecánica más profunda: **el jugador automatiza su propia estrategia** con el lenguaje del juego.

### 3.4 Bloc de notas (leer, escribir y descifrar)
- Leer documentos, que muestran el daño como `░`.
- **Escribir scripts** `.bat` (ver 3.3).
- **Reparar texto a mano:** algunos sectores perdidos son palabras que se pueden deducir por el contexto o encontrar en otro archivo. Escribirlas correctamente cuenta como recuperar el sector. El Bloc comprueba la suma de verificación.
- **Notas del jugador:** `C:\Mis documentos\notas.txt` persiste entre noches para que apuntes lo que quieras.

### 3.5 Papelera (decisiones irreversibles)
- Las anomalías de tipo archivo se pueden poner en **cuarentena** arrastrándolas a la papelera.
- **Vaciar la papelera** elimina para siempre, también entre noches. Algunas decisiones de campaña pasan por aquí: borrar o no ciertos archivos de la casa cambia lo que ocurre después.
- Algunas anomalías *se esconden* en la papelera, y a veces lo que buscas está allí porque alguien lo tiró en 2007.

### 3.6 Panel de control (configurar el sistema) — amplía «Este equipo»
Parámetros que cambian las reglas de la noche, siempre con un precio:
- **Frecuencia de CPU** (overclock): las acciones cuestan menos tiempo, pero sube la temperatura.
- **Memoria virtual:** más RAM, pero las acciones con disco cuestan más.
- **Modo seguro:** la corrupción no se propaga, pero tampoco se ejecutan tus scripts y la consola queda limitada.
- **Programador de tareas:** lanza un script a una hora concreta (por ejemplo, a las 03:30).
- **Controladores:** los que encuentras activan funciones como el sonido del Reproductor o el módem del Navegador.
- **Pantalla:** el filtro CRT y el tema que ya existen. Algunas anomalías los alteran.

### 3.7 Navegador «Cátodo Net» — *nuevo*
- Solo hay **caché**: páginas guardadas de 2003-2007 (el foro de un club de informática, la página personal de E., un servicio de correo web y la web del colegio).
- Sirve para la narrativa y como **llave**: contraseñas, nombres de carpetas o la pista de dónde está un fragmento.
- Con el controlador del módem se pueden conectar **servicios internos** en un BBS local, por ejemplo un servicio de copias de seguridad que restaura un archivo a cambio de 30 minutos de tiempo.

### 3.8 Reproductor multimedia — *nuevo*
- Reproduce `.wav` y `.mid` sintetizados (con la misma tecnología de sonido que ya existe).
- Muestra **forma de onda y espectrograma**: algunos audios esconden en el espectro un número o una palabra (una contraseña o una suma de verificación).
- Reproducir al revés (como ya insinúa «cinta al revés.wav») revela mensajes.

### 3.9 Visor de sucesos (ya existe; pasa a ser una herramienta)
- Registra en tiempo de juego lo que ocurre: `03:05 svch0st.exe escribió en D:\perfiles\ada\...`. Es **la principal fuente de deducción** para localizar las anomalías.
- Mezcla entradas antiguas de 2007 con las de esta noche. Algunas tienen fecha de mañana.

### 3.10 Comunicación entre aplicaciones
- Un **bus de sucesos** común (`Nucleo.on('archivo.movido', …)`) conecta todas las aplicaciones: el Explorador mueve algo, el juego reacciona, el Visor de sucesos lo anota y el Administrador de tareas cambia la CPU.
- **El portapapeles** del sistema se comparte: copias texto del Navegador y lo pegas en la consola.
- **Arrastrar y soltar entre ventanas**: un archivo del Explorador soltado sobre el Reproductor, el Bloc o la consola se abre o se ejecuta ahí.

---

## 4. Anomalías, progresión y estructura roguelike

### 4.1 Anomalías (lo que sustituye a los «jefes»)
No son combates. Son **comportamientos del sistema** con reglas legibles, y el reto consiste en deducirlas y contenerlas, o en aprovecharlas. Cada noche aparecen entre 2 y 4.

| Anomalía | Proceso | Qué hace | Cómo se contiene | Cómo se aprovecha |
| --- | --- | --- | --- | --- |
| **Eco** | `svch0st.exe` | Duplica archivos con nombres casi iguales; las copias tienen una suma de verificación falsa | Matar y borrar su origen | Si duplica un fragmento auténtico, tienes una copia de seguridad |
| **Hambre** | `mstask.exe` | Se come un archivo por tic en su carpeta y en las vecinas | Cuarentena en la papelera | Elimina la corrupción que va encontrando |
| **Espejo** | `rev.sys` | Invierte nombres y textos de su zona | Renombrar su origen al revés | Los textos invertidos revelan mensajes escondidos |
| **Huésped** | `ada.exe` | Mueve el ratón, abre ventanas y juega por su cuenta | No se contiene. Se convive con él | A veces te deja pistas en el Bloc de notas |
| **Calor** | `therm.vxd` | Sube la temperatura cuando hay muchas ventanas abiertas | Cerrar ventanas y bajar el overclock | Mientras está activo, la corrupción no se mueve |
| **Reloj** | `time.drv` | Adelanta o atrasa el reloj de la noche | Ajustar la hora en el Panel de control | Si lo atrasas, ganas tiempo a cambio de estabilidad |
| **Desborde** | `desborde.exe` | El viejo juego, que se sigue ejecutando: llena la RAM de partidas fantasma | Terminar su partida (ver 6) | Sus registros contienen jugadas de Ada |

Se pueden **combinar**: un Eco dentro de una zona del Espejo crea copias invertidas.

### 4.2 Variedad entre noches
- **Semilla de disco:** la estructura, los nombres y la ubicación de los sectores cambian.
- **Condiciones de la noche** (una o dos): *Tormenta* (cortes de luz aleatorios; si no has guardado, pierdes lo que no estuviera en `C:`), *Disco casi lleno*, *Ventilador roto*, *Alguien ha cambiado la contraseña*, *Sin controlador de vídeo* (el tema cambia y los iconos se ven peor).
- **Combinación de anomalías** según el progreso.
- **Hallazgos:** los instaladores y configuraciones salen al azar de una tabla que se va ampliando.

### 4.3 Progresión permanente (dentro de la ficción)
Todo lo que mejora al jugador **es algo que el ordenador recupera**:
- **Programas instalados:** los instaladores rescatados se instalan en `C:` para siempre. Así empiezas con el Administrador de tareas, la consola básica y el Bloc, y se van sumando el Reproductor, el Navegador, el Desfragmentador, el Programador de tareas, etc.
- **Comandos nuevos** para la consola (`trace`, `mount`, `defrag`...).
- **Configuraciones:** archivos `.ini` que desbloquean opciones del Panel de control.
- **Hardware recuperado:** un `.ini` de la BIOS que sube la RAM base, un controlador de ventilador...
- **Secuelas:** perder con pantalla azul deja cicatrices en la casa (un icono que ya no se dibuja bien o una carpeta de `C:` corrupta que hay que limpiar en la noche siguiente). Son **cambios de estado del ordenador**, no números.
- **Lo que decidiste:** los archivos que borraste para siempre, los que dejaste y la configuración que mantuviste. La casa es tu partida guardada.

### 4.4 Campaña
Varias **épocas** que encadenan noches (por ejemplo, de 4 a 6 por época). Cada una termina con una noche especial en la que se recupera una pieza mayor del relato. Ejemplo de estructura:
1. **Época 1 · «El equipo de E.»** Aprendizaje. Anomalías: Eco y Hambre. Se recupera la vida normal del equipo.
2. **Época 2 · «Sesiones»**. Aparece `desborde.exe` y entran el Visor de sucesos y el Reproductor.
3. **Época 3 · «Abril»**. El Huésped y el Navegador. El tono cambia de forma sutil.
4. **Época 4 · «La sesión 412»**. Final con varias salidas según lo que se haya conservado o borrado.

Tras el final queda el **modo libre**: noches infinitas con semillas, desafíos y una noche diaria con semilla fija.

---

## 5. Narrativa integrada

- **Se mantiene el lore existente** (E., Ada, Desborde, 2003-2007, 02:11, sesión 412) como columna vertebral. Su tono contenido es justo lo que se pide.
- **Nueva capa:** tú eres alguien que ha comprado o heredado el equipo. La pregunta deja de ser «¿qué pasó?» y pasa a ser «**¿qué está haciendo este equipo por las noches y qué debo conservar?**».
- Los fragmentos de cada noche son **documentos normales**: listas de la compra, borradores de correo, configuraciones con comentarios, registros de temperatura o capturas del juego. El misterio está en las **contradicciones** entre ellos (fechas imposibles, el mismo archivo con dos contenidos o un registro de una sesión que no ha ocurrido).
- **El escritorio cambia entre noches:** aparecen iconos, cambia el fondo, la papelera trae algo de vuelta o la hora de arranque se mueve un minuto. Sin sustos: una extrañeza que crece poco a poco.
- **Nunca se interrumpe con escenas:** todo es un archivo, un globo, una línea del registro o una ventana que alguien (¿quién?) ha dejado abierta.

---

## 6. ¿Qué pasa con Desborde?

Propuesta: **Desborde deja de ser el juego** y pasa a ser **un objeto del mundo**:
- `desborde.exe` es un programa antiguo instalado en `C:\Juegos`. Ya no tiene tienda, programas ni cuota.
- Se puede abrir como **minijuego reducido y diegético** (una partida corta de cartas, sin progresión), y sus partidas grabadas (las de Ada) son **pistas**: el orden en que jugaba las cartas forma contraseñas y sumas de verificación.
- El código de `js/desborde/` se recorta mucho. Lo reutilizable (guardado, historia, arte) pasa al nuevo núcleo.

---

## 7. Dirección artística

- **Base:** el tema **Vista/Aero** que ya existe (cristal, degradados, orbe de inicio) como aspecto principal. El tema clásico 95 se conserva como opción y como **estado narrativo** (con «Sin controlador de vídeo», el sistema cae al aspecto 95).
- **Identidad propia de Catodo-95:**
  - Paleta de **fósforo**: cian eléctrico `#7cf2ff`, verde P1 `#5cff8a` y ámbar P3 `#ffb040` sobre azul tubo `#06121c`. El ámbar queda reservado a lo que viene de *dentro* (ada, la sesión 412).
  - Las **interfaces internas** (consola, Administrador de tareas, Visor de sucesos) usan cristal oscuro con acentos de fósforo, no el gris de Windows.
  - Las **anomalías tienen un lenguaje visual propio**: desplazamiento de canales RGB en el texto afectado, líneas de barrido que se paran, iconos con un píxel «quemado» o persistencia de fósforo (lo que se cierra deja un rastro de medio segundo).
  - Los **archivos especiales** (fragmentos `.frg`) tienen un icono propio: una hoja con una línea de barrido luminosa.
- **Animación y respuesta:** cada acción suena (síntesis, ya existe), el reloj de la barra «salta» cuando avanza el tiempo, los tics producen un leve parpadeo del CRT, y la temperatura alta se ve como deriva de color en el filtro (se aprovechan los parámetros de `crt.js`).
- **Progresión de la extrañeza:** en la época 1 todo es amable y nostálgico. A partir de ahí, pequeñas anomalías en elementos que el jugador ya conoce.

---

## 8. Logotipo, icono y favicon

**Concepto: «el punto de apagado».** Cuando un televisor de tubo se apaga, la imagen se comprime en una línea y después en un punto brillante que tarda en desaparecer. Ese último punto es lo que queda encendido cuando todo lo demás se ha apagado, que es justo de lo que trata el juego.

- **Icono de aplicación (48/256):** una pantalla de tubo vista de frente (cuadrado redondeado y ligeramente abombado, en azul tubo oscuro). Dentro, una **línea horizontal de fósforo** que se estrecha hacia un **punto central** blanco-cian, con un **desplazamiento de canales RGB** (un rastro rojo a un lado y uno azul al otro) que indica que la señal no es del todo limpia. Debajo del punto, un único píxel ámbar: algo que no debería estar.
- **Favicon (16/32):** solo el **punto con su halo y la separación roja y azul** sobre fondo oscuro. Se lee bien a 16 × 16 (por ejemplo, un fondo de 2 × 2 píxeles con un punto blanco y un píxel rojo y otro azul a los lados).
- **Logotipo de texto:** «CATODO-95» en mayúsculas pixeladas, con la O de «CATODO» sustituida por el punto de apagado.
- **Formatos:** SVG maestro (`img/icono.svg`, `img/favicon.svg`) → PNG de 16, 32, 48, 64, 128, 180 (Apple), 192 y 512 → `favicon.ico` con 16, 32 y 48 (con ImageMagick, que está disponible) → `manifest.webmanifest`. Además, la versión pixel art equivalente en `js/iconos.js` para el escritorio, el menú Inicio y el arranque, de modo que dentro del CRT se vea igual que fuera.

---

## 9. Cambios técnicos

Se mantiene la tecnología: JS sin compilación, canvas, interfaz inmediata y `localStorage`. **No se reconstruye el sistema operativo.**

### 9.1 Nuevos módulos (`js/nucleo/`)
| Archivo | Responsabilidad |
| --- | --- |
| `bus.js` | Sucesos entre módulos: `on`, `off`, `emit` |
| `reloj.js` | Reloj de la noche, coste de las acciones y tics. Independiente de las ventanas |
| `recursos.js` | RAM, CPU, temperatura, estabilidad y espacio. Calcula su valor a partir de lo que está abierto o en ejecución |
| `volumen.js` | Genera `D:\` con semilla, define los sectores y fragmentos y aplica la corrupción |
| `procesos.js` | Tabla de procesos (los de tus aplicaciones y las anomalías), prioridad y finalizar |
| `anomalias.js` | Datos y reglas de cada anomalía (tabla, como las de ahora) |
| `comandos.js` | Intérprete de la consola y de los `.bat` |
| `noche.js` | Estado de la partida (datos puros y guardables), objetivos, inicio, cierre y resumen |
| `casa.js` | Progresión permanente: instalados, configuraciones, secuelas y campaña (reutiliza el guardado de `perfil.js`) |
| `historia.js` | El de ahora, adaptado a las épocas y a los nuevos disparadores |

### 9.2 Cambios en lo existente (mínimos y justificados)
- `archivos.js`: **emite sucesos** al crear, mover, borrar o renombrar; añade **volúmenes** (`d`) y atributos (`sesion`, `sectores`, `firma`, `tam`). Es compatible con los datos guardados.
- `sistema.js`: emite `ventana.abierta` y `ventana.cerrada` (para el consumo de RAM); el reloj de la bandeja muestra la hora de la noche si hay una en curso; `ESCRITORIO` e `INSTALADOS` pasan a ser dinámicos; arrastrar entre ventanas; pantalla azul y arranque nocturno como nuevos estados.
- `explorador.js`: estado de corrupción, carpetas sin explorar, propiedades y barra de espacio.
- `equipo.js`: pestaña «Sistema» convertida en el Panel de control del juego.
- Nuevas aplicaciones: `tareas.js`, `consola.js`, `navegador.js`, `reproductor.js` y `noche.js` (un pequeño monitor de sesión para empezar y ver los objetivos).
- `index.html`: favicon, manifiesto y título «Catodo-95».
- Pruebas: el núcleo es de datos puros, así que se puede probar con Node (`node test/nucleo.test.js`) sin navegador.

### 9.3 Guardado y reanudación
- La noche se guarda **después de cada acción** (igual que ahora, con firma y copia). Al recargar la página a mitad de una noche, el equipo arranca directamente en ella, a la misma hora.
- Las ventanas abiertas, su posición y su estado mínimo se guardan con la noche, para que la RAM sea coherente al reanudar.
- Las claves de `localStorage` siguen usando el prefijo `catodo.`. Hay una migración: el perfil de Desborde se convierte en el historial de la casa.

---

## 10. Por qué no es Balatro

| Balatro / Desborde actual | Catodo-95 |
| --- | --- |
| Robas una mano y eliges una combinación | **Exploras un espacio** (un disco) con información parcial |
| Puntos × multiplicador contra una cuota | **No hay puntuación**: hay objetivos concretos (encontrar, reparar y sacar) contra tiempo y estabilidad |
| Tienda y dinero para comprar comodines | **Nada se compra**. Se encuentra, ocupa RAM o espacio y se decide qué llevar |
| Los comodines se activan solos de izquierda a derecha | **Herramientas que manejas tú** (aplicaciones) y **automatización escrita por ti** (scripts) |
| El jefe cambia una regla de puntuación | **Las anomalías son procesos con comportamiento** que se deducen, se contienen o se aprovechan |
| Ciega pequeña, grande y jefe | **Una noche**, con libertad total sobre cuándo terminarla |
| Todo pasa dentro de una ventana | **Todo pasa en el escritorio**: abrir, minimizar o cerrar una aplicación es una jugada |

**Decisiones nuevas que no existían:**
- ¿Qué aplicaciones mantengo abiertas con 16 MB de RAM?
- ¿Exploro con el Explorador (cómodo, caro) o con la consola (barata, exige saber dónde ir)?
- ¿Mato esta anomalía, la aíslo o la dejo trabajar para mí?
- ¿Gasto tiempo en escribir un script que me ahorrará tiempo después?
- ¿Hago overclock y arriesgo la temperatura?
- ¿Qué cabe en `C:\Rescate`: el instalador que me hará más fuerte o la foto que completa la historia?
- ¿Vacío la papelera?
- ¿Apago ahora o me quedo media hora más?

---

## 11. Plan de implementación (por fases, cada una jugable)

1. **Base del núcleo:** bus, reloj, recursos, volumen `D:\` y una noche mínima de principio a fin (Explorador + Administrador de tareas + Eco + un fragmento). Guardado y reanudación. Pruebas en Node.
2. **Consola y scripts**, Bloc con reparación de texto, Papelera con cuarentena y 3 o 4 anomalías.
3. **Panel de control**, condiciones de la noche, pantalla azul, secuelas y progresión de la casa.
4. **Reproductor y Navegador**, campaña de la época 1 completa y reconversión de Desborde.
5. **Identidad visual:** icono, favicon, logotipo, efectos de anomalía, sonido y pulido.
6. Épocas 2 a 4, modo libre y equilibrado.
