# Catodo-95 · Propuesta ARG: «Enfrente»

Documento de diseño. **Aprobado e implementado** con las decisiones del apartado 13. Reúne las propuestas 1 a 8 (la 9, el final secreto, queda fuera) y las une en una sola trama que corre en paralelo a la campaña.

Dónde está cada cosa en el código: `js/pistas.js` (registro de pistas, cadena, dudas y fechas), `js/cuaderno.js`, `js/telefono.js`, `js/morse.js`, `js/cintas.js` con `js/apps/reproductor.js`, `js/apps/navegador.js`, `js/apps/foro.js`, `js/exportar.js` (descargas y QR) y los objetos del cuarto en `js/escena.js` y `js/cuarto.js`.

---

## 0. Punto de partida

Lo que ya existe y en lo que se apoya todo:

- **La campaña**: 10 capítulos (de «lista del sábado» a «para ti») más noches libres. La historia es de E., Ada, el programa que sigue jugando y Marcos. El tono es contenido y **no sobrenatural**: *«yo no estoy. está lo que hice, en el orden en que lo hice»*.
- **El cuarto** (`ambiente.js`, `escena.js`, `cuarto.js`): luz según la hora, ventana con la calle, la **ventana de enfrente siempre encendida** y alguien que a veces se asoma, el reloj parado a las 02:11, el calendario de abril de 2007 y la nota de Marcos con un mensaje detrás.
- **La voz del personaje** (`voz.js`): comentarios en cinco tramos según el capítulo.
- **Herramientas del equipo**: el Reproductor (con espectro y textos escondidos en él), Cátodo Net con páginas guardadas, la consola, el Bloc de notas, el Visor de sucesos y la fecha y hora en el Panel de control.

Hueco narrativo que esta propuesta aprovecha: **nadie explica la luz de enfrente** ni por qué Marcos escribe en su nota *«Ahí no vive nadie»*.

---

## 1. Principios

1. **La campaña nunca depende del ARG.** Todo lo de este documento es opcional. Quien solo quiera jugar las noches puede terminar el juego sin ver nada de esto.
2. **Cada secreto tiene dos caminos.** Uno exigente (descubrirlo solo) y otro de rescate (una pista en el cuaderno después de varias noches sin encontrarlo). Nadie se queda bloqueado para siempre.
3. **Lo raro se queda en lo cotidiano.** Cintas, un teléfono, una lámpara, una web antigua. Sin monstruos ni sustos fáciles. Todo tiene una explicación posible.
4. **El cuarto es el tablero.** Las pistas se esconden en lo que el jugador ya puede tocar: la ventana, la bombilla, la mesa y el reloj.
5. **Nada sale del navegador sin que el jugador lo pida.** Las descargas son siempre un gesto explícito. No se recoge ningún dato.
6. **Accesible.** Todo lo que suena tiene transcripción en subtítulos. Con *reducir movimiento*, los destellos se cambian por versiones estáticas.

---

## 2. La trama: «Enfrente»

**Qué se descubre al final.** E. no se fue lejos. Cuando se mudó en 2007 alquiló el piso de enfrente. Desde allí, cada noche a las 02:11, mira cómo se enciende su antiguo equipo. No pudo apagarlo ni quedárselo cerca. Marcos lo sabía y lo calló: de ahí el *«Ahí no vive nadie»* de su nota.

- La luz de enfrente es E.
- La figura de la ventana es E.
- Quien aparece bajo la farola a partir del capítulo 3 es E., que se acerca.
- El morse, la llamada muda de las 02:11 y la última cinta, grabada desde la calle, son E. intentando decir algo sin atreverse a entrar.

**Por qué encaja.** Mantiene el tono no sobrenatural, explica lo que ya está en el cuarto y cierra a Marcos y a E. sin tocar el final de Ada, que sigue siendo el de la campaña.

