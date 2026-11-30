# Invitación digital · Mis XV Juanita

**Link para los invitados: https://xv-de-juanita.netlify.app**

Página interactiva para el celular, en un solo archivo: `dist/index.html` (fotos y música van adentro).
`XV-Juanita-video.mp4` es la grabación de la invitación funcionando (810×1440, con música).

## Qué tiene
- Arranca directo con la foto de portada, que pasa de desenfocada a nítida. La música suena sola si el celular lo permite; si no, arranca con el primer toque (el botón late y dice "Tocá para música") (reggaetón original, con botón para pausar).
- Portada con brillitos, cuenta regresiva al 20/12/2026 21:00 hs.
- Cuándo (botón **Agendar** para Google Calendar y **.ics** para iPhone), dónde (**Cómo llegar** abre Google Maps) y dress code con los colores prohibidos.
- **Antes & ahora**: una línea que se desliza entre la foto de chiquita y la de hoy.
- Polaroid que se da vuelta, galería deslizable.
- **Pase con raspadita**: se rasca con el dedo y aparece el nombre del invitado y sus lugares.
- Regalo (urna en el salón; si se cargan datos de transferencia aparece "Ver datos").
- **Confirmación**: el formulario arma el mensaje y abre WhatsApp al 11 6928-8589.

## Nombre de cada invitado en el pase
Se manda **el mismo link a todos**. Cada invitado escribe su nombre en el pase (o en la confirmación) y le aparece en los dos lados. Su celular lo recuerda si vuelve a abrir la invitación.

Opcional: `dist/generador.html` arma links que ya traen el nombre y los lugares (`?n=Familia%20G%C3%B3mez&l=4`); con esos links no se le pide el nombre.

## Cómo cambiar datos
Todo se edita en `src/index.html`, en el bloque `CONFIG` del principio del `<script>` (dirección, colores, WhatsApp, datos de transferencia). Después:

```bash
python3 tools/build.py                                    # arma dist/index.html
node tools/grabar.js dist/index.html /tmp/cuadros         # (opcional) graba los cuadros del video
```

**Publicar cambios** (queda en el mismo link, https://xv-de-juanita.netlify.app):

```bash
python3 tools/build.py && node tools/portada.js && python3 tools/publicar.py
```

`tools/musica_movida.py reggaeton|pop` genera la música movida (la que va en `src/musica.mp3` es la de reggaetón) y `tools/musica_vals.py` el vals. En `opciones-musica/` están las tres para escuchar. Para usar otra canción, reemplazá ese archivo por el MP3 que quieras y volvé a armar.
