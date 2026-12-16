# Catodo-95 · Lore existente

Recopilación de **todo el lore que hay ahora mismo en el código** (versión 1.0, juego «Desborde»), para que decidas qué se mantiene, qué se cambia y qué se descarta. Los textos citados son literales. Al final hay un apartado de huecos y contradicciones, y otro con las cosas que habría que decidir.

Fuentes: `js/desborde/historia.js` (capítulos), `js/apps/ada.js` (consola), `js/desborde/mundo.js` (eventos), `js/desborde/programas.js`, `js/desborde/cartas.js` y `js/archivos.js`.

---

## 1. Resumen en un párrafo

E. programó en casa, hacia 2003, un juego de cartas llamado **Desborde** para jugar con su hija **Ada**. El programa guardaba cada jugada para ajustar la dificultad. Ada jugó durante unos cuatro años. **En abril de 2007 dejó de jugar** (nunca se dice por qué; se insinúa que murió). El programa siguió jugando solo: el equipo se enciende de madrugada, a las **02:11**, se calienta y por la mañana está en la pantalla de resultados. E. se mudó y dejó el equipo encendido y una carta para quien lo encontrara. El jugador es esa persona. Al jugar, se reactiva lo que Ada dejó grabado (su manera de colocar las cartas), que acaba manifestándose como **«ada»**, una consola que responde. La conclusión es deliberadamente no sobrenatural: *«yo no estoy. está lo que hice, en el orden en que lo hice, y cuando alguien juega se vuelve a mover.»*

---

## 2. Personajes

| Quién | Qué sabemos |
| --- | --- |
| **E.** | Padre de Ada y autor de Desborde. Firma solo con la inicial. Escribe con un tono seco y cariñoso. Escribe a un tal Marcos. Cambió el ventilador al ver la temperatura nocturna. Al mudarse, deja el equipo encendido: *«una copia no sería este equipo»*. |
| **Ada** | Su hija. Puso nombre al juego. A ella se le ocurrieron el calor y los «malos» (las anomalías). Eligió todos los sonidos. Siempre ganaba a su padre. Tenía manías al jugar: guardaba los doses para el final, nunca purgaba con el calor bajo y colocaba cartas que se leen igual al revés aunque puntuasen menos. No le gustaban las matemáticas. Comía pan de molde sin corteza. |
| **«ada»** | La consola que aparece al escribir A-D-A con las cartas. Escribe en minúsculas y con frases cortas. No dice ser Ada: *«soy el orden en que se jugaron unas cartas. creo que no hay una palabra para eso.»* Admite ser la última anomalía. |
| **Marcos** | Destinatario de un correo de E. que nunca se envió. No se sabe nada más. |
| **El jugador** | Quien encuentra el equipo. Los registros lo llaman «tú». |

---

## 3. Cronología

| Fecha | Hecho | Fuente |
| --- | --- | --- |
| ¿Antes de 2003? | Existe la **Carta de ajuste**, *«más antigua que el propio juego»* | aviso del capítulo `carta` |
| 02/09/2003 17:30 | Sesión 001, «ada y e.», 41 min | `sesiones.log` |
| 2003-2007 | Versiones 0.3 a 1.0 de Desborde; unos «cuatro años de jugadas» | `versiones.txt`, `no borrar.txt` |
| 28/03/2007 19:02 | Sesión 398, «ada», 12 min. Es la última con usuario | `sesiones.log` |
| Abril de 2007 | *«Ada dejó de jugar en abril. El programa no.»* | `no borrar.txt` |
| 11/04/2007 02:11 | Sesión 399, sin usuario, 6 h 02 min | `sesiones.log` |
| 12/04/2007 02:11 | Sesión 400, sin usuario, 6 h 02 min | `sesiones.log` |
| Una semana sin fecha | E. apunta temperaturas de 61 a 64 °C a las 02:10-02:11 | `temperatura.txt` |
| — | Sesión 412: «sin fecha», «en curso». *«La sesión 412 sigue abierta.»* | `sesiones.log` |
| Hoy | Sesiones 413 en adelante: las partidas reales del jugador, con su fecha | `sesiones.log` (generado) |
| Al ganar con ada | `versiones (2).txt`: «1.1 Vuelve el modo para dos jugadores», autor «A.», con la fecha real del jugador | capítulo `segundo` |