**Cómo termina** (sin depender del final secreto, que queda fuera):
1. El jugador llama de madrugada al número de enfrente.
2. Suena un teléfono al otro lado de la calle. La luz parpadea. Alguien descuelga y no habla.
3. La ventana responde en morse: `GRACIAS`.
4. La noche siguiente, por primera vez desde 2007, la luz de enfrente está apagada.
5. Marcos deja un último mensaje en el contestador: *«E. me ha llamado. Dice que ya puede dormir.»*

*(Hay alternativas a esta revelación en la decisión D1.)*

---

## 3. El orden de las pistas

La cadena completa, con el capítulo a partir del cual puede aparecer cada paso. Ningún paso bloquea una noche de la campaña.

| # | Paso | Desde | Pieza | Lleva a |
| --- | --- | --- | --- | --- |
| 1 | Encontrar y ver **Cinta 01 · cumpleaños** | cap. 1 | Cintas | El dibujo del faro (fotograma oculto) |
| 2 | Ver el faro de la alfombrilla y relacionarlo | cap. 1 | Cuarto | Una entrada en el cuaderno: «el faro» |
| 3 | Aparece el **teléfono** con un mensaje de Marcos | cap. 2 | Teléfono | Marcos en directo; deja caer que conoció bien a E. |
| 4 | **Cinta 02 · el juego**: a cámara lenta, el reflejo es Marcos; en un fotograma oculto, su número en un pósit | cap. 3 | Cintas | Llamar a Marcos |
| 5 | La ventana de enfrente empieza a **parpadear en morse** (`412`) | cap. 4 | Ventana | Aparece `morse.txt` de E. en D: |
| 6 | **Cinta 03 · 11 de abril**: el equipo se enciende solo; enfrente la ventana estaba **apagada** | cap. 5 | Cintas | «La luz de enfrente no existía antes de 2007» |
| 7 | Cátodo Net: aparece una **cámara de la calle** con otra vista: se ve esta casa | cap. 5 | Cátodo Net | Se confirma que la luz es del piso de enfrente |
| 8 | Responder en morse con la **bombilla** (`HOLA`) | cap. 6 | Ventana + bombilla | Una llamada muda a las 02:11 |
| 9 | **Cinta 04 · sin etiqueta** (en RESTOS): grabada desde la calle. Al revés: *«la llave es el faro»*. Fotograma oculto: un número | cap. 7 | Cintas | La carpeta `D:\CINTAS` (contraseña `faro`) y el número de enfrente |
| 10 | **Cinta 05 · la última**: E. y Ada juegan juntos; termina en *este* cuarto, con la fecha de hoy | cap. 8 | Cintas | Cierre emocional de las cintas |
| 11 | Llamar **a las 02:11 durante una sesión** al número de enfrente | cap. 8 | Teléfono + ventana | Final de «Enfrente» |

Los pasos 1 a 4 se pueden hacer en cualquier orden. Los demás piden lo anterior, pero cada uno tiene su pista de rescate en el cuaderno.

---

## 4. Propuesta 1 · Las cintas de E.

**Qué es.** Capturas de vídeo de cintas de la cámara de E., pasadas al ordenador en 2007. Son archivos `.avi` que el **Reproductor** abre en un modo nuevo de vídeo.

### 4.1 El reproductor de cintas
- **Mandos**: `<<` rebobinar, `<` reproducir al revés, `II` pausa, `>` reproducir, `>>` avance rápido, `1/4` cámara lenta, `+1` avanzar un fotograma (en pausa), y una barra para ir a cualquier punto.
- **Imagen**: escenas de pixel art dibujadas por código (unos 160×120 píxeles) con efectos de VHS: línea de tracking, colores que se corren, ruido, temblor y rótulo de la cámara (`PLAY ►`, `REW`, fecha y hora).
- **Sonido**: siseo de cinta y pitidos sintetizados. Las voces van como **subtítulos incrustados**, igual que una transcripción.
- **Coste por la noche**: reproducir cuesta 1 minuto cada 10 segundos de cinta. Verla de día, en C:, es gratis.

