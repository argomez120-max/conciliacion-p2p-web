import { Routes } from '@angular/router';

// Cada pantalla en su propia carpeta dentro de pages/
export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio), title: 'Mi día' },

  // Flujo del día
  { path: 'cargar-excel', loadComponent: () => import('./pages/cargar-excel/cargar-excel').then((m) => m.CargarExcel), title: 'Subir Excel' },
  { path: 'documentos', loadComponent: () => import('./pages/documentos/documentos').then((m) => m.Documentos), title: 'Fotos y documentos' },
  { path: 'documentos/:id', loadComponent: () => import('./pages/documento-detalle/documento-detalle').then((m) => m.DocumentoDetalle), title: 'Documento' },
  { path: 'alertas', loadComponent: () => import('./pages/alertas/alertas').then((m) => m.AlertasPagina), title: 'Alertas' },
  { path: 'facturas', loadComponent: () => import('./pages/facturas/facturas').then((m) => m.Facturas), title: 'Facturar' },

  // Consultas
  { path: 'ventas', loadComponent: () => import('./pages/ventas/ventas').then((m) => m.Ventas), title: 'Ventas' },
  { path: 'ventas/:orderNumber', loadComponent: () => import('./pages/venta-detalle/venta-detalle').then((m) => m.VentaDetalle), title: 'Venta' },
  { path: 'compras', loadComponent: () => import('./pages/compras/compras').then((m) => m.Compras), title: 'Compras' },
  { path: 'compras/:transactionId/recibo', loadComponent: () => import('./pages/recibo-compra/recibo-compra').then((m) => m.ReciboCompra), title: 'Recibo de compra' },
  { path: 'compras/:transactionId/origen-fondos', loadComponent: () => import('./pages/origen-fondos/origen-fondos').then((m) => m.OrigenFondosPagina), title: 'Origen de fondos' },
  { path: 'saldos', loadComponent: () => import('./pages/saldos/saldos').then((m) => m.Saldos), title: 'Saldos del día' },
  { path: 'clientes', loadComponent: () => import('./pages/clientes/clientes').then((m) => m.Clientes), title: 'Clientes' },
  { path: 'clientes/nuevo', loadComponent: () => import('./pages/cliente-formulario/cliente-formulario').then((m) => m.ClienteFormularioPagina), title: 'Nuevo cliente' },
  { path: 'clientes/:dpi', loadComponent: () => import('./pages/cliente-detalle/cliente-detalle').then((m) => m.ClienteDetalle), title: 'Expediente' },
  { path: 'clientes/:dpi/editar', loadComponent: () => import('./pages/cliente-formulario/cliente-formulario').then((m) => m.ClienteFormularioPagina), title: 'Editar cliente' },

  // Reportes
  { path: 'reportes/ganancias', loadComponent: () => import('./pages/ganancias/ganancias').then((m) => m.GananciasPagina), title: 'Ganancias' },
  { path: 'reportes/diario', loadComponent: () => import('./pages/reporte-diario/reporte-diario').then((m) => m.ReporteDiarioPagina), title: 'Reporte diario' },
  { path: 'reportes/poliza', loadComponent: () => import('./pages/poliza/poliza').then((m) => m.PolizaPagina), title: 'Póliza' },
  { path: 'reportes/ingresos-egresos', loadComponent: () => import('./pages/ingresos-egresos/ingresos-egresos').then((m) => m.IngresosEgresosPagina), title: 'Ingresos y egresos' },

  { path: 'parametros', loadComponent: () => import('./pages/parametros/parametros').then((m) => m.Parametros), title: 'Configuración' },
  { path: '**', redirectTo: 'inicio' },
];