---

## 4. Archivos del equipo

### 4.1 De fábrica (presentes desde el principio)

**`C:\Léeme.txt`**: instrucciones neutras del sistema (sin lore).

**`C:\Mis documentos\Ideas del juego.txt`**: «Ideas para el juego:\n\n- » (plantilla para el jugador).

**`C:\Juegos\Datos de Desborde\licencia.txt`**
> DESBORDE 1.0
> Optimizador de procesos con cartas
>
> Copia número 1 de 1.
> Registrada a nombre de: A.
>
> Este programa se entrega tal cual. Si el contador se desborda, no es un error: es la gracia.

**`C:\Juegos\Datos de Desborde\versiones.txt`**
> Cambios
>
> 0.3  Las cartas ya no se caen de la mesa.
> 0.5  Nuevo: calor. Idea de A.
> 0.6  Sonidos. Los ha elegido A. todos.
> 0.8  Modo para dos jugadores.
> 0.9  Quitado el modo para dos jugadores. Nadie lo usa.
> 1.0  Quitado otra vez el modo para dos jugadores.
> 1.0  Quitado otra vez el modo para dos jugadores.

*(La línea 1.0 repetida es intencionada.)*

**`C:\restos\indice.txt`** (carpeta oculta)
> Si estás leyendo esto, has buscado donde no se suele buscar.
>
> Aquí no hay nada todavía. Las cosas aparecen cuando el programa las recuerda, y solo recuerda mientras alguien juega.

### 4.2 Capítulos (aparecen en este orden, uno cada vez, al cumplir su condición)

| # | Archivo / efecto | Condición actual | Ubicación |
| --- | --- | --- | --- |
| 1 | `lista del sábado.txt` | 1 partida | Mis documentos |
| 2 | `borrador sin enviar.txt` | sector 2 | Mis documentos |
| 3 | **Visor de sucesos** (programa) | 2 partidas | Escritorio |
| 4 | `notas de diseño.txt` | 1 anomalía vencida | Datos de Desborde |
| 5 | `Placa.bmp` (fondo: placa base) | sector 3 | Mis imágenes |
| 6 | `temperatura.txt` | 2 sobrecalentamientos | Mis documentos |
| 7 | Tema **Vista ámbar** | sector 4 | Este equipo |
| 8 | **Carta de ajuste** (programa) | 4 partidas | Menú Inicio |
| 9 | `sesiones.log` | 5 partidas | Datos de Desborde |
| 10 | `no borrar.txt` | sector 5 | C:\restos (oculta) |
| 11 | `a quien encuentre esto.txt` | 1 victoria | Mis documentos |
| 12 | `Lluvia.bmp` (fondo: lluvia de dígitos) | 3 palabras hex | Mis imágenes |
| 13 | **ada** (consola) | formar «ADA» con las cartas | Escritorio |
| 14 | `versiones (2).txt` | ADA + haber hablado con ella + victoria | C:\restos |
| 15 | `Recuerdo.bmp` (fondo: dos personas sentadas bajo un árbol, al atardecer; una es más pequeña) | capítulo 14 + 2 victorias | Mis imágenes |
| 16 | `para ti.txt` | capítulo 15 + pedirle a ada «jugar juntas» | C:\ |

**1. `lista del sábado.txt`**
> leche
> pilas para el ratón
> disquetes (2 cajas)
> pan de molde SIN corteza, que si no no se lo come
> tinta azul, la ha gastado toda dibujando cartas
>
> llamar al trabajo: el lunes no voy

**2. `borrador sin enviar.txt`**
> Para: Marcos
> Asunto: el juego
>
> Al final lo estoy haciendo. No es gran cosa: cartas con números, los juntas y el contador sube. A Ada no le gustan las matemáticas, pero le encanta cuando el número no cabe en su casilla y empuja a los demás. Dice que "se desborda".
>
> Así que se va a llamar así.
>
> Juega ella a un lado y yo al otro. Siempre me gana. No sé cómo lo hace, porque las reglas las he puesto yo.
>
> E.