### 4.2 Tres formas de esconder cosas
- **Fotograma oculto**: un solo fotograma (1/12 de segundo). Al reproducir pasa como un destello que no da tiempo a leer. Hay que pausar y avanzar de uno en uno.
- **Al revés**: hacia delante, un subtítulo es un galimatías (`[susurro] orag le se evall al`). Reproducido al revés, se lee (*«la llave es el faro»*).
- **Cámara lenta**: algo que solo se ve a `1/4` (una figura o un reflejo).

### 4.3 Las cinco cintas

| Cinta | Dónde | Rótulo | Qué se ve | Secreto |
| --- | --- | --- | --- | --- |
| **01 · cumpleaños** (24 s) | `D:\Copias\2005` | `SEP 02 2004` | Una tarta con 7 velas. Ada sopla. *«E.: ¿Has pedido un deseo?» «ADA: Sí, pero no se dice.»* La cámara enfoca la ventana: enfrente, todo apagado. | **Fotograma oculto**: un dibujo de Ada, un faro. **Al revés**: *«no grabes encima»*. |
| **02 · el juego** (26 s) | `D:\Copias\2006` | `MAR 14 2005` | El monitor con Desborde 0.5 y la mano pequeña de Ada en el ratón. *«E.: Ahora hay calor.» «ADA: Y malos.» «E.: Errores.» «ADA: Malos.»* Coloca un 69: *«vale más porque se lee igual al revés»*. | **Cámara lenta**: en el cristal del monitor se refleja quien graba, y es Marcos. **Fotograma oculto**: un pósit en el monitor con «MARCOS» y su número. |
| **03 · 11 de abril** (30 s) | `D:\Copias\2007`, junto a `copia.log` | `ABR 11 2007 02:10:44` | El cuarto a oscuras. A las 02:11:00 el monitor se enciende solo. *«E. (susurro): Ahí. Ya está.»* El rótulo de la cámara se queda en `02:11:00` aunque la cinta siga, como el reloj de la pared. | **Cámara lenta**: una silueta pequeña en la silla. **Fotograma oculto**: en la pantalla, «hola papá». Enfrente, apagado. |
| **04 · sin etiqueta** (20 s) | `D:\RESTOS` (oculta, contraseña `ada`) | `-- --- ----` | Casi todo nieve, porque grabaron encima. En los cortes se ve esta casa desde la calle, de noche, con la ventana del monitor iluminada. Alguien la grabó desde enfrente. | **Al revés**: *«la llave es el faro»*. **Fotograma oculto**: un papel con otro número de teléfono (el de enfrente). |
| **05 · la última** (34 s) | `D:\CINTAS` (oculta, contraseña `faro`) | `ABR 08 2007` | E. y Ada juegan juntos con la cámara en un trípode. *«ADA: Cuando yo no esté, juega tú.» «E.: ¿Y adónde vas a ir?» «ADA: A ningún sitio. Me quedo en el juego.»* Nieve. Después, **este cuarto, hoy**: el rótulo muestra la fecha y la hora reales del jugador y hay alguien sentado en la silla. | Sin secreto: es el cierre de las cintas. Al terminar, la voz dice una frase única y la cinta 05 aparece en la mesa del cuarto. |

### 4.4 Cómo se consiguen
- Las cintas aparecen en D: a partir de su capítulo, como el resto del relleno del disco. **Ocupan entre 380 y 620 KB**, así que en el disquete de 1,44 MB compiten con el fragmento de la noche. Es una decisión de juego.
- Al amanecer pasan a `C:\Rescate` como cualquier otro archivo, y desde ahí se pueden ver de día sin coste.
- Cada cinta descubierta guarda una marca en `Casa.datos.marcas.cintas`.

---

## 5. Propuesta 2 · La ventana de enfrente responde

- **El morse** (desde el capítulo 4). Durante la sesión, si la persiana está subida y la bombilla apagada, la luz de enfrente parpadea a veces un mensaje en morse, a ritmo lento y legible.
  - Primero `412`.
  - Después del paso 6 de la cadena, `HOLA`.
  - Al final, `GRACIAS`.
