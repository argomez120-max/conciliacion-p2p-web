export interface ErrorFila {
  filaExcel: number;
  mensaje: string;
}

export interface ResultadoImportacion {
  loteId: number;
  tipo: 'VENTAS' | 'COMPRAS';
  archivo: string;
  hoja: string;
  archivoRepetido: boolean;
  filasLeidas: number;
  insertadas: number;
  actualizadas: number;
  sinCambios: number;
  conError: number;
  errores: ErrorFila[];
  advertencias: string[];
}

export interface Lote {
  id: number;
  tipo: 'VENTAS' | 'COMPRAS';
  nombre_archivo: string;
  hoja: string;
  filas_leidas: number;
  insertadas: number;
  actualizadas: number;
  sin_cambios: number;
  con_error: number;
  usuario: string | null;
  creado_en: string;
}
