export interface Compra {
  id: number;
  transaction_id: string;
  tipo: string;
  estado: string;
  clase: 'COMPRA' | 'TRASLADO' | 'OTRA';
  fecha_hora: string;
  /** Cuándo se completó en la plataforma (UTC): el vendedor confirmó de recibido. */
  actualizado_utc?: string | null;
  monto_envio: number | null;
  moneda_envio: string | null;
  monto_recibe: number | null;
  moneda_recibe: string | null;
  peer: string | null;
  metodo_pago: string | null;
  nota: string | null;
  // La nota separada: "autorización-banco | enviado a banco tipo cuenta | beneficiario"
  no_autorizacion: string | null;
  banco_origen: string | null;
  banco_destino: string | null;
  tipo_cuenta_destino: 'MONETARIA' | 'AHORRO' | null;
  cuenta_destino: string | null;
  beneficiario: string | null;
  nota_extra: string | null;
  nota_editada: number;
  costo_unitario: number | null;
  vendedor_dpi: string | null;
  vendedor_nombre: string | null;
  cuenta_origen?: string | null;
  titular_origen?: string | null;
  /** Cuántos comprobantes de tu pago hay, y cuántos con alertas */
  comprobantes?: number;
  comprobantes_con_alerta?: number;
  documentos?: DocumentoCompra[];
}

export interface DocumentoCompra {
  id: number;
  tipo: string;
  nombre_original: string;
  mime: string;
  ocr_estado: 'PENDIENTE' | 'PROCESADO' | 'REVISADO' | 'ERROR';
  ocr_campos: { campos?: Record<string, unknown>; validaciones?: { nivel: 'OK' | 'ALERTA'; mensaje: string }[] } | string | null;
  creado_en: string;
}

export interface ResultadoComprobantes {
  total?: number;
  correctos?: number;
  compra?: Compra;
  resultados: { archivo: string; ok: boolean; transaction_id?: string; error?: string; documento?: { aviso?: string; ocr_estado: string; ocr_texto?: string | null; ocr_campos?: { validaciones?: { nivel: 'OK' | 'ALERTA'; mensaje: string }[] } } }[];
}

/** Datos del formato de origen de fondos. */
export interface OrigenFondos {
  titular: { nombre: string; dpi: string; nit: string; nombre_comercial: string; direccion: string; actividad: string };
  origen_fondos: string;
  compra: Compra;
  comprobantes: { id: number; mime: string; nombre: string; ocr_estado: string; campos: Record<string, any> | null; validaciones: { nivel: string; mensaje: string }[] }[];
}