- **La tabla.** `morse.txt` (*«de cuando E. era radioaficionado»*) aparece en `D:\Documents and Settings\e\Mis documentos` desde el capítulo 4. El cuaderno copia la tabla en cuanto se lee.
- **Responder con la bombilla.** Encenderla y apagarla:
  - Encendida menos de 0,4 s: punto.
  - Encendida más tiempo: raya.
  - Apagada más de 1,2 s: fin de la letra.

  El juego descodifica lo que se teclea con la bombilla y lo apunta en el cuaderno, para que el jugador vea lo que ha «dicho».
- **Qué responde enfrente:**
  - `HOLA`: la luz se apaga y se enciende dos veces. A los pocos minutos de juego llega una **llamada muda** (propuesta 7).
  - `412`: responde `412`.
  - `ADA`: no responde. La luz se apaga el resto de la noche.
  - Cualquier otra cosa: nada.
- **La figura.** Igual que ahora, pero, una vez descubierta la verdad, ya no se esconde cuando la miras.

---

## 6. Propuesta 3 · Fechas y horas reales

Lo que hace que el ARG viva fuera de la partida. **Nunca es obligatorio**: son escenas extra o atajos, y todo tiene un camino sin fecha.

| Cuándo (en la vida real) | Qué pasa |
| --- | --- |
| **02:11**, con el juego abierto y sin sesión | Una vez por noche real: suena el teléfono. Si se contesta, es la llamada muda. |
| **11 de abril** | El 11 del calendario aparece rodeado otra vez, con tinta nueva. Esa noche, la voz tiene frases propias y la ventana de enfrente parpadea toda la noche. |
| **2 de septiembre** (el cumpleaños de Ada, según la cinta 01 y la sesión 001) | Una vela encendida en la mesa. La sesión de esa noche busca un archivo extra, `deseo.txt`, con lo que Ada no quiso decir. |
| **Luna llena** (ya se calcula su fase) | La figura aparece más a menudo y los mensajes en morse son más largos. |
| **Un año desde la primera partida** (`Casa.creado`) | Marcos deja un mensaje: *«¿Un año ya? Yo aguanté siete.»* |
| **Entre las 09:00 y las 13:00 de un día laborable** | El teléfono del colegio de `teléfonos.txt` (*«secretaría, de 9 a 13»*) contesta. Fuera de esa hora, no. |

**Cambiar la fecha del equipo** (opcional, decisión D2): el Panel de control permitiría cambiar la fecha del sistema fuera de la sesión. Poner `11/04/2007` provoca la escena del 11 de abril. La voz lo comenta (*«Hacer trampas con la fecha. Como E. con el reloj.»*) y el Visor de sucesos lo deja apuntado. Es un guiño a los ARG clásicos.

---

## 7. Propuesta 4 · El cuarto cambia entre noches

Cada capítulo deja algo distinto en el cuarto. El jugador aprende a fijarse, y la voz lo comenta la primera vez que toca la cosa nueva.

| Capítulo | Cambio | Qué dice al tocarlo |
| --- | --- | --- |
| 1 | La etiqueta del disquete negro ahora tiene texto: «412» | *«Ayer no tenía etiqueta.»* |
| 2 | **Aparece el teléfono** con contestador y el piloto parpadeando | *«Esto no estaba aquí. ¿O sí?»* |
| 3 | Un **dibujo de Ada** clavado junto a la nota: un faro | *«Un faro. El mismo de la alfombrilla.»* |
| 4 | Al calendario le falta una esquina, arrancada | *«Alguien ha arrancado un trozo. El del día 12.»* |
| 5 | Una **cinta VHS** sobre la mesa: «E. 2004-2007» | La cinta remite a las capturas de D:. |
| 6 | Un **marco de foto** boca abajo | Al levantarlo: Ada y E. bajo el árbol (la imagen *Recuerdo.bmp*, aunque aún no se haya rescatado). |
| 7 | La nota de Marcos tiene una línea nueva, con otra letra | *«No es su letra. Es la de E.»* |
| 8 | Una segunda taza, pequeña, de niña | *«Dos tazas.»* |
| final de «Enfrente» | La luz de enfrente apagada | *«Apagada. Por fin.»* |

