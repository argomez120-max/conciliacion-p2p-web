export interface Cuenta {
  id: number;
  nombre: string;
  moneda: 'GTQ' | 'USDT';
}

export interface SaldoAnotado {
  cuenta: string;
  moneda: 'GTQ' | 'USDT';
  saldo: number | null;
  hora: string;
}

export interface SaldosDelDia {
  fecha: string;
  anotados: SaldoAnotado[];
  faltan: string[];
  total_gtq: number;
}

export interface ResultadoSaldos {
  guardados: number;
  fechas: string[];
  errores: { filaExcel: number; mensaje: string }[];
}

export interface SaldoHistorial {
  fecha: string;
  total_gtq: number;
}
