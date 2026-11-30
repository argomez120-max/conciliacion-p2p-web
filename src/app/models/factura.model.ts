export interface FacturaPendiente {
  id: number;
  order_number: string;
  fecha_hora: string;
  monto_gtq: number;
  monto_cripto: number;
  precio: number;
  ganancia_gtq: number | null;
  dpi: string | null;
  nombre_completo: string | null;
  nit: string | null;
  monto_a_facturar: number;
  iva: number;
  nit_receptor: string;
  nombre_archivo: string;
}

export interface Factura {
  id: number;
  venta_id: number;
  order_number: string;
  serie: string | null;
  numero_dte: string | null;
  autorizacion: string | null;
  fecha_emision: string | null;
  nit_receptor: string | null;
  monto_total: number;
  monto_iva: number;
  estado: 'PENDIENTE' | 'EMITIDA' | 'ANULADA';
  fecha_hora?: string;
  dpi?: string | null;
  nombre_completo?: string | null;
}

export interface DatosFactura {
  serie: string;
  numeroDte: string;
  autorizacion?: string;
  fechaEmision?: string;
  nitReceptor?: string;
  montoTotal?: number;
  montoIva?: number;
}
