import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Copiar } from '../../shared/copiar';
import { DocumentosService } from '../../services/documentos.service';
import { ComprasService, DatosCompra } from '../../services/compras.service';
import { AvisosService } from '../../core/avisos.service';
import { Compra, ResultadoComprobantes } from '../../models/compra.model';
import { hoy, inicioDeMes } from '../../core/fechas';

@Component({
  selector: 'app-compras',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './compras.html',
})
export class Compras implements OnInit {
  private compras = inject(ComprasService);
  private avisos = inject(AvisosService);
  private documentos = inject(DocumentosService);

  // ---------------------------------------------------------------- comprobantes de tu pago
  pagando = signal<Compra | null>(null);
  subiendoPago = signal(false);
  subiendoLote = signal(false);
  resultadoLote = signal<ResultadoComprobantes | null>(null);
  loteAbierto = false;

  urlArchivo(id: number) {
    return this.documentos.urlArchivo(id);
  }

  abrirPago(c: Compra) {
    this.pagando.set(c);
    this.compras.obtener(c.transaction_id).subscribe((completa) => this.pagando.set(completa));
  }

  cerrarPago() {
    this.pagando.set(null);
  }

  /** Comprobantes de pago de la compra con sus validaciones. */
  comprobantesDe(c: Compra) {
    return (c.documentos ?? [])
      .filter((d) => d.tipo === 'PAGO_COMPRA')
      .map((d) => {
        const o = typeof d.ocr_campos === 'string' ? JSON.parse(d.ocr_campos) : d.ocr_campos;
        const validaciones = (o?.validaciones ?? []) as { nivel: string; mensaje: string }[];
        return { ...d, validaciones, alerta: d.ocr_estado === 'ERROR' || validaciones.some((v) => v.nivel === 'ALERTA') };
      });
  }

  conAlerta(x: ResultadoComprobantes['resultados'][number]) {
    return x.documento?.ocr_estado === 'ERROR' || (x.documento?.ocr_campos?.validaciones ?? []).some((v) => v.nivel === 'ALERTA');
  }

  subirPago(c: Compra, e: Event) {
    const input = e.target as HTMLInputElement;
    const archivos = Array.from(input.files ?? []);
    input.value = '';
    if (!archivos.length) return;
    this.subiendoPago.set(true);
    this.compras.subirComprobantes(c.transaction_id, archivos, true).subscribe({
      next: (r) => {
        this.subiendoPago.set(false);
        if (r.compra) this.pagando.set(r.compra);
        const fallos = r.resultados.filter((x) => !x.ok);
        if (fallos.length) this.avisos.error(fallos.map((x) => `${x.archivo}: ${x.error}`).join(' · '));
        this.buscar();
      },
      error: () => this.subiendoPago.set(false),
    });
  }

  subirLote(e: Event) {
    const input = e.target as HTMLInputElement;
    const archivos = Array.from(input.files ?? []);
    input.value = '';
    if (!archivos.length) return;
    this.subiendoLote.set(true);
    this.loteAbierto = true;
    this.compras.subirComprobantesLote(archivos, true).subscribe({
      next: (r) => {
        this.subiendoLote.set(false);
        this.resultadoLote.set(r);
        this.avisos.ok(`${r.correctos} de ${r.total} comprobante(s) guardados.`);
        this.buscar();
      },
      error: () => this.subiendoLote.set(false),
    });
  }

  desde = inicioDeMes();
  hasta = hoy();
  clase = 'COMPRA';
  soloCompletadas = true;
  q = '';
  /** Texto de la búsqueda que se está mostrando (vacío = lista normal por fechas). */
  buscando = '';
  lista = signal<Compra[]>([]);

  readonly bancos = ['Banrural', 'BI', 'BAC', 'Promerica', 'GyT', 'Azteca', 'BAM', 'Bantrab', 'Nexa', 'Cuscatlan', 'Ficohsa', 'Vivibanco', 'Inmobiliario', 'CHN', 'Internacional'];

  /** Compra que se está corrigiendo y su formulario. */
  editando = signal<Compra | null>(null);
  form: DatosCompra & { dpi?: string } = {};

  totales = computed(() => {
    const c = this.lista().filter((x) => x.clase === 'COMPRA' && x.estado === 'Completada');
    const gtq = c.reduce((a, x) => a + Number(x.monto_envio || 0), 0);
    const usdc = c.reduce((a, x) => a + Number(x.monto_recibe || 0), 0);
    return { cantidad: c.length, gtq, usdc, promedio: usdc ? gtq / usdc : 0 };
  });

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.compras
      .listar({ desde: this.desde, hasta: this.hasta, clase: this.clase, soloCompletadas: this.soloCompletadas ? '1' : '', q: this.q.trim() })
      .subscribe((l) => {
        this.lista.set(l);
        this.buscando = this.q.trim();
      });
  }

  private espera?: ReturnType<typeof setTimeout>;

  /** Busca solo mientras escribes: espera 300 ms después de la última tecla para no buscar en cada letra. */
  alEscribir() {
    clearTimeout(this.espera);
    this.espera = setTimeout(() => this.buscar(), 300);
  }

  limpiarBusqueda() {
    clearTimeout(this.espera);
    this.q = '';
    this.buscar();
  }

  editar(c: Compra) {
    this.form = {
      noAutorizacion: c.no_autorizacion ?? '',
      bancoOrigen: c.banco_origen ?? '',
      bancoDestino: c.banco_destino ?? '',
      tipoCuentaDestino: c.tipo_cuenta_destino ?? '',
      cuentaDestino: c.cuenta_destino ?? '',
      beneficiario: c.beneficiario ?? '',
      dpi: c.vendedor_dpi ?? '',
    };
    this.editando.set(c);
  }

  guardar(c: Compra) {
    // Solo se mandan los campos que cambiaron, para no marcar como "corregido" lo que no se tocó.
    const originales: Record<string, string> = {
      noAutorizacion: c.no_autorizacion ?? '',
      bancoOrigen: c.banco_origen ?? '',
      bancoDestino: c.banco_destino ?? '',
      tipoCuentaDestino: c.tipo_cuenta_destino ?? '',
      cuentaDestino: c.cuenta_destino ?? '',
      beneficiario: c.beneficiario ?? '',
      dpi: c.vendedor_dpi ?? '',
    };
    const cambios: Record<string, string> = {};
    for (const [k, v] of Object.entries(this.form)) {
      const limpio = String(v ?? '').trim();
      if (limpio !== originales[k] && !(k === 'dpi' && !limpio)) cambios[k] = limpio;
    }
    if (!Object.keys(cambios).length) {
      this.editando.set(null);
      return;
    }
    this.compras.actualizar(c.transaction_id, cambios).subscribe(() => {
      this.avisos.ok('Compra actualizada.');
      this.editando.set(null);
      this.buscar();
    });
  }
}
