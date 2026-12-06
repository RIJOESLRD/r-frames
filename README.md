# IR Frames

Sitio web de **IR Frames** — fotografía deportiva de fútbol base (República Dominicana). Isaac Rijo Frames.

Sitio estático (HTML + CSS + JS), sin dependencias. Listo para GitHub Pages.

## Editar contenido
Todo lo que cambia a menudo está al inicio de `app.js`, en `CONFIG`:
- `whatsapp`: número que recibe las reservas.
- `packages`: precio regular (`price`) y precio con código (`offer`), en RD$.
- `offerCode`: el código de oferta (hoy `LIGADELESTE`).
- `deliveryTime`, `advance`, `refundPolicy`: textos de las preguntas frecuentes.
- `photos`: fotos de la galería (archivos en `img/`).

## Ver en local
```bash
python3 -m http.server 8000
```
y abre http://localhost:8000

## Archivos
- `index.html` — estructura de la página
- `styles.css` — diseño
- `app.js` — paquetes, galería, preguntas y reservas por WhatsApp
- `logo.svg`, `favicon.svg` — marca
