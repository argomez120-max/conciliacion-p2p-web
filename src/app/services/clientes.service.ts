import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Cliente, ClienteFormulario, ClienteResumen, Expediente } from '../models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/clientes`;

  buscar(texto: string) {
    return this.http.get<ClienteResumen[]>(this.url, { params: texto ? { q: texto } : {} });
  }

  expediente(dpi: string) {
    return this.http.get<Expediente>(`${this.url}/${dpi}/expediente`);
  }

  crear(datos: ClienteFormulario) {
    return this.http.post<Cliente>(this.url, datos);
  }

  actualizar(dpi: string, datos: ClienteFormulario) {
    return this.http.put<Cliente>(`${this.url}/${dpi}`, datos);
  }

  agregarCuenta(dpi: string, cuenta: { banco: string; numero: string; tipo?: string; titular?: string }) {
    return this.http.post<Expediente>(`${this.url}/${dpi}/cuentas`, cuenta);
  }
}
