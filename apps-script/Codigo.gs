/**
 * IR Frames — guarda en esta hoja los contactos de quienes piden ver las fotos de la jornada.
 * Pega este código en Extensiones > Apps Script de tu Google Sheet y publícalo como
 * "Aplicación web" (ver FOTOS-JORNADA.md).
 */
const HOJA = 'Contactos';
const COLUMNAS = ['Fecha', 'Nombre', 'Correo', 'WhatsApp', 'Equipo / academia', 'Jornada', 'Página'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = ss.getSheetByName(HOJA) || ss.insertSheet(HOJA);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(COLUMNAS);
      hoja.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold');
      hoja.setFrozenRows(1);
    }
    const p = (e && e.parameter) || {};
    const limpiar = v => String(v || '').slice(0, 200).replace(/^[=+\-@]/, "'$&");
    hoja.appendRow([
      new Date(),
      limpiar(p.nombre),
      limpiar(p.correo),
      limpiar(p.wa),
      limpiar(p.equipo),
      limpiar(p.jornada),
      limpiar(p.pagina)
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('IR Frames: registro de contactos activo.');
}
