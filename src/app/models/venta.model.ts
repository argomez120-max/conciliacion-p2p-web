import { DocumentoResumen } from './documento.model';

export interface Venta {
  id: number;
  order_number: string;
  lado: 'SELL' | 'BUY';
  estado: string;
  activo: string;
  precio: number;
  monto_gtq: number;
  monto_cripto: number;
  contraparte: string | null;
  fecha_hora: string;
  cliente_id: number | null;
  banco_origen: string | null;
  cuenta_origen: string | null;
  tipo_cuenta: 'MONETARIA' | 'AHORRO' | null;
  banco_propio: string | null;
  no_comprobante: string | null;
  costo_gtq: number | null;
  /** La tasa de compra que escribiste (igual a tasa_compra_manual). */
  precio_compra: number | null;
  /** Tasa de compra que escribes tú. Sin ella, costo y ganancia quedan vacíos. */
  tasa_compra_manual: number | null;
  comision_cripto: number | null;
  ganancia_gtq: number | null;
  dpi: string | null;
  cliente_nombre: string | null;
  cliente_riesgo: string | null;
  cliente_nit?: string | null;
  /** GUATEMALTECO, EXTRANJERO_DOMICILIADO o PASAPORTE */
  cliente_tipo_doc?: string | null;
  factura_serie: string | null;
  factura_numero: string | null;
  factura_estado: string | null;
  factura_documento_id?: number | null;
  factura_autorizacion?: string | null;
  documentos?: DocumentoResumen[];
}

export interface DatosKyc {
  dpi?: string;
  bancoOrigen?: string;
  cuentaOrigen?: string;
  tipoCuenta?: string;
  bancoPropio?: string;
  noComprobante?: string;
}
