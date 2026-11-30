import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AvisosService } from './core/avisos.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  protected avisos = inject(AvisosService);

  /** Menú: primero el flujo del día en orden, luego consultas y reportes. */
  protected readonly pasosDelDia = [
    { ruta: '/inicio', texto: 'Mi día', numero: '' },
    { ruta: '/cargar-excel', texto: 'Subir Excel', numero: '1' },
    { ruta: '/documentos', texto: 'Subir fotos (DPI y depósitos)', numero: '2' },
    { ruta: '/alertas', texto: 'Revisar alertas', numero: '3' },
    { ruta: '/facturas', texto: 'Facturar', numero: '4' },
  ];

  protected readonly consultas = [
    { ruta: '/ventas', texto: 'Ventas' },
    { ruta: '/compras', texto: 'Compras' },
    { ruta: '/clientes', texto: 'Clientes (KYC)' },
    { ruta: '/saldos', texto: 'Saldos del día' },
  ];

  protected readonly reportes = [
    { ruta: '/reportes/ganancias', texto: '📈 Ganancias' },
    { ruta: '/reportes/diario', texto: 'Reporte diario' },
    { ruta: '/reportes/poliza', texto: 'Póliza del día' },
    { ruta: '/reportes/ingresos-egresos', texto: 'Ingresos y egresos' },
  ];

  protected menuAbierto = false;
}
