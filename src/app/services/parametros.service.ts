import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Parametro } from '../models/parametro.model';

@Injectable({ providedIn: 'root' })
export class ParametrosService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/parametros`;

  listar() {
    return this.http.get<Parametro[]>(this.url);
  }

  guardar(clave: string, valor: string) {
    return this.http.put<Parametro[]>(`${this.url}/${clave}`, { valor });
  }
}
