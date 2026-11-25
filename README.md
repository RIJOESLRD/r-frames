# R-Frames

Sitio web de **R-Frames** — fotografía deportiva para la Liga del Este (República Dominicana).

Sitio estático (HTML + CSS + JS), sin dependencias. Listo para GitHub Pages.

## Editar contenido
Todo lo que cambia a menudo está al inicio de `app.js`, en `CONFIG`:
- `whatsapp`: número que recibe las reservas.
- `team.price` y `packages`: precios (RD$).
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
