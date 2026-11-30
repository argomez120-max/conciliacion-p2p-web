import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { DatosKyc, Venta } from '../models/venta.model';
import { limpiarFiltros } from './filtros';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/ventas`;

  listar(filtros: { desde?: string; hasta?: string; estado?: string; sinCliente?: string; q?: string }) {
    return this.http.get<Venta[]>(this.url, { params: limpiarFiltros(filtros) });
  }

  obtener(orderNumber: string) {
    return this.http.get<Venta>(`${this.url}/${orderNumber}`);
  }

  /** Tasa de compra de la venta; vacío = quitarla. */
  guardarTasaCompra(orderNumber: string, tasa: string) {
    return this.http.put<Venta>(`${this.url}/${orderNumber}/tasa-compra`, { tasa });
  }

  guardarKyc(orderNumber: string, datos: DatosKyc) {
    return this.http.put<Venta>(`${this.url}/${orderNumber}/kyc`, datos);
  }
}