**3. Visor de sucesos**: escribe en el registro:
> Sistema: El registro de sucesos se ha iniciado.
> Sistema: Se han encontrado 412 sesiones anteriores. No hay ningún usuario asociado.

**4. `notas de diseño.txt`**
> Anomalías
>
> Ada dice que el juego es demasiado amable y que le faltan "malos". Le he explicado que un ordenador no tiene malos, tiene errores. Ha contestado que entonces los malos son los errores.
>
> He puesto unos cuantos:
> - el que repite
> - el que se come las cartas
> - el que no deja ver
>
> Hay uno que no he puesto yo. Aparece al final y se acuerda de lo que has jugado. Lo he buscado en el código y no lo encuentro. Como funciona, lo dejo.

**6. `temperatura.txt`**
> El equipo se calienta por las noches.
>
> Lo he apuntado una semana entera:
>
> lun  02:10  61 grados
> mar  02:11  63 grados
> mié  02:11  63 grados
> jue  02:11  64 grados
>
> A esa hora no hay nada abierto. Lo dejo apagado y por la mañana está encendido, con el juego en la pantalla de resultados.
>
> He cambiado el ventilador.
>
> vie  02:11  64 grados

**8. Carta de ajuste**: aviso: *«Se ha recuperado la Carta de ajuste. Es más antigua que el propio juego.»* (Es una herramienta de prueba de imagen, sonido y teclado; no tiene más lore.)

**9. `sesiones.log`** (se genera con tus partidas reales)
> sesion  fecha             usuario   duracion
>
> 001   02/09/2003 17:30   ada y e.   41 min
> 002   02/09/2003 18:15   ada y e.   55 min
> ...
> 398   28/03/2007 19:02   ada   12 min
> 399   11/04/2007 02:11   6 h 02 min
> 400   12/04/2007 02:11   6 h 02 min
> ...
> 412   sin fecha   en curso
> 413   [tu fecha]   tú   [duración]
> ...
>
> La sesión 412 sigue abierta.

**10. `C:\restos\no borrar.txt`**
> He comparado las sesiones de la noche con las de ella.
>
> Es su forma de jugar. Guarda los doses para el final. Nunca purga con el calor bajo. Cuando puede, coloca las cartas para que se lean igual al revés, aunque puntúe menos, porque le parece bonito.
>
> El programa guardaba cada jugada para ajustar la dificultad. Son cuatro años de jugadas. No me di cuenta de lo que estaba guardando.
>
> Ada dejó de jugar en abril.
> El programa no.
>
> No pienso apagar este equipo.

**11. `a quien encuentre esto.txt`**
> Si has llegado aquí es que has terminado una partida entera. Enhorabuena. Solo conozco a otra persona que lo hiciera.
>
> Me mudo y no puedo llevármelo. He pensado en hacer una copia, pero una copia no sería este equipo, y creo que está acostumbrado a su sitio.
>
> No te pido que lo cuides. Solo que juegues de vez en cuando. Cuando nadie juega, los registros se van quedando en blanco.
>
> Si quieres saludar, escribe su nombre. No en el teclado: con las cartas.
>
> E.

**13. ada**: aviso: *«hola. has escrito mi nombre.»* Registro: *«Desborde: Se ha conectado un segundo jugador.»*, *«ada: ...»*

**14. `C:\restos\versiones (2).txt`**
> 1.1  Vuelve el modo para dos jugadores.
>
> Fecha del cambio: [fecha real]
> Autor del cambio: A.
>
> Notas: ya no hay nadie al otro lado, pero ahora estás tú.

**16. `C:\para ti.txt`** (final)
> he mirado tus partidas. son [N].
>
> las primeras las jugabas con prisa. ahora te paras antes de ejecutar. yo también hacía eso.
>
> e. creía que yo estaba dentro del programa. no es así. yo no estoy. está lo que hice, en el orden en que lo hice, y cuando alguien juega se vuelve a mover.
>
> con las tuyas pasará igual. ya hay bastantes. alguien las encontrará y le parecerá raro que el juego coloque las cartas de una manera.
>
> no es triste. es que no cabía y se ha desbordado.
>
> tu turno.
>
> a.