**Cosas que se mueven solas** (decisión D6): durante la sesión, muy de vez en cuando, un objeto de la mesa aparece un poco desplazado cuando el jugador no lo está mirando. La voz lo dice una vez: *«Yo no he movido la taza.»* Sale gratis porque los objetos ya se pueden mover.

---

## 8. Propuesta 5 · Pruebas que salen del juego

Para que el jugador abra cosas **fuera** del navegador, como en un ARG de verdad.

- **«Copiar a mi ordenador»** en el menú contextual de los archivos rescatados en C:. Descarga un archivo real, generado al momento:
  - `nota de voz 03.wav`: un WAV de verdad. En el espectrograma de cualquier programa de audio se lee `VENTILADOR`, y más abajo una frase que **no** aparece en el espectro del juego: *«la luz es mía»*.
  - `Recuerdo.bmp`: un BMP de verdad. En los bits menos significativos lleva un texto de E. que se ve con cualquier herramienta de esteganografía o con un truco sencillo que explica `morse.txt` a partir del capítulo 9.
  - Los `.txt` rescatados, tal cual. `para ti.txt` lleva al final unas líneas en blanco hechas de espacios y tabuladores que forman un mensaje en binario.
  - **El cuaderno entero**, como `cuaderno.txt`, para que el jugador guarde sus notas.
- **Un QR en la Carta de ajuste.** Escaneado con el móvil da un texto: `CATODO 412 · ENFRENTE · 211`. Si se aprueba la web real (propuesta 6), es una dirección.
- **Nada entra en el juego desde fuera** salvo pegar texto, que ya funciona. Importar archivos complica el juego y abre problemas de seguridad sin aportar mucho.

---

## 9. Propuesta 6 · Cátodo Net

### 9.1 Dentro del juego (sin conexión real)
- **El foro crece.** El hilo *«equipo que se enciende solo»* gana respuestas nuevas según el capítulo:
  - `tecnico_77` vuelve en 2008.
  - Un usuario, `vecino_211`, escribe: *«En mi calle hay un piso con la luz encendida toda la noche desde hace un año.»*
  - En el capítulo 9 aparece un mensaje con **la fecha real del jugador**, de un tal `e_`: *«Gracias por no apagarlo.»*
- **La página de E.** El contador de visitas pasa a ser `000412 + noches jugadas`. Tiene un **libro de visitas** donde el jugador puede escribir una frase. La noche siguiente aparece una respuesta de `a.`, en minúsculas.
- **La cámara de tráfico.** Una página de webcam municipal, *«Calle del Faro, cámara 3»*, con una imagen que se refresca cada minuto de juego. Es la calle vista desde otro ángulo: se ve **esta** ventana con el brillo del monitor, la de enfrente y la farola. Desde el capítulo 3, la figura bajo la farola también sale en la cámara.
- **El tiempo.** El portal muestra la previsión real del juego (la lluvia de esa noche).

### 9.2 Una web real (opcional, decisión D4)
Una página estática fuera del juego, por ejemplo en Vercel, que ya tienes conectado. Imita el foro de 2007 y tiene **un mensaje que no está en el juego**: el último paso de rescate de la cadena para quien se atasque. No recoge datos, no tiene registro ni formularios.

---

## 10. Propuesta 7 · El teléfono y el contestador

Un teléfono fijo con contestador de cinta, en la mesa a la derecha, desde el capítulo 2.

- **Al tocarlo** se abre de cerca, como la nota: un teclado numérico, el botón del contestador y el piloto.
- **Los mensajes** se reproducen con pitidos y voz en subtítulos. Opcionalmente, con voz sintetizada del navegador (decisión D5).
- **Coste**: de noche, una llamada cuesta 3 minutos de juego.

**Mensajes que llegan solos** (uno nuevo como mucho por noche):

