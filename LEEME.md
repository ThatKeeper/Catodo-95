# Cátodo 95

Base del videojuego: un monitor CRT con un escritorio pixel art dentro.
Para verlo, abre `index.html` con doble clic. No hay que instalar nada.

## Dónde está cada cosa

| Archivo | Qué contiene |
| --- | --- |
| `js/apps/juego.js` | **Tu juego.** Cambia el objeto `Juego`; las instrucciones están al principio del archivo |
| `js/apps/equipo.js` | Este equipo: los ajustes |
| `js/apps/explorador.js` | Explorador de archivos |
| `js/apps/bloc.js`, `visor.js` | Bloc de notas y visor de imágenes |
| `js/sistema.js` | Escritorio, ventanas, barra de tareas, menús y arranque |
| `js/ui.js` | Botones, casillas, deslizadores y los dos temas |
| `js/crt.js` | Filtro CRT y marco del monitor (WebGL) |
| `js/escena.js` | Habitación y botones del monitor |
| `js/config.js` | Ajustes por defecto y estilos del filtro |
| `js/iconos.js`, `fuente.js`, `fondos.js` | Iconos, letra y fondos, dibujados por código |
| `js/archivos.js` | Disco virtual (se guarda en el navegador) |

## Añadir un icono al escritorio

1. Crea `js/apps/miapp.js` con `Apps.miapp = { titulo, icono, w, h, dibujar(v, x, y, w, h) { ... } }`.
2. Enlázalo en `index.html` junto a los demás programas.
3. Añádelo a la lista `ESCRITORIO`, al principio de `js/sistema.js`.

## Teclas

- Explorador: `Enter` abre, `F2` cambia el nombre, `Supr` borra, `Retroceso` sube un nivel.
- Doble clic en la barra de título: maximizar.