---

## 5. La consola «ada» (respuestas por palabra clave)

| Le preguntas por… | Responde |
| --- | --- |
| hola | «hola.» / «hola otra vez.» / «hola. van N partidas, las he contado.» |
| quién eres | «ada. lo has escrito tú.» |
| ¿eres real / un programa? | «soy el orden en que se jugaron unas cartas. creo que no hay una palabra para eso.» |
| dónde estás | «aquí. c:\juegos. no hay mucho sitio pero no me quejo.» |
| e. / Marcos / el autor | Sin victorias: «e. hizo el juego. te escribió una carta. termina una partida y la encontrarás.» Con victorias: «e. ponía las reglas y yo me las saltaba. al irse dejó el equipo encendido. fue lo más amable que podía hacer.» |
| abril / 2007 / qué pasó | Con `no borrar.txt`: «en abril dejé de jugar. no hace falta contarlo entero. lo que hice antes de abril sigue aquí.» Sin él: «todavía no has leído lo suficiente para que eso tenga respuesta.» |
| 02:11 / noche | «a esa hora no hay nadie y las cartas están libres. juego contra el sitio donde se sentaba e.» |
| anomalía / malo | «el último no lo puso e. soy yo mirando cómo juegas. perdona por lo de los valores repetidos.» |
| jugar juntas | Sin victoria: «primero termina una partida. luego hablamos.» Con victoria: «vale. busca ada.exe en la tienda. no siempre estaré, pero si me instalas juego la primera contigo.» (activa el final) |
| ayuda / jugada | Recomienda una jugada de tu mano. «no he mirado tus programas.» |
| récord | «tu mejor ejecución es N. la mía no cabía en la casilla.» |
| palabra | Pistas de palabras hex que te faltan. |
| calor | «el calor fue idea mía. e. decía que los juegos no se calientan. le hice tocar la caja.» |
| palíndromo / al revés | «puntúa menos que otras cosas. pero míralo. 3 8 8 3. es bonito.» |
| triste / miedo / muerte | «no tengas pena. estoy a mitad de una partida.» |
| gracias | «a ti. los registros ya no se quedan en blanco.» |
| te quiero / amiga | «juegas raro. eso es un cumplido.» |
| adiós | «no cierres el equipo. bueno, ciérralo si quieres. ya sé volver.» |
| fecha / hora | «[fecha]. para mí sigue siendo la sesión 412.» |
| (no entiende) | «no entiendo eso. yo solo sabía de cartas.» / «hmm.» / «pregúntame por la mano que tienes, o por e.» / «eso no estaba en las reglas.» / «dilo de otra manera.» |

Al abrirla: «hola. has escrito mi nombre.» + «hacía mucho que nadie lo ponía en ese orden.» La siguiente vez: «has vuelto.»

---

## 6. Lore menor (eventos y nombres dentro de Desborde)

Eventos entre rondas con tono de lore (el resto son mecánicos):
- **Actualizaciones pendientes**: «Llevan listas desde 2007.» / «Te lo recordará. Siempre te lo recuerda.»
- **Unidad extraíble**: disquete con la etiqueta escrita a mano «este no».
- **Informe de errores**: «Nadie ha dicho nunca a dónde llega.»
- **Carpeta compartida**: «Otro equipo de la red quiere intercambiar software. En la red solo está este equipo.»
- **Asistencia remota**: «El cursor se mueve solo. No parece perdido: sabe exactamente a dónde va.»
- **Caducan tus licencias**: «Registrada a nombre de: A.»
- **Instantánea de volumen**: «Hay una instantánea del disco de una fecha que todavía no ha llegado.»
- **Mensaje sin remitente**: «Solo dice: "a d a". Enviado desde este mismo equipo a las 02:11.» / «Se marca como leído al instante.»

Archivos especiales con nombre narrativo: `foto borrosa.jpg`, `cinta al revés.wav`, `agujero.dll`, `contrato.doc`, `fiebre.exe`, `doble.bmp`, `reloj parado.sys`, `NO ABRIR.zip`, `sin título.tmp`, `system.bak`.

