import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Alertas, Ganancias, IngresosEgresos, PorAplicar, Poliza, ReporteDiario } from '../models/reporte.model';
import { limpiarFiltros } from './filtros';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/reportes`;

  /** Saldo por aplicar: USDC comprados − USDT vendidos desde la fecha de control. */
  porAplicar(hasta?: string) {
    return this.http.get<PorAplicar>(`${this.url}/por-aplicar`, { params: limpiarFiltros({ hasta }) });
  }

  diario(fecha: string) {
    return this.http.get<ReporteDiario>(`${this.url}/diario`, { params: { fecha } });
  }

  poliza(fecha: string) {
    return this.http.get<Poliza>(`${this.url}/poliza`, { params: { fecha } });
  }

  ingresosEgresos(mes: string) {
    return this.http.get<IngresosEgresos>(`${this.url}/ingresos-egresos`, { params: { mes } });
  }

  ganancias(desde: string, hasta: string) {
    return this.http.get<Ganancias>(`${this.url}/ganancias`, { params: { desde, hasta } });
  }

  alertas(desde?: string, hasta?: string) {
    return this.http.get<Alertas>(`${this.url}/alertas`, { params: limpiarFiltros({ desde, hasta }) });
  }
}
