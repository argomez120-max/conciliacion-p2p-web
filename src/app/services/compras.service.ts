import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Compra, OrigenFondos, ResultadoComprobantes } from '../models/compra.model';
import { limpiarFiltros } from './filtros';

/** Lo que se puede corregir de una compra (la nota separada) y el DPI del vendedor. */
export interface DatosCompra {
  dpi?: string;
  noAutorizacion?: string;
  bancoOrigen?: string;
  bancoDestino?: string;
  tipoCuentaDestino?: string;
  cuentaDestino?: string;
  beneficiario?: string;
}

@Injectable({ providedIn: 'root' })
export class ComprasService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/compras`;

  listar(filtros: { desde?: string; hasta?: string; clase?: string; soloCompletadas?: string; q?: string }) {
    return this.http.get<Compra[]>(this.url, { params: limpiarFiltros(filtros) });
  }

  obtener(transactionId: string) {
    return this.http.get<Compra>(`${this.url}/${transactionId}`);
  }

  /** Comprobantes de tu pago para UNA compra. */
  subirComprobantes(transactionId: string, archivos: File[], leer: boolean) {
    const fd = new FormData();
    archivos.forEach((a) => fd.append('archivos', a));
    fd.append('ocr', String(leer));
    return this.http.post<ResultadoComprobantes>(`${this.url}/${transactionId}/comprobantes`, fd);
  }

  /** Varios comprobantes: cada archivo se llama <ID de transacción>.jpg o <autorización>.jpg */
  subirComprobantesLote(archivos: File[], leer: boolean) {
    const fd = new FormData();
    archivos.forEach((a) => fd.append('archivos', a));
    fd.append('ocr', String(leer));
    return this.http.post<ResultadoComprobantes>(`${this.url}/comprobantes`, fd);
  }

  origenFondos(transactionId: string) {
    return this.http.get<OrigenFondos>(`${this.url}/${transactionId}/origen-fondos`);
  }

  actualizar(transactionId: string, datos: DatosCompra) {
    return this.http.put<Compra>(`${this.url}/${transactionId}`, datos);
  }
}