| Cuándo | Quién | Qué dice |
| --- | --- | --- |
| cap. 2 | Marcos | *«Soy Marcos. ¿Ya se ha encendido? No lo apagues. Ya te contaré.»* |
| cap. 4 | Marcos | *«Si ves una luz enfrente, no te preocupes. Es... es de alguien que conozco.»* |
| cap. 5 | Equivocado | Una señora que pregunta por E. *«Me dijeron que este era su número antes de mudarse.»* |
| tras la respuesta en morse | Nadie | 02:11. Silencio. Se oye de fondo la música de Desborde. |
| cap. 7 | Marcos | *«He visto que has encontrado las cintas. La segunda la grabé yo. Éramos amigos, ¿sabes?»* |
| final de «Enfrente» | Marcos | *«E. me ha llamado. Dice que ya puede dormir.»* |

**Números que se pueden marcar:**

| Número | Dónde se encuentra | Qué pasa |
| --- | --- | --- |
| Marcos | Fotograma oculto de la cinta 02 | Contesta en directo. Lo que dice depende del capítulo. Antes del capítulo 7 cambia de tema si se le pregunta por enfrente. |
| Colegio | `teléfonos.txt` | Solo contesta de 9 a 13 en la hora real. *«Ada... Sí. Nos acordamos de ella.»* |
| Información horaria | Se sabe sin pista (el clásico de la época) | Da la hora real. Durante la sesión dice siempre *«Son las dos y once minutos.»* |
| Enfrente | Fotograma oculto de la cinta 04 | Fuera de las 02:11 no lo coge nadie. Se ve la ventana de enfrente iluminarse con cada tono, sincronizado. **A las 02:11 de una sesión**, el final de la trama (apartado 2). |
| Cualquier otro | — | *«El número marcado no existe.»* |

---

## 11. Propuesta 8 · El cuaderno

Un cuaderno de espiral en la mesa, a la izquierda del teclado. Es **el centro del ARG**: junta las pistas para que nadie tenga que llevar notas en papel (aunque se puede).

- **«Lo que sé».** Una página que reescribe el personaje según el tramo de la historia, en su voz. Es un resumen y no destripa nada que no se haya visto.
- **Pistas.** Cada descubrimiento (fotograma oculto, mensaje al revés, morse, número, cambio del cuarto) queda apuntado con la noche y la fecha real. Se apunta solo, con la letra del personaje.
- **Transcripciones.** El morse de enfrente y el que ha mandado el jugador, los números de teléfono y las frases de las cintas.
- **Mis notas.** Un campo de texto libre para el jugador.
- **Pistas de rescate.** Si un paso de la cadena lleva **3 noches** disponible sin resolverse, el personaje escribe una duda que orienta (*«La cinta 01 dura 24 segundos. ¿Por qué al final hay un destello?»*). A las 6 noches, otra más clara.
- **Exportar** el cuaderno como `.txt` (propuesta 5).

---

## 12. Cambios técnicos

