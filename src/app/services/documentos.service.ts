import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Documento, DocumentoResumen, ResultadoLoteDocumentos } from '../models/documento.model';
import { limpiarFiltros } from './filtros';

@Injectable({ providedIn: 'root' })
export class DocumentosService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/documentos`;

  /** Sube varias fotos; con leer=true Claude las lee (OCR). */
  subirVarios(archivos: File[], leer: boolean) {
    const fd = new FormData();
    archivos.forEach((a) => fd.append('archivos', a));
    fd.append('ocr', String(leer));
    return this.http.post<ResultadoLoteDocumentos>(`${this.url}/lote`, fd);
  }

  /** Sube un solo archivo indicando tipo y orden (ej. la factura PDF desde el modal de la venta). */
  subirUno(archivo: File, datos: { tipo: string; orderNumber: string; ocr: boolean }) {
    const fd = new FormData();
    fd.append('archivo', archivo);
    fd.append('tipo', datos.tipo);
    fd.append('orderNumber', datos.orderNumber);
    fd.append('ocr', String(datos.ocr));
    return this.http.post<Documento>(this.url, fd);
  }

  listar(filtros: { orderNumber?: string; dpi?: string; tipo?: string; ocrEstado?: string }) {
    return this.http.get<DocumentoResumen[]>(this.url, { params: limpiarFiltros(filtros) });
  }

  obtener(id: number) {
    return this.http.get<Documento>(`${this.url}/${id}`);
  }

  leerConOcr(id: number) {
    return this.http.post<Documento>(`${this.url}/${id}/ocr`, {});
  }

  marcarRevisado(id: number, observacion: string) {
    return this.http.put<Documento>(`${this.url}/${id}/revisado`, { observacion });
  }

  urlArchivo(id: number) {
    return `${this.url}/${id}/archivo`;
  }
}
