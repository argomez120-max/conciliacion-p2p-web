import { DocumentoResumen } from './documento.model';

export interface ClienteResumen {
  id: number;
  dpi: string;
  nombre_completo: string;
  tipo_dpi: string;
  pais_emisor?: string | null;
  nacionalidad: string | null;
  fecha_vencimiento: string | null;
  nivel_riesgo: 'BAJO' | 'MEDIO' | 'ALTO' | null;
  verificado_listas: number;
  creado_en: string;
}

export interface Cliente extends ClienteResumen {
  fecha_nacimiento: string | null;
  sexo: 'M' | 'F' | null;
  pais_nacimiento: string | null;
  lugar_nacimiento: string | null;
  vecindad: string | null;
  estado_civil: string | null;
  numero_serie_dpi: string | null;
  fecha_emision: string | null;
  mrz: string | null;
  nit: string | null;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  actividad_economica: string | null;
  lugar_trabajo: string | null;
  origen_fondos: string | null;
  proposito_relacion: string | null;
  perfil_mensual_gtq: number | null;
  es_pep: number | null;
  vinculado_pep: number | null;
  fecha_verificacion: string | null;
  observaciones: string | null;
  edad: number | null;
  estado_dpi: 'VIGENTE' | 'POR VENCER' | 'VENCIDO' | 'SIN DATO';
  faltantes: string[];
  porcentaje_completo: number;
  mes_actual: { operaciones: number; total_gtq: number; total_usd: number; mayor_gtq: number; pct_perfil: number | null };
}

export interface CuentaCliente {
  id: number;
  banco: string;
  numero: string;
  tipo: string | null;
  titular: string | null;
}

export interface Expediente extends Cliente {
  ventas: { order_number: string; fecha_hora: string; estado: string; monto_gtq: number; monto_cripto: number; precio: number; banco_origen: string | null; cuenta_origen: string | null; no_comprobante: string | null }[];
  compras: { transaction_id: string; fecha_hora: string; estado: string; monto_envio: number; monto_recibe: number; no_autorizacion: string | null; banco_destino: string | null; cuenta_destino: string | null }[];
  cuentas: CuentaCliente[];
  documentos: DocumentoResumen[];
}

/** Lo que se manda al crear/editar (camelCase, como pide la API). */
export interface ClienteFormulario {
  dpi?: string;
  nombreCompleto?: string;
  tipoDpi?: string;
  fechaNacimiento?: string;
  sexo?: string;
  nacionalidad?: string;
  paisNacimiento?: string;
  lugarNacimiento?: string;
  vecindad?: string;
  estadoCivil?: string;
  numeroSerieDpi?: string;
  fechaEmision?: string;
  fechaVencimiento?: string;
  nit?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  actividadEconomica?: string;
  lugarTrabajo?: string;
  origenFondos?: string;
  propositoRelacion?: string;
  perfilMensualGtq?: number | null;
  esPep?: boolean | null;
  vinculadoPep?: boolean | null;
  verificadoListas?: boolean;
  fechaVerificacion?: string;
  observaciones?: string;
}