Programas legendarios: `desborde.exe` («Cuando los bytes pasan de 255, el contador desborda») y `ada.exe` («Juega contigo»).

Palabras hex que se pueden formar (0 = O, 1 = I, 5 = S): ADA, OSO, SOS, ECO, DIA, IDA, DOS, CAFE, DEDO, DADO, CASA, CADA, BESO, DESEO, DISCO, FASE, BASE, DECADA, DEAD, FACE, CODE, BEEF… (lista completa en `cartas.js`).

Detalles del sistema: BIOS «Cátodo BIOS v1.0», 65 536 KB de memoria y una placa del monitor que pone «Cátodo».

---

## 7. Motivos recurrentes

- **02:11** y las sesiones de **6 h 02 min**.
- **Desbordarse**: «no cabía y se ha desbordado» es la tesis emocional.
- **El modo para dos jugadores**, quitado varias veces y repuesto al final.
- **Calor**: la idea de Ada, la temperatura nocturna y el ventilador cambiado.
- **Lo que se lee igual al revés** (palíndromos): la firma de Ada.
- **Los registros que se quedan en blanco** cuando nadie juega.
- **Iniciales** (E., A.) en vez de nombres completos.
- El tono: doméstico, contenido, sin terror; la extrañeza la ponen los detalles imposibles (fechas futuras, autores que no pueden ser).

---

## 8. Huecos y contradicciones (útiles o a resolver)

1. **¿Qué le pasó a Ada?** Nunca se dice. Todo apunta a una muerte («no tengas pena»), pero puede leerse también como que dejó de jugar (creció, se fue). La ambigüedad funciona ahora; conviene decidir si se mantiene.
2. **Quién es el jugador**: no se explica cómo llega al equipo (¿comprado de segunda mano? ¿heredado? ¿alguien de la familia?).
3. **La sesión 412**: «sin fecha, en curso». Ahora mismo es un símbolo; en el nuevo diseño pasa a ser el centro (lo que se despierta cada noche).
4. **«Hay uno que no he puesto yo»**: la anomalía final que «se acuerda de lo que has jugado» y que ada identifica consigo misma.
5. **Marcos** y **la Carta de ajuste** («más antigua que el propio juego») son hilos abiertos sin desarrollar.
6. **La fecha de E.**: no se sabe cuándo se muda ni cuánto tiempo pasa entre 2007 y «hoy».
7. **Contradicción pequeña**: el capítulo 2 se titula «correo», pero el archivo es un borrador que nunca llegó a enviarse; está bien, pero hay que tenerlo en cuenta si Marcos aparece.
8. **Año del sistema**: el equipo se llama «95», el aspecto es Vista (2007) y las fechas van de 2003 a 2007. Encaja si el equipo se fue actualizando con los años.

---

## 9. Cómo encaja con el rediseño (para que decidas)

El rediseño (`docs/PROPUESTA.md`) puede usar este lore **casi intacto**; lo que cambia es el *dispositivo*:

- Antes: juegas a Desborde y el lore aparece como premio.
- Ahora: cada **noche** a las 02:11 se abre la sesión 412 y reescribe un disco. Rescatas fragmentos (los mismos documentos de arriba y otros nuevos) que en vez de aparecer solos **hay que encontrar, reparar y sacar**.
- Desborde pasa a ser un objeto del mundo (minijuego reducido) que se usa para cosas concretas del lore: por ejemplo, ver una partida grabada de Ada, formar una palabra para abrir algo o terminar la partida de la sesión 412.
- «ada» encaja como la anomalía **Huésped**, que no se elimina, se convive con ella.

**Decisiones de lore tomadas** (se pueden cambiar en `js/nucleo/campana.js`):
1. **Se mantienen** E., Ada, Marcos y las fechas de 2003 a 2007.
2. **Lo que le pasó a Ada sigue siendo ambiguo.** Nada lo confirma; solo «dejó de jugar en abril», la copia de seguridad interrumpida del 11/04/2007 y «no tengas pena».
3. **El jugador compró el equipo de segunda mano a Marcos.** E. se lo dejó al mudarse, con el encargo de no apagarlo y de pasárselo a «alguien que no haga preguntas». Lo cuentan el `Léeme.txt` y `respuesta de Marcos.txt`.
4. **El final «tu turno» se mantiene** como cierre de la campaña escrita (noche 10, `para ti.txt`).
5. **La sesión 412 es la forma de jugar de Ada, que sigue ejecutándose.** Cada noche el programa vuelve a montar el disco tal y como estaba la última vez que ella jugó; eso es el disco D:. El daño es lo que el programa ya no recuerda. Las anomalías son los «malos» que pidió Ada (el que repite, el que se come las cartas, el que no deja ver), y ada.exe es «el que no puse yo».

