import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Cuenta, ResultadoSaldos, SaldoHistorial, SaldosDelDia } from '../models/saldo.model';

@Injectable({ providedIn: 'root' })
export class SaldosService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/saldos`;

  cuentas() {
    return this.http.get<Cuenta[]>(`${this.url}/cuentas`);
  }

  crearCuenta(nombre: string) {
    return this.http.post<Cuenta[]>(`${this.url}/cuentas`, { nombre });
  }

  /** Anota el saldo de una cuenta. La fecha la pone el backend (hoy). */
  anotar(cuenta: string, saldo: string) {
    return this.http.post<SaldosDelDia>(this.url, { cuenta, saldo });
  }

  borrar(fecha: string, cuenta: string) {
    return this.http.delete<SaldosDelDia>(this.url, { params: { fecha, cuenta } });
  }

  delDia(fecha: string) {
    return this.http.get<SaldosDelDia>(this.url, { params: { fecha } });
  }

  subirExcel(archivo: File) {
    const fd = new FormData();
    fd.append('archivo', archivo);
    return this.http.post<ResultadoSaldos>(`${this.url}/excel`, fd);
  }

  historial(desde: string, hasta: string) {
    return this.http.get<SaldoHistorial[]>(`${this.url}/historial`, { params: { desde, hasta } });
  }
}
