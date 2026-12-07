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

## Imagen al compartir el link (WhatsApp, Facebook)

- La portada es `img/og-cover.jpg` (1200×630). Su diseño editable está en `design/portada-compartir.html`.
- Las etiquetas `og:` de `index.html` y `politicas.html` usan la dirección completa `https://irframes.com/`.

## Dominio

- `irframes.com` (GoDaddy). El archivo `CNAME` lo conecta con GitHub Pages.
- DNS en GoDaddy: 4 registros A `@` → 185.199.108.153, .109.153, .110.153, .111.153, y CNAME `www` → `rijoeslrd.github.io`.