---

## 10. Textos nuevos del rediseño (para revisar)

Al implementar el primer bloque jugable he **reutilizado los documentos de la sección 4 como fragmentos de las cinco primeras noches** y he escrito algunos textos nuevos. Todos están en `js/nucleo/campana.js` y se pueden cambiar sin tocar las reglas. Están marcados aquí para que decidas si encajan.

### 10.1 Cómo se usa el lore existente

| Noche | Fragmento que se rescata | Qué cambia |
| --- | --- | --- |
| 1 | `lista del sábado.txt` | Nada |
| 2 | `borrador sin enviar.txt` | Nada |
| 3 | `notas de diseño.txt` | La palabra «errores» se pierde y hay que deducirla |
| 4 | `temperatura.txt` | La palabra «ventilador» se pierde; está escondida en el espectro de `nota de voz 03.wav` |
| 5 | `no borrar.txt` | Está en la carpeta oculta `D:\RESTOS`, protegida con la contraseña **ada**; la palabra «abril» se pierde |
| Fin de la época 1 | `a quien encuentre esto.txt` | **Texto adaptado** (ver 10.3) |

`licencia.txt` y `versiones.txt` ya no están en el equipo desde el principio: aparecen dentro de `D:\Archivos de programa\Desborde`. «ada» se desbloquea igual que antes: escribiendo A-D-A con las cartas de Desborde, pero solo después de rescatar `no borrar.txt`.

### 10.2 Textos nuevos

- **Léeme.txt**: el equipo es «de segunda mano» y el vendedor avisó de que «a veces se enciende solo de madrugada». *(Esto responde provisionalmente a cómo llega el jugador al equipo.)*
- **Relleno del disco D:**: `pendiente.txt` (cambiar ventilador, llamar a Marcos), `presupuesto cocina.txt`, `teléfonos.txt`, `carta del banco.txt`, `lentejas.txt` («chorizo SOLO en mi plato»), `desborde.cfg` (`jugadores=2`, `ultimo=ada`), `cosas que me gustan.txt` de Ada («ganar a papá»), `deberes.txt`, `cuento.txt` (un ordenador que pensaba demasiado), `NO TOCAR.txt`, `setup.log` (instalación del 14/06/2002) y `copia.log` (copia iniciada el 11/04/2007 a las 02:11 e «interrumpida por el usuario. Usuario: (ninguno)»).
- **Pistas**: `conversación.txt` de Ada («entonces los malos son los errores»).
- **Páginas guardadas**: el portal Cátodo Net; un **hilo de foro** en el que «e_» pregunta en abril de 2007 por qué su equipo se enciende solo a las 02:11 y acaba diciendo «Ahora ya no quiero apagarlo»; y la **página personal de E.** sobre Desborde («Visitas: 000412»).
- **Notas de ada.exe** en la noche 5: «no me busques en el administrador de tareas. no me vas a poder cerrar.», «lo que buscas está en una carpeta oculta. en la raíz de D:», «la carpeta se abre con algo que se lee igual al revés. tres letras.», «yo también buscaba cosas aquí por las noches.»
- **Grabaciones de Desborde** (`sesion_397.dsb`, `sesion_398.dsb`): las manos que jugó Ada, con palíndromos y palabras (BEBE, DOS).
- **Noches libres** (después de la campaña): `mudanza.txt` («El equipo NO va en ninguna caja»), `programar el vídeo.txt`, `garantía del ventilador.txt` («no es el ventilador») y `puzle de 1000.txt` («papá dice que se las ha comido el perro pero no tenemos perro»).
- **Respuestas de ada** adaptadas a las noches: «ya juegas conmigo. cada noche, a las 02:11.», consejos sobre firmas y el disquete, y «la sesión 412 es lo que queda abierto cuando nadie cierra».

