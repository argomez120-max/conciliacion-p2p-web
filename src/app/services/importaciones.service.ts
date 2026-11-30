import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Lote, ResultadoImportacion } from '../models/importacion.model';

@Injectable({ providedIn: 'root' })
export class ImportacionesService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/importaciones`;

  subirVentas(archivo: File) {
    return this.http.post<ResultadoImportacion>(`${this.url}/ventas`, this.formulario(archivo));
  }

  subirCompras(archivo: File) {
    return this.http.post<ResultadoImportacion>(`${this.url}/compras`, this.formulario(archivo));
  }

  historial(limite = 20) {
    return this.http.get<Lote[]>(this.url, { params: { limite } });
  }

  private formulario(archivo: File) {
    const fd = new FormData();
    fd.append('archivo', archivo);
    return fd;
  }
}
