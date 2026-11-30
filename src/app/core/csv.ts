/**
 * Descarga una tabla como CSV que Excel abre bien (separador ; y acentos correctos).
 * columnas: [encabezado, función que saca el valor de cada fila]
 */
export function descargarCsv<T>(nombreArchivo: string, filas: T[], columnas: [string, (f: T) => unknown][]) {
  const celda = (v: unknown) => {
    if (v === null || v === undefined) return '';
    const s = typeof v === 'number' ? String(v) : String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lineas = [
    columnas.map(([h]) => celda(h)).join(';'),
    ...filas.map((f) => columnas.map(([, get]) => celda(get(f))).join(';')),
  ];
  const blob = new Blob(['﻿' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(a.href);
}
