export type TipoDocumento = 'DPI_FRENTE' | 'DPI_REVERSO' | 'COMPROBANTE' | 'FACTURA' | 'OTRO';

export interface DocumentoResumen {
  id: number;
  tipo: TipoDocumento;
  order_number?: string | null;
  dpi?: string | null;
  nombre_completo?: string | null;
  nombre_original: string;
  ocr_estado: 'PENDIENTE' | 'PROCESADO' | 'REVISADO' | 'ERROR';
  creado_en: string;
}

export interface Validacion {
  nivel: 'OK' | 'ALERTA';
  mensaje: string;
}

export interface Documento extends DocumentoResumen {
  cliente_id: number | null;
  mime: string;
  tamano_bytes: number;
  ocr_texto: string | null;
  ocr_campos: { campos?: Record<string, unknown>; validaciones?: Validacion[]; modelo?: string; revision?: { fecha: string; observacion: string | null } } | null;
  aviso?: string;
}

export interface ResultadoLoteDocumentos {
  total: number;
  correctos: number;
  conError: number;
  resultados: { archivo: string; ok: boolean; documento?: Documento; error?: string }[];
}