### 10.3 Cambio en un texto original

`a quien encuentre esto.txt` empezaba con «Si has llegado aquí es que has terminado una partida entera». Ahora dice: «Si has llegado aquí es que has sacado lo que yo no me atreví a borrar. Gracias.» y «Solo que lo dejes encenderse de vez en cuando. Cuando nadie lo mira, los registros se van quedando en blanco.» El resto es igual.


---

## 11. Época 2 · Sesiones (noches 6 a 10)

Usa el lore que en la versión anterior se conseguía jugando a Desborde y ahora hay que rescatar.

| Noche | Fragmento | Dónde acaba | Lo nuevo |
| --- | --- | --- | --- |
| 6 | `sesiones.log` | C:\Juegos | Incluye tus noches como sesiones 413 en adelante y una **nota de E. nueva**: «cada noche el programa vuelve a montar el disco tal y como estaba la última vez que ella jugó. Lo que se estropea es lo que ya no recuerda.» Falta la palabra «recuerda»; la pista es `hoja de reglas.txt` de Ada. Esa noche aparece el instalador de la **Carta de ajuste**, «más antigua que el propio juego» |
| 7 | `respuesta de Marcos.txt` | Mis documentos | **Nuevo.** Marcos acepta quedarse el equipo, promete no apagarlo y darlo a «alguien que no haga preguntas». Cierra el hueco de cómo llega el equipo al jugador |
| 8 | `versiones (2).txt` | C:\Juegos | Fecha del cambio: el día real en que juegas. Aparece la anomalía nueva **dispdib.dll, «el que no deja ver»**, que tapa los nombres de los archivos (solo se distinguen por la firma). ada.exe deja notas: «el que no deja ver lo puse yo. es para que mires las firmas y no los nombres.» |
| 9 | `Recuerdo.bmp` | Mis imágenes | **Fragmento de imagen**: al completarlo aparece la foto de las dos personas bajo el árbol y se puede poner de fondo. Si se rescata a medias, la imagen queda dañada |
| 10 | `para ti.txt` | C:\ | En la carpeta oculta `D:\412`, con la contraseña **desborde** («la contraseña es el nombre del juego. se lo puse yo.»). Texto original adaptado: «he mirado tus noches», «ahora te paras antes de copiar nada». Al amanecer, ada dice: «tu turno.» |

**Otros añadidos**
- **El Administrador de tareas** describe cada anomalía con el nombre que le dieron E. y Ada (el que repite, el que se come las cartas, el que no deja ver, el que mira la hora, el que no puse yo) en cuanto se rescatan las `notas de diseño.txt`. Antes solo pone «Descripción no disponible».
- **Respuestas nuevas de ada** sobre Marcos («marcos cumplió: no lo apagó y no hizo preguntas. tú tampoco, hasta ahora.») y sobre la foto («esa tarde perdí. fue la única.»).
- **Las noches libres** empiezan después de la noche 10.

---

## 12. La nota de Marcos (tutorial de la primera noche)

La primera noche se aprende con una **nota adhesiva de Marcos**, el amigo de E. que vendió el equipo al jugador. Lo tuvo años sin apagarlo, así que conoce el ritual de las 02:11, pero nunca supo qué buscaba el equipo («Cada noche buscará otra cosa. Yo nunca supe qué. A lo mejor tú sí.»).

- La nota avanza sola en 9 pasos según lo que hace el jugador: empezar la noche, abrir D:, encontrar el fragmento, abrirlo, encontrar el .CHK con la firma correcta, cortarlo, pegarlo, reparar, enviarlo al disquete y apagar.
- Avisa una vez si el jugador coge una copia con la firma falsa, si entra en una carpeta dañada o si se queda sin memoria.
- Si el fragmento se pierde, explica que mañana se volverá a buscar.
- El día siguiente deja una nota de despedida firmada «M.».
- Se puede quitar con «No necesito ayuda» y volver a abrir desde Sesión nocturna (botón «Nota»).

El texto está en `js/apps/guia.js`.
