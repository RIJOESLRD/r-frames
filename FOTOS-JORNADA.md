# Fotos de la jornada — cómo funciona

En la página, el botón **«Ver fotos de la jornada»** pide nombre, correo, WhatsApp y equipo.
Esos datos se guardan en una hoja de Google Sheets y luego aparece el botón para abrir la carpeta de Google Drive.
Quien ya dejó sus datos en ese teléfono o computadora entra directo la próxima vez.

## Configuración (una sola vez)

### 1. La carpeta de Drive
1. Crea una carpeta en Google Drive, por ejemplo «R-Frames · Fotos de la jornada».
2. Clic derecho → **Compartir** → en «Acceso general» elige **Cualquier persona con el enlace** → **Lector**.
3. Copia el enlace.

### 2. La hoja de contactos
1. Entra a **sheets.new** con la cuenta de Google de R-Frames. Ponle nombre, por ejemplo «R-Frames · Contactos».
2. Menú **Extensiones → Apps Script**.
3. Borra lo que aparece y pega todo el contenido de `apps-script/Codigo.gs`. Guarda (icono de disquete).
4. Arriba a la derecha: **Implementar → Nueva implementación**.
5. En el engranaje elige **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
6. **Implementar** → autoriza con tu cuenta (si dice «Google no verificó esta app», pulsa *Configuración avanzada → Ir a … (no seguro)*; es tu propio código).
7. Copia la **URL de la aplicación web** (termina en `/exec`).

### 3. Pegar los dos enlaces
Al inicio de `app.js`, en `CONFIG.jornada`:
```js
driveUrl: "ENLACE DE LA CARPETA DE DRIVE",
sheetUrl: "URL QUE TERMINA EN /exec",
```
(O pásaselos a Claude y los pone él.)

## Cada semana
1. Sube las fotos nuevas a la **misma carpeta** de Drive (puedes borrar o mover las anteriores a una subcarpeta).
2. Cambia el texto `detalle` en `CONFIG.jornada`, por ejemplo `"Liga del Este · Jornada 9 · 29 de noviembre."` (opcional).
3. Sube el cambio a GitHub.

## Importante
- Es un filtro sencillo: quien tenga el enlace de la carpeta puede compartirlo. No uses esa carpeta para fotos privadas.
- Los datos solo se guardan en tu hoja de Google; la página no los guarda en ningún otro lugar.