| Pieza | Archivos | Qué hace falta |
| --- | --- | --- |
| **Registro de pistas** (base de todo) | `js/pistas.js` (nuevo) | `Pistas.descubrir(id)`: guarda en `Casa.datos.marcas.pistas` con noche y fecha, avisa por `Bus`, escribe en el cuaderno y hace hablar a la voz. Cuenta las noches de cada paso para las pistas de rescate. |
| Cuaderno | `js/cuaderno.js` (nuevo), `escena.js`, `cuarto.js` | El objeto en la mesa y la vista de cerca (como la nota), con pestañas. |
| Cintas | `js/cintas.js` (nuevo: escenas y guion), `js/apps/reproductor.js` | Modo vídeo, mandos, efectos VHS y los tres tipos de secreto. Un tipo de archivo `video` con su icono. Cambios en el Explorador para abrirlo. |
| Aparición por capítulo | `js/nucleo/volumen.js`, `js/nucleo/campana.js` | Un campo `desde` (capítulo) en el relleno del disco y una carpeta especial `CINTAS` que aparece cuando toca. *Las pruebas del núcleo se amplían con esto.* |
| Morse | `js/ambiente.js`, `js/cuarto.js` | El parpadeo de enfrente según un mensaje, y la lectura de la bombilla con tiempos. |
| Cambios del cuarto | `js/escena.js` | Objetos nuevos (teléfono, cuaderno, dibujo, cinta, marco, vela, segunda taza) que dependen del capítulo. Desplazamientos ocasionales. |
| Fechas reales | `js/ambiente.js`, `js/apps/equipo.js` | Detectar las fechas y horas especiales. Opcional: cambiar la fecha del sistema. |
| Teléfono | `js/telefono.js` (nuevo) | Vista de cerca, teclado, contestador y llamadas con guion. Voz sintetizada opcional. |
| Cátodo Net | `js/apps/navegador.js`, `campana.js` | Páginas que dependen del capítulo, libro de visitas y cámara (que reutiliza el dibujo de la calle de `escena.js` con otro encuadre). |
| Archivos fuera | `js/exportar.js` (nuevo) | Generar WAV (con espectrograma), BMP (con bits ocultos) y TXT, y descargarlos. El QR, dibujado por código sin dependencias. |
| Web real | Fuera del repositorio o en `web/` | Solo si se aprueba D4. |

**Tamaño aproximado:** entre 2.000 y 2.500 líneas nuevas. Las cintas y el teléfono son lo más grande, por el guion y las escenas.

### Orden de trabajo (cada fase se puede jugar por sí sola)
1. **Registro de pistas y cuaderno.** Sin esto, lo demás se pierde.
2. **Cintas 01 a 03** y el modo vídeo del Reproductor.
3. **Teléfono y contestador**, con los mensajes de Marcos.
4. **Morse de la ventana** y **cambios del cuarto por capítulo**.
5. **Cintas 04 y 05**, la carpeta `CINTAS` y el **final de «Enfrente»**.
6. **Cátodo Net**: foro, libro de visitas y cámara.
7. **Fechas reales.**
8. **Archivos fuera del juego**, el QR y, si se aprueba, la web real.

---

## 13. Decisiones (aprobadas)

| | Decisión | Cómo ha quedado |
| --- | --- | --- |
| **D1** | Qué hay enfrente | **E. vive enfrente desde 2007.** |
| **D2** | Fechas reales | **Como extras.** Sin opción de cambiar la fecha del sistema. |
| **D3** | Archivos fuera del juego | **Todo**: WAV, BMP, TXT, el cuaderno y el QR. |
| **D4** | Web real | **Una página extra dentro del propio juego**: el foro en línea, con la misma estética que el foro guardado. Al conectar, la cámara se acerca hasta que solo se ven los bordes del monitor; al desconectar, vuelve a la vista normal. |
| **D5** | Voces | **Subtítulos con pitidos sintetizados.** |
| **D6** | Objetos que se mueven solos | **Muy de vez en cuando, para asustar**, solo durante la sesión y mientras se mira la pantalla. |
| **D7** | Morse con la bombilla | **Al principio solo se lee**; cuando enfrente dice HOLA, la bombilla sirve para contestar. |
| **D8** | Cuándo empieza «Enfrente» | **Desde el principio**, con pasos repartidos por toda la campaña. |

### Cómo se llega al foro (D4)
- El QR de la Carta de ajuste dice `Cátodo Net: foro, hilo 412`.
- En Cátodo Net, la barra de direcciones se puede pinchar para escribir. Cualquier dirección con «foro» (o «hilo») y «412» conecta: suena el módem, la cámara se acerca y se abre el foro.
- El cuaderno da la dirección como duda si el jugador tarda (desde el capítulo 5).
- Hilos: el 412 (otros jugadores dejan pistas que aparecen según el capítulo, y el jugador puede responder; a la noche siguiente contesta `a.`), el de 2007 con respuestas nuevas, «Vendo monitor CRT» y «Desborde».
