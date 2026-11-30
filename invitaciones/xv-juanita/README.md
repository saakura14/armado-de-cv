# Invitación digital · Mis XV Juanita

Página interactiva para el celular, en un solo archivo: `dist/index.html` (fotos y música van adentro).
`XV-Juanita-video.mp4` es la grabación de la invitación funcionando (810×1440, con música).

## Qué tiene
- Sobre con sello de lacre: se toca, se abre y arranca la música (cajita musical original, con botón para pausar).
- Portada con brillitos, cuenta regresiva al 20/12/2026 21:00 hs.
- Cuándo (botón **Agendar** para Google Calendar y **.ics** para iPhone), dónde (**Cómo llegar** abre Google Maps) y dress code con los colores prohibidos.
- **Antes & ahora**: una línea que se desliza entre la foto de chiquita y la de hoy.
- Polaroid que se da vuelta, galería deslizable.
- **Pase con raspadita**: se rasca con el dedo y aparece el nombre del invitado y sus lugares.
- Regalo (urna en el salón; si se cargan datos de transferencia aparece "Ver datos").
- **Confirmación**: el formulario arma el mensaje y abre WhatsApp al 11 6928-8589.

## Links personalizados por invitado
Agregá al final del link `?n=NOMBRE&l=LUGARES`, por ejemplo:

```
https://tu-sitio/index.html?n=Familia%20G%C3%B3mez&l=4
```

Sin esos datos el pase dice "¡Sí, vos! · Tenés un lugar reservado en mi noche".

## Cómo cambiar datos
Todo se edita en `src/index.html`, en el bloque `CONFIG` del principio del `<script>` (dirección, colores, WhatsApp, datos de transferencia). Después:

```bash
python3 tools/build.py                                    # arma dist/index.html
node tools/grabar.js dist/index.html /tmp/cuadros         # (opcional) graba los cuadros del video
```

`tools/musica.py` genera la música (`src/musica.mp3`).
