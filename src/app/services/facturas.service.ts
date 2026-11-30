import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { DatosFactura, Factura, FacturaPendiente } from '../models/factura.model';
import { limpiarFiltros } from './filtros';

@Injectable({ providedIn: 'root' })
export class FacturasService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/facturas`;

  pendientes(fecha?: string) {
    return this.http.get<FacturaPendiente[]>(`${this.url}/pendientes`, { params: limpiarFiltros({ fecha }) });
  }

  emitidas(desde?: string, hasta?: string) {
    return this.http.get<Factura[]>(this.url, { params: limpiarFiltros({ desde, hasta }) });
  }

  registrar(orderNumber: string, datos: DatosFactura) {
    return this.http.put<Factura>(`${this.url}/${orderNumber}`, datos);
  }

  anular(orderNumber: string) {
    return this.http.post<Factura>(`${this.url}/${orderNumber}/anular`, {});
  }
}
