# Invitación digital · Mis XV Juanita

Página interactiva para el celular, en un solo archivo: `dist/index.html` (fotos y música van adentro).
`XV-Juanita-video.mp4` es la grabación de la invitación funcionando (810×1440, con música).

## Qué tiene
- Sobre con sello de lacre: se toca, se rompe el sello, sale la tarjeta y se funde con la foto. Arranca la música (reggaetón original, con botón para pausar).
- Portada con brillitos, cuenta regresiva al 20/12/2026 21:00 hs.
- Cuándo (botón **Agendar** para Google Calendar y **.ics** para iPhone), dónde (**Cómo llegar** abre Google Maps) y dress code con los colores prohibidos.
- **Antes & ahora**: una línea que se desliza entre la foto de chiquita y la de hoy.
- Polaroid que se da vuelta, galería deslizable.
- **Pase con raspadita**: se rasca con el dedo y aparece el nombre del invitado y sus lugares.
- Regalo (urna en el salón; si se cargan datos de transferencia aparece "Ver datos").
- **Confirmación**: el formulario arma el mensaje y abre WhatsApp al 11 6928-8589.

## Nombre de cada invitado en el pase
Hay dos formas, y se pueden combinar:

1. **Link general (sin lista):** se manda el mismo link a todos. Al llegar al pase, cada invitado escribe su nombre, le aparece en el pase y ya queda cargado en la confirmación.
2. **Links con nombre y lugares:** se abre `dist/generador.html`, se pega la lista (desde Excel o escrita: `nombre, lugares, celular`) y arma un link por invitado, con botón de WhatsApp y mensaje listo. También descarga la planilla con todos los links.
   El link queda así: `https://tu-sitio/?n=Familia%20G%C3%B3mez&l=4`.

## Cómo cambiar datos
Todo se edita en `src/index.html`, en el bloque `CONFIG` del principio del `<script>` (dirección, colores, WhatsApp, datos de transferencia). Después:

```bash
python3 tools/build.py                                    # arma dist/index.html
node tools/grabar.js dist/index.html /tmp/cuadros         # (opcional) graba los cuadros del video
```

`tools/musica_movida.py reggaeton|pop` genera la música movida (la que va en `src/musica.mp3` es la de reggaetón) y `tools/musica_vals.py` el vals. En `opciones-musica/` están las tres para escuchar. Para usar otra canción, reemplazá ese archivo por el MP3 que quieras y volvé a armar.
